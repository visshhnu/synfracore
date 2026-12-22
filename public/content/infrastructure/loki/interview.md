# Grafana Loki Interview Questions

## Core Concepts

**Q: What is Loki? vs Elasticsearch?**

Loki is Grafana's log aggregation system. Key philosophy: index only metadata (labels), not content. Log content stored compressed in object storage (S3/GCS), queried on-demand.

| | Loki | Elasticsearch |
|---|---|---|
| Index | Labels only | Full-text index |
| Storage | Very cheap (S3) | Expensive (large index) |
| Query speed | Slower full-text | Faster full-text |
| Complexity | Simple | Complex, resource-heavy |

Loki stack: **Loki** (store) + **Grafana Alloy** (agent, ships logs; replaced Promtail, end of life 2 March 2026) + **Grafana** (visualise).

> **Promtail end of life (2 March 2026).** Grafana Labs ended Promtail on 2 March 2026: no more updates or support, and its Helm chart is deprecated. Collect logs for Loki with **Grafana Alloy** instead. To move an existing setup, run `alloy convert --source-format=promtail --output=config.alloy promtail.yaml` (the Installation tab shows the output). Sources: [Promtail docs (end-of-life notice)](https://grafana.com/docs/loki/latest/send-data/promtail/), [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

 Pairs with Prometheus and Tempo for full observability.

---

**Q: LogQL — query language.**

```logql
# Label selector (required) — selects log stream
{app="nginx", env="production"}

# Filter log content
{app="nginx"} |= "error"          # Contains "error"
{app="nginx"} != "health"         # Doesn't contain
{app="nginx"} |~ "5[0-9]{2}"     # Regex: 5xx status codes

# Parse structured logs
{app="api"} | json                # Parse JSON fields
{app="api"} | logfmt              # Parse key=value format

# Metric queries (logs → metrics)
rate({app="nginx"} |= "error" [5m])          # Error rate/sec
count_over_time({app="nginx"}[5m])            # Log volume
sum(rate({app="nginx"}[5m])) by (status)     # Group by label
```

---

**Q: Label design (critical for performance).**

Good labels (low cardinality):
```
app=nginx | env=production | region=us-east-1 | level=error
```

Bad labels (high cardinality — creates millions of streams → OOM):
```
user_id=123456789  # Never — millions of unique values
request_id=abc123  # Never — unique per request
```

Each unique label combination = one log stream. Too many streams = Loki OOM and slow queries.

---

**Q: Loki deployment.**

```alloy
// Grafana Alloy (ship K8s pod logs to Loki)
discovery.kubernetes "pods" {
  role = "pod"
}

discovery.relabel "pods" {
  targets = discovery.kubernetes.pods.targets

  rule {
    source_labels = ["__meta_kubernetes_pod_name"]
    target_label  = "pod"
  }
  rule {
    source_labels = ["__meta_kubernetes_pod_uid", "__meta_kubernetes_pod_container_name"]
    separator     = "/"
    replacement   = "/var/log/pods/*$1/*.log"
    target_label  = "__path__"
  }
}

loki.source.file "pods" {
  targets    = discovery.relabel.pods.output
  file_match {
    enabled = true
  }
  forward_to = [loki.process.pods.receiver]
}

loki.process "pods" {
  stage.cri {}
  stage.json {
    expressions = { level = "level" }
  }
  stage.labels {
    values = { level = "" }   // extract level as label
  }
  forward_to = [loki.write.default.receiver]
}

loki.write "default" {
  endpoint {
    url = "http://loki:3100/loki/api/v1/push"
  }
}
```

```bash
# Install Loki via Helm (open-source chart; grafana/loki is deprecated)
helm upgrade --install loki grafana-community/loki \
  -f loki-values.yaml   # needs schemaConfig + storage.type: s3 + bucketNames (overview has a tested file)
```

---

**Q: Retention configuration.**

```yaml
limits_config:
  retention_period: 744h  # 31 days (the default, 0s, keeps logs forever)

# Per-tenant override — in the runtime config file (runtime_config.file):
overrides:
  "dev-team":
    retention_period: 168h   # 7 days for dev
```

## Revision Notes
```
LOKI: Log aggregation. Index labels only (not content). Cheap S3 storage.
vs ES: Loki=cheap+simple | ES=expensive+full-text-search

COMPONENTS: Loki (store) + Alloy (agent; Promtail is end of life) + Grafana (UI)

LOGQL:
{app="nginx"} = stream selector (required)
|= "error" (filter) | |~ "regex" | | json (parse)
rate(...[5m]) = convert logs to rate metric

LABELS: Low cardinality ONLY (app, env, region, level)
Never: user_id, request_id, timestamp as labels -> millions of streams -> OOM

RETENTION: retention_period in limits_config
Per-tenant overrides possible
```
