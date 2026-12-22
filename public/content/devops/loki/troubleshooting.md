# Loki — Troubleshooting

> **Promtail end of life (2 March 2026).** Grafana Labs ended Promtail on 2 March 2026: no more updates or support, and its Helm chart is deprecated. Collect logs for Loki with **Grafana Alloy** instead. To move an existing setup, run `alloy convert --source-format=promtail --output=config.alloy promtail.yaml` (the Installation tab shows the output). Sources: [Promtail docs (end-of-life notice)](https://grafana.com/docs/loki/latest/send-data/promtail/), [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

## Alloy is running but logs never arrive in Loki

**Symptom:** the Alloy DaemonSet shows every pod running, but querying Loki for a namespace/app that should have logs returns nothing.

**Root cause:** two common causes beyond an outright crash. First, Alloy's positions file (which tracks the read offset per log file) can believe it has already read past the current content, typically after a log rotation it didn't handle cleanly, so it ships nothing new even though new lines are being written. Second, a `stage.drop` meant to filter noisy logs (health checks, debug lines) can be written broadly enough to drop everything from a source.

**Fix:** confirm Alloy is tailing the expected files and check the pipeline for over-broad drops before assuming a deeper problem:

```bash
kubectl logs -n logging ds/alloy -c alloy --tail=50 | grep -i -E "error|warn"
# Each loki.source.file component keeps its offsets under Alloy's --storage.path:
kubectl exec -n logging <alloy-pod> -c alloy -- \
  cat /tmp/alloy/loki.source.file.pods/positions.yml
```

(`/tmp/alloy` is the `grafana/alloy` Helm chart's storage path; the Docker example in Installation uses `/var/lib/alloy/data`. The Alloy UI on port 12345 shows the same component state without exec.)

```alloy
loki.process "app" {
  stage.match {
    selector = "{app=\"payment-api\"}"
    stage.drop {
      expression = ".*GET /health.*"   // confirm this regex isn't broader than intended:
                                       // a mistyped pattern can silently drop far more than health checks
    }
  }
  forward_to = [loki.write.default.receiver]
}

loki.write "default" {
  endpoint {
    url = "http://loki:3100/loki/api/v1/push"
  }
}
```

If the positions file looks stuck at an old offset for one file, deleting that entry (or the file, with Alloy stopped) forces a fresh read — but find out why the offset got stuck first, since it usually points at a log-rotation issue that will recur.

## Query returns a timeout instead of results

**Symptom:** a LogQL query that previously worked, or a seemingly simple query, times out instead of returning results — even for a time range that shouldn't be especially large.

**Root cause:** the query's label selector isn't selective enough — an under-specified selector (or one relying entirely on a text filter with no tight label match first) forces Loki to fetch and scan a very large set of chunks from object storage before any filtering happens, and that fetch-and-decompress cost is what actually times out, not the LogQL engine itself being slow.

**Fix:** tighten the label selector before assuming the query itself needs restructuring — this is almost always a selectivity problem, not a Loki performance bug:

```logql
# Times out or is very slow — label selector matches too much
{namespace="production"} |= "specific error message"

# Much faster — narrows the chunk set before the text scan
{namespace="production", app="payment-api"} |= "specific error message"
```

Also narrow the time range explicitly rather than relying on a dashboard's default — a query scoped to "last 7 days" when the actual investigation only needs the last hour multiplies the chunk-fetch cost for no benefit.

## Writes fail with `429 Too Many Requests` / "per-stream rate limit exceeded"

**Symptom:** Alloy (or another log shipper) logs write failures against Loki with a 429-style rate-limit error, and some logs are dropped rather than ingested.

**Root cause:** Loki enforces per-tenant ingestion rate limits (`ingestion_rate_mb`) and per-stream limits — a sudden burst in log volume (a service that started logging much more verbosely, or an incident causing a flood of error/retry logs) can exceed the configured limit, and Loki drops the excess rather than buffering indefinitely, by design, to protect the cluster's own stability.

**Fix:** first confirm whether the burst is legitimate (a real incident generating real log volume) or a misconfiguration (a service accidentally logging at debug level in production) — the fix differs. For a genuine, expected volume increase, raise the limit deliberately:

```yaml
limits_config:
  ingestion_rate_mb: 16          # raised from a lower default to accommodate real, sustained volume
  ingestion_burst_size_mb: 32
```

For a misconfiguration (unexpectedly verbose logging), the fix is reducing the log volume at the source or adding a `stage.drop` to Alloy's `loki.process` for the specific noisy pattern — raising the rate limit to accommodate genuinely unnecessary log volume just delays the same problem at a higher ingestion cost.

## Ingester pods are OOMKilled under normal-looking load

**Symptom:** Ingester pods restart with OOM, without an obvious corresponding spike in raw log volume.

**Root cause:** this is very likely a label-cardinality problem, not a volume problem — each unique label combination creates a separate in-memory stream in the Ingester, and a label with unexpectedly high cardinality (an accidentally-promoted `request_id`, `user_id`, or similar high-variance field) can create orders of magnitude more streams than raw log volume alone would suggest, exhausting Ingester memory even when total log *bytes* look normal.

**Fix:** check active stream count, not just log volume, before assuming this needs more memory rather than a labeling fix:

```bash
# Stream count per label is the diagnostic signal here, not throughput
logcli --addr=http://localhost:3100 series --analyze-labels '{namespace="production"}'
# Prints "Total Streams", then each label with its number of unique values —
# a label with thousands of values is the culprit
```

Audit the Alloy pipelines feeding this Loki instance for any `stage.labels` promoting a high-cardinality field — the fix is almost always removing that field from labels and querying it via `| json` content-parsing instead, not raising Ingester memory limits, since the memory problem will recur and grow as that field's cardinality grows further.

## Logs arrive in Loki but with missing or wrong labels

**Symptom:** log lines are present when queried broadly, but expected labels (like `app` or `namespace`) are missing or incorrect on the affected streams, making them hard to filter.

**Root cause:** the `discovery.relabel` rules in Alloy — which map Kubernetes pod metadata into Loki labels — either don't include the expected `source_labels`/`target_label` mapping, or the pod itself has no such Kubernetes label to map from.

**Fix:** confirm both halves — that the relabel rule targets the right source, and that the pod carries the metadata being mapped:

```alloy
discovery.kubernetes "pods" {
  role = "pod"
}

discovery.relabel "pods" {
  targets = discovery.kubernetes.pods.targets

  rule {
    source_labels = ["__meta_kubernetes_pod_label_app"]   // this K8s label must exist on the pod
    target_label  = "app"                                  // or this rule produces nothing
  }
  rule {
    source_labels = ["__meta_kubernetes_namespace"]
    target_label  = "namespace"
  }
}
```

```bash
kubectl get pod <pod-name> --show-labels   # confirm the pod actually has the K8s label being mapped from
```

A pod deployed without the expected `app` Kubernetes label (a deployment manifest that skipped it) is a common, simple root cause — a correct relabel rule doesn't help if the source metadata was never there to map from.

## Ruler alerts never fire even though the underlying condition is clearly true

**Symptom:** a LogQL-based alerting rule that should be firing (manually running the same query shows the condition is met) never actually sends an alert.

**Root cause:** two common causes. First, the Ruler component might not be enabled or running at all in this Loki deployment — alerting rules are silently inert without it, distinct from query/ingestion functioning normally. Second, `alertmanager_url` might be misconfigured or pointing at an unreachable Alertmanager instance, meaning the Ruler correctly evaluates the rule and decides to fire, but the notification never reaches its destination.

**Fix:** verify the Ruler is actually running and correctly configured, separately from confirming the rule's query logic is sound (which manually running the query already confirms):

```bash
kubectl get pods -l app=loki -o wide | grep -i rule    # or check for a dedicated ruler component in microservices mode
```

```yaml
ruler:
  alertmanager_url: http://alertmanager:9093   # confirm this is actually reachable from the Ruler pod
  enable_api: true
```

If the Ruler is running and `alertmanager_url` looks correct, check connectivity directly between the two pods — a NetworkPolicy blocking traffic between the Ruler and Alertmanager produces exactly this symptom (rule correctly evaluated, alert silently never delivered) with no error visible from the Ruler's own logs alone in some configurations.

## Retention isn't actually deleting old logs, storage keeps growing

**Symptom:** `retention_period` is configured, but storage usage keeps growing well past what the retention window should allow.

**Root cause:** setting `retention_period` in `limits_config` alone doesn't delete anything — deletion is performed by the **Compactor** component, which must both be running and have `retention_enabled: true` explicitly set; without both, the retention period is effectively just a configured value with nothing acting on it.

**Fix:** confirm both pieces are actually in place, not just the retention period value:

```yaml
limits_config:
  retention_period: 30d

compactor:
  working_directory: /loki/compactor
  retention_enabled: true            # without this flag, retention_period alone deletes nothing
  delete_request_store: filesystem   # required when retention is on (Loki 3.0+); use s3/gcs/azure to match your store
```

```bash
kubectl get pods -l app=loki | grep -i compactor    # confirm the Compactor is actually deployed and running
```

Since Loki 3.0 the Compactor applies retention to every object store named in `schema_config` (`object_store`), so the old `shared_store` setting is gone — a Loki 2.x config that still has it fails to start ("field shared_store not found"). Loki 3.x also refuses to start with retention on and no `delete_request_store`. Source: [Loki upgrade guide, 3.0](https://grafana.com/docs/loki/latest/setup/upgrade/) (checked 2026-12-22); both errors reproduced on Loki 3.7.11 by the SynfraCore team on 2026-12-22.

---

## Official Resources

- [Loki Documentation](https://grafana.com/docs/loki/latest/)
- [Loki Operations Guide](https://grafana.com/docs/loki/latest/operations/)
- [Grafana Alloy Documentation](https://grafana.com/docs/alloy/latest/)
- [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/)

---
