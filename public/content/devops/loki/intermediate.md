# Loki — Intermediate

## Advanced LogQL — unwrap, top-K, and percentile queries

Beyond basic label selection and text filtering, LogQL's real power for operational work is turning log content into numeric aggregates without a separate metrics pipeline. `unwrap` is the key mechanism — it extracts a numeric field from a parsed log line and treats it as a value to aggregate, rather than just counting matching lines:

```logql
# Unwrap a numeric field from parsed JSON, then compute its per-second rate
# (unwrap always sits inside a range function such as rate, sum_over_time, quantile_over_time)
rate({service="api"} | json | unwrap duration [5m])

# Filter on a parsed field, then reformat the output line for readability
{service="api"} | json | method="POST" | status >= 400
| line_format "{{.method}} {{.path}} {{.status}} {{.duration}}ms"

# Which services are producing the most errors right now
topk(10,
  sum by (service) (
    rate({env="prod"} |= "error" [5m])
  )
)

# P99 latency computed directly from log content, no separate metric needed
quantile_over_time(0.99,
  {service="api"} | json | unwrap duration [5m]
) by (endpoint)
```

The practical value here: a service that never explicitly emitted a `request_duration_seconds` metric can still get a real p99 latency figure, as long as it logs `duration` as a structured field — `unwrap` plus `quantile_over_time` derives the metric after the fact from logs that were already being written for other reasons.

## Running Loki in Kubernetes

> **Promtail end of life (2 March 2026).** Grafana Labs ended Promtail on 2 March 2026: no more updates or support, and its Helm chart is deprecated. Collect logs for Loki with **Grafana Alloy** instead. To move an existing setup, run `alloy convert --source-format=promtail --output=config.alloy promtail.yaml` (the Installation tab shows the output). Sources: [Promtail docs (end-of-life notice)](https://grafana.com/docs/loki/latest/send-data/promtail/), [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

Three Helm charts give a working setup: Loki (single-binary mode for evaluation), Grafana Alloy as the log collector, and Grafana. The **Installation** tab has the tested values files; the commands are:

```bash
helm repo add grafana-community https://grafana-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update
helm install loki grafana-community/loki -n logging --create-namespace -f loki-values.yaml
helm install alloy grafana/alloy -n logging -f alloy-values.yaml
helm install grafana grafana-community/grafana -n logging -f grafana-values.yaml
```

(The older all-in-one `grafana/loki-stack` chart, which bundled Promtail, is deprecated and still ships Loki 2.9.)

Once Alloy runs as a DaemonSet with the `discovery.relabel` rules from the Installation tab, every pod's logs arrive with its Kubernetes metadata as labels — no per-workload configuration:

```
{namespace="production", pod="api-7d8f9b-abc", container="api"}
```

For production deployments at real scale, the simple-scalable or microservices mode (covered in Advanced) is the better fit than single-binary mode — single-binary is built for getting something running quickly, not for independently scaling ingestion versus query load.

## Log retention and storage configuration

Retention needs two pieces configured together, not just one — a common early misconfiguration is setting `retention_period` alone and assuming that's sufficient:

```yaml
# loki-config.yaml
limits_config:
  retention_period: 30d        # delete logs older than 30 days
  ingestion_rate_mb: 10        # max sustained ingestion rate per tenant
  max_global_streams_per_user: 10000  # cap on active streams per tenant, across the cluster (default 5000)

compactor:
  working_directory: /loki/compactor
  retention_enabled: true      # actually enables deletion — retention_period alone does nothing without this
  delete_request_store: filesystem   # required with retention (Loki 3.0+); match your store: s3, gcs, azure
```

`max_global_streams_per_user` is worth calling out specifically — it's a blunt but effective safety net against a label-cardinality mistake turning into a full Ingester OOM: once a tenant hits the cap, pushes that would create a new stream are rejected with HTTP 429 ("maximum active stream limit exceeded") rather than silently accepted, which surfaces a cardinality problem as an explicit error instead of a slow-building memory crisis. It is on by default (5000 streams). Don't confuse it with `max_streams_per_user`, the same limit counted **per ingester** (default 0, off); with the global limit set, Loki gives each ingester its share automatically, based on the replication factor and the number of healthy ingesters. Source: [Loki configuration reference, `limits_config`](https://grafana.com/docs/loki/latest/configure/) (checked 2026-12-22); the 429 rejection was reproduced on Loki 3.7.11 by the SynfraCore team on 2026-12-22.

## Alerting directly from log content

Loki's Ruler evaluates LogQL metric queries on a schedule and can fire alerts through the same Alertmanager most teams already use for Prometheus — meaning log-based and metric-based alerting share one notification pipeline rather than needing two separate systems:

```yaml
# Ruler config — points at the same Alertmanager Prometheus already uses
ruler:
  alertmanager_url: http://alertmanager:9093
  enable_api: true
```

```yaml
# An alert rule defined entirely in terms of log content
groups:
  - name: loki-alerts
    rules:
      - alert: HighErrorRate
        expr: |
          sum(rate({env="prod"} |= "ERROR" [5m])) > 10
        for: 5m
        annotations:
          summary: "High error rate in production logs"
```

This is genuinely useful for exactly the class of problem that never had a metric emitted for it in the first place — a specific exception type, a business-logic error condition logged as text — without needing to add application code to also emit a corresponding Prometheus metric before it becomes alertable.
