# Loki — Intermediate

## Advanced LogQL

```logql
# Unwrap numeric values for metrics (unwrap goes inside a range function)
rate({service="api"} | json | unwrap duration [5m])

# Label filter after parsing
{service="api"} | json | method="POST" | status >= 400
| line_format "{{.method}} {{.path}} {{.status}} {{.duration}}ms"

# Top error sources
topk(10,
  sum by (service) (
    rate({env="prod"} |= "error" [5m])
  )
)

# P99 latency from logs
quantile_over_time(0.99,
  {service="api"} | json | unwrap duration [5m]
) by (endpoint)
```

## Loki in Kubernetes

> **Promtail end of life (2 March 2026).** Grafana Labs ended Promtail on 2 March 2026: no more updates or support, and its Helm chart is deprecated. Collect logs for Loki with **Grafana Alloy** instead. To move an existing setup, run `alloy convert --source-format=promtail --output=config.alloy promtail.yaml` (the Installation tab shows the output). Sources: [Promtail docs (end-of-life notice)](https://grafana.com/docs/loki/latest/send-data/promtail/), [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

```bash
# Install via Helm — values files in the Installation tab
# (grafana/loki-stack, which bundled Promtail, is deprecated)
helm repo add grafana-community https://grafana-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update
helm install loki grafana-community/loki -n logging --create-namespace -f loki-values.yaml
helm install alloy grafana/alloy -n logging -f alloy-values.yaml

# Alloy's discovery.relabel rules turn pod metadata into Loki labels
# {namespace="production", pod="api-7d8f9b-abc", container="api"}
```

## Log Retention and Storage

```yaml
# loki-config.yaml
limits_config:
  retention_period: 30d        # Delete logs older than 30 days
  ingestion_rate_mb: 10        # Max 10MB/s per tenant
  max_global_streams_per_user: 10000  # Max active streams per tenant, cluster-wide (default 5000)
  # (max_streams_per_user is the per-ingester version, default 0 = off)

compactor:
  working_directory: /loki/compactor
  retention_enabled: true      # Enable log deletion
  delete_request_store: filesystem  # required with retention (Loki 3.0+)
```

## Alerting from Loki

```yaml
# Loki ruler config for alerting
ruler:
  alertmanager_url: http://alertmanager:9093
  enable_api: true

# Alert rule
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
