# Loki Certification Guide

## Certifications Available

Loki is tested within the **Grafana Associate** certification and emerging LGTM stack courses.

| Path | Coverage | Provider |
|------|----------|----------|
| **Grafana Associate** | Loki + LogQL + Grafana Logs | Grafana Labs |
| Grafana for Beginners | Loki fundamentals | Grafana (free) |
| LG(T)M Stack courses | Full observability stack | Multiple platforms |

---

## Loki Architecture

```
Log Sources (Apps, K8s pods, servers)
    ↓ (via Grafana Alloy / OpenTelemetry Collector / Fluent Bit / Fluentd — Promtail until its March 2026 end of life)
Distributor → validates, fans out
    ↓
Ingester → writes to memory (WAL) then object storage
    ↓
Object Storage (S3/GCS/Azure Blob) — chunks
Index Storage (TSDB index files in the same object store) — label index
(DynamoDB/BoltDB were older index stores; TSDB is the only recommended one today)

Query path:
Query Frontend → Querier → reads from Ingester (recent) + Object Storage (historical)
```

---

## LogQL — The Core Skill

```logql
# ─── LOG STREAM SELECTORS ──────────────────────────────────────────────
{app="nginx"}                              # All nginx logs
{app="nginx", namespace="production"}      # Multiple labels
{app=~"nginx|apache"}                      # Regex OR
{namespace="production", app!="debug"}  # Not equal (needs one positive matcher)
{app=~".+"}                                # All streams (AVOID in production)

# ─── LOG FILTER EXPRESSIONS ────────────────────────────────────────────
{app="nginx"} |= "error"                   # Contains "error"
{app="nginx"} != "health"                  # Does NOT contain "health"
{app="nginx"} |~ "error|warn"              # Regex match
{app="nginx"} !~ "GET /health"             # Regex NOT match

# ─── PARSER EXPRESSIONS ────────────────────────────────────────────────
{app="nginx"} | json                       # Parse JSON log
{app="nginx"} | logfmt                     # Parse logfmt (key=value)
{app="nginx"} | pattern `<ip> - - [<_>] "<method> <path> HTTP/<_>" <status> <_>`

# After parsing: filter on extracted fields
{app="nginx"} | json | status >= 500
{app="api"} | logfmt | level="error"

# ─── METRIC QUERIES ────────────────────────────────────────────────────
rate({app="nginx"}[5m])                    # Log lines per second
count_over_time({app="nginx"}[5m])         # Total lines in 5m
sum(rate({app="nginx"}[5m])) by (namespace)  # Rate per namespace

# Error rate
sum(rate({app="api"} |= "error" [5m])) /
sum(rate({app="api"}[5m]))

# Log volume by pod
sum by (pod) (count_over_time({namespace="production"}[5m]))

# Latency from structured logs
{app="api"} | json | latency_ms > 500      # Slow requests
quantile_over_time(0.99, {app="api"} | json | unwrap latency_ms [5m])  # p99
```

---

## Grafana Alloy Configuration

> **Promtail end of life (2 March 2026).** Grafana Labs ended Promtail on 2 March 2026: no more updates or support, and its Helm chart is deprecated. Collect logs for Loki with **Grafana Alloy** instead. To move an existing setup, run `alloy convert --source-format=promtail --output=config.alloy promtail.yaml` (the Installation tab shows the output). Sources: [Promtail docs (end-of-life notice)](https://grafana.com/docs/loki/latest/send-data/promtail/), [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

```alloy
// /etc/alloy/config.alloy
discovery.kubernetes "pods" {
  role = "pod"
}

discovery.relabel "pods" {
  targets = discovery.kubernetes.pods.targets

  rule {
    source_labels = ["__meta_kubernetes_pod_label_app"]
    target_label  = "app"
  }
  rule {
    source_labels = ["__meta_kubernetes_namespace"]
    target_label  = "namespace"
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
  // read offsets are saved under --storage.path, so restarts don't re-ship old logs
}

loki.process "pods" {
  stage.cri {}
  stage.json {
    expressions = { level = "level", msg = "message" }
  }
  stage.labels {
    values = { level = "" }           // promote the parsed JSON field to a queryable label
  }
  stage.drop {
    source     = "msg"
    expression = ".*health.*"         // drop healthcheck noise before it's ever shipped
  }
  forward_to = [loki.write.default.receiver]
}

loki.write "default" {
  endpoint {
    url       = "http://loki:3100/loki/api/v1/push"
    tenant_id = "my-team"             // required if the target Loki has auth_enabled: true
  }
}
```

---

## Critical Label Design Rules

```
GOOD LABELS (low cardinality — <100 unique values):
  app, namespace, environment, level, pod_name (bounded set)

BAD LABELS (high cardinality — avoid!):
  trace_id, user_id, request_id, timestamp, IP address
  → Creates too many streams → OOM → performance collapse

RULE OF THUMB: if a label has thousands of unique values, DON'T label it.
  Instead: parse at query time using | json or | logfmt
```

## Revision Notes
```
LOKI: "Prometheus but for logs". Pull labels from log metadata.
Stores compressed log chunks in object storage. Index = only labels.

LOGQL:
  Stream selector {label="value"} — always required
  Log filter |= "text" / != / |~ regex / !~ regex
  Parser | json / | logfmt / | pattern
  Metric: rate() / count_over_time() / quantile_over_time()

LABEL CARDINALITY: #1 operational issue. Keep labels LOW cardinality.
  High cardinality → too many streams → OOM → cluster down

RETENTION: configure in Loki config, enforced by compactor
TABLE MANAGER vs COMPACTOR: older/newer retention implementation

MULTI-TENANCY: X-Scope-OrgID header or tenant_id in Alloy's loki.write
COLLECTOR: Grafana Alloy (Promtail end of life 2 March 2026)
GRAFANA: add Loki datasource → Explore → label browse or LogQL
```
