# Loki — Fundamentals

## What is Loki?

Loki is a log aggregation system built by Grafana Labs — designed as the logging equivalent of Prometheus. It collects logs from your applications and infrastructure, stores them cost-efficiently, and lets you query them with LogQL, a language with the same feel as PromQL.

Loki is the middle of a three-part stack: **Grafana Alloy** (log collector on every node) → **Loki** (log storage and query engine) → **Grafana** (visualisation and alerting). Metrics and logs are queried side by side in the same Grafana dashboard. Older material calls this the **PLG stack** — **P**romtail, **L**oki, **G**rafana — because Promtail was the collector until it reached end of life on 2 March 2026.

> **Promtail end of life (2 March 2026).** Grafana Labs ended Promtail on 2 March 2026: no more updates or support, and its Helm chart is deprecated. Collect logs for Loki with **Grafana Alloy** instead. To move an existing setup, run `alloy convert --source-format=promtail --output=config.alloy promtail.yaml` (the Installation tab shows the output). Sources: [Promtail docs (end-of-life notice)](https://grafana.com/docs/loki/latest/send-data/promtail/), [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

**Why Loki is different from Elasticsearch:** the fundamental difference is the indexing strategy. Elasticsearch indexes the full text of every log — every word becomes searchable, which is fast for arbitrary searches but produces a large index (20-30% of raw log volume) that's expensive to operate. Loki indexes *only labels* (metadata: namespace, app, pod, environment) — never the log content itself. Log content is stored as compressed text chunks in cheap object storage (S3, GCS, Azure Blob).

|  | Loki | Elasticsearch (ELK) |
|---|---|---|
| What is indexed | Labels only (namespace, app, pod) | Full text of every log message |
| Storage cost | Very low — compressed chunks in S3/GCS | High — Elasticsearch index + shard storage |
| Query speed | Fast for label-based, slower for full-text scan | Fast for any text search |
| Setup complexity | Simple — Loki, a collector (Alloy) and Grafana | Complex — ES cluster sizing, JVM tuning |
| Integration | Native Grafana data source | Kibana (separate UI) |
| Best for | K8s logs with consistent labels | Full-text search, unknown log patterns |

## Architecture — Alloy, Loki, Grafana

| Component | What it does |
|---|---|
| Grafana Alloy | Agent running on every node — reads container logs from `/var/log/pods/`, attaches K8s labels (pod, namespace, app), sends to Loki (Promtail's replacement) |
| Loki | The log aggregation server — receives logs, indexes only labels, stores compressed chunks in object storage |
| Grafana | Queries and visualises logs via the Explore tab plus LogQL — dashboards combine Prometheus metrics and Loki logs |
| Ruler | Evaluates LogQL rules on a schedule — the logs equivalent of Prometheus's rule evaluation — and sends firing alerts to Alertmanager |

Install all three with Helm — the **Installation** tab has the full, tested commands and values files:

```bash
helm repo add grafana-community https://grafana-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update
helm install loki grafana-community/loki -n logging --create-namespace -f loki-values.yaml
helm install alloy grafana/alloy -n logging -f alloy-values.yaml
helm install grafana grafana-community/grafana -n logging -f grafana-values.yaml
```

(The old all-in-one `grafana/loki-stack` chart is deprecated and still ships Loki 2.9 with Promtail — don't use it for new setups.)

Alloy's config is a set of named blocks wired together; each passes log lines to the next through `forward_to`. The part that matters here — turning Kubernetes metadata into labels and parsing JSON app logs:

```alloy
// Grafana Alloy — read Kubernetes pod logs, label them, parse JSON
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
    target_label  = "__path__"          // where this container's log file lives on the node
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
  stage.cri {}                          // unwrap the container runtime's log format
  stage.json {                          // parse JSON-structured app logs
    expressions = { level = "level", msg = "message", duration = "duration" }
  }
  forward_to = [loki.write.default.receiver]
}

loki.write "default" {
  endpoint {
    url = "http://loki-gateway.logging.svc.cluster.local/loki/api/v1/push"
  }
}
```

## LogQL — Querying Logs

Every LogQL query starts with a **log stream selector** in curly braces (selects logs using the label index — fast), followed by optional **pipeline stages** that filter or parse the content.

```logql
# Basic label selection
{namespace="production"}
{namespace="production", app="payment-api"}

# Text filters
{namespace="production"} |= "ERROR"            # contains "ERROR"
{namespace="production"} != "DEBUG"            # excludes "DEBUG"
{namespace="production"} |~ "timeout|refused"  # regex match

# JSON log parsing
{app="payment-api"} | json | level="error"
{app="payment-api"} | json | duration > 1000

# Metric queries — count log lines over time
rate({namespace="production"} |= "ERROR" [5m])

# Error rate per service
sum by (app) (rate({namespace="production"} |= "ERROR" [5m]))

# Error ratio (errors / total requests)
sum(rate({namespace="production"} |= "ERROR" [5m])) /
sum(rate({namespace="production"} [5m]))
```

| Use case | LogQL query |
|---|---|
| All errors in a namespace | `{namespace="production"} \|= "ERROR"` |
| Specific pod's logs | `{pod="payment-api-7d8f9-xyz"}` |
| JSON field filter | `{app="api"} \| json \| status_code >= 500` |
| Error rate per app | `sum by(app)(rate({ns="prod"} \|= "ERROR" [5m]))` |
| p99 latency per endpoint | `quantile_over_time(0.99, {app="api"} \| json \| unwrap duration [5m]) by (endpoint)` |

**Using Loki in Grafana:** go to Explore, select Loki as the data source, and paste a LogQL query — the result shows matching log lines in a timeline, and switching to Metrics view shows the rate chart. Dashboard panels can combine a Prometheus error-rate metric with the corresponding Loki log lines for the same service side by side, giving correlation without switching tools.

## Alloy — Dropping Noise Before It Is Shipped

```alloy
// Drop noisy health-check logs before they're even shipped to Loki —
// reduces both storage cost and search noise
loki.process "app" {
  stage.match {
    selector = "{app=\"payment-api\"}"
    stage.drop {
      expression = ".*GET /health.*"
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

## Alerting from Logs

Loki's Ruler evaluates LogQL expressions on a schedule and fires alerts, the same way Prometheus evaluates PromQL — alerting on ERROR rate, specific exception messages, or any log pattern, without needing to instrument the application to emit a corresponding metric.

```yaml
# A Loki alerting rule — fire if error rate exceeds 5% for 5 minutes
groups:
  - name: log-alerts
    rules:
      - alert: HighErrorRate
        expr: |
          sum(rate({app="payment-api"} |= "ERROR" [5m]))
          /
          sum(rate({app="payment-api"} [5m])) > 0.05
        for: 5m
        labels: { severity: critical }
        annotations:
          summary: "Error rate above 5% for payment-api"
```

## Interview Questions

**What is Loki and how does it differ from ELK?**
Loki is a log aggregation system by Grafana Labs, designed to be cost-effective and Kubernetes-native. The key architectural difference from ELK is that Loki does not index the content of log messages at all — it only indexes labels (metadata like namespace, app, and pod), and stores the actual log text as compressed chunks in cheap object storage like S3. Elasticsearch, by contrast, indexes the full text of every log line, making it fast for arbitrary free-text search but producing a much larger, more expensive index — commonly 20-30% of raw log volume. This makes Loki dramatically cheaper to operate at scale, and it integrates natively into Grafana alongside Prometheus metrics, letting you correlate a metric spike with the exact log lines from the same time window in one dashboard. The tradeoff: Loki's label-based indexing means queries need consistent, well-chosen labels to be fast, and full-text search across log content (not filtered by label first) is genuinely slower than Elasticsearch's purpose-built full-text index — Loki is the right choice for Kubernetes environments with consistent labeling conventions, while ELK remains stronger for genuinely unpredictable, full-text-search-heavy log analysis.
