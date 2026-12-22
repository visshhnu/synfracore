# Loki — Advanced

## Multi-Tenancy

```yaml
# Enable multi-tenancy (each team gets isolated logs)
auth_enabled: true

# Each request needs X-Scope-OrgID header
```

> **Promtail end of life (2 March 2026).** Grafana Labs ended Promtail on 2 March 2026: no more updates or support, and its Helm chart is deprecated. Collect logs for Loki with **Grafana Alloy** instead. To move an existing setup, run `alloy convert --source-format=promtail --output=config.alloy promtail.yaml` (the Installation tab shows the output). Sources: [Promtail docs (end-of-life notice)](https://grafana.com/docs/loki/latest/send-data/promtail/), [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

```alloy
// Grafana Alloy — one loki.write per tenant
loki.write "platform" {
  endpoint {
    url       = "http://loki:3100/loki/api/v1/push"
    tenant_id = "team-platform"     // sent as the X-Scope-OrgID header
  }
}
```

## Loki Distributed Mode

```
Single binary (dev): all components in one process
Simple scalable:     write / read / backend targets, scaled separately
Microservices:       each component runs separately

Components:
  Distributor:    Receives incoming log streams, validates, fans out
  Ingester:       Builds chunks in memory, flushes to storage
  Querier:        Executes LogQL queries
  Query Frontend: Splits large queries, caches results
  Compactor:      Merges and deduplicates chunks in object storage
  Ruler:          Evaluates alerting and recording rules
```

## Object Storage Backend

```yaml
# Production: use S3/GCS instead of local filesystem
schema_config:
  configs:
    - from: 2024-04-01
      store: tsdb
      object_store: s3
      schema: v13              # current recommended schema
      index:
        prefix: index_
        period: 24h            # TSDB requires 24h

storage_config:
  aws:
    bucketnames: my-loki-bucket
    region: ap-south-1
  tsdb_shipper:
    active_index_directory: /data/tsdb-index
    cache_location: /data/tsdb-cache
```

## Performance Tuning

```logql
# Bad: scans ALL logs then filters
{job="nginx"} |= "user_id=12345"

# Better: use more specific label selectors to reduce scanned streams
{job="nginx", method="POST", path="/api/users"} |= "user_id=12345"

# Best: if you know the approximate time, always narrow the time range
# In Grafana: set dashboard time range to minimum needed

# Recording rules: pre-compute expensive queries
groups:
  - name: loki-recording
    interval: 5m
    rules:
      - record: job:loki_log_lines:rate5m
        expr: sum by (job) (rate({job=~".+"}[5m]))
```
