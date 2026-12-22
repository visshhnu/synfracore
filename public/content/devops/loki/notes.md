# Loki + OpenTelemetry — Revision Notes

Condensed reference for quick review. Consolidated from this guide's Overview, Intermediate, Advanced, and Troubleshooting material.

> **Promtail end of life (2 March 2026).** Grafana Labs ended Promtail on 2 March 2026: no more updates or support, and its Helm chart is deprecated. Collect logs for Loki with **Grafana Alloy** instead. To move an existing setup, run `alloy convert --source-format=promtail --output=config.alloy promtail.yaml` (the Installation tab shows the output). Sources: [Promtail docs (end-of-life notice)](https://grafana.com/docs/loki/latest/send-data/promtail/), [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

---

## Core Architecture

```
LOKI: indexes only LABELS (like Prometheus), not full log content —
  this is what makes it much cheaper than ELK at high log volume.
LogQL is deliberately similar to PromQL in structure.
Grafana Alloy — the log-shipping agent, roughly Filebeat's role in
  the ELK stack. (Promtail, the old agent, reached end of life
  2 March 2026; Grafana Agent on 1 November 2025.)
Loki is Grafana's NATIVE log backend — no separate UI needed.
```

## LogQL Reference

```
Stream selector (required):  {namespace="production", app="payment"}
Line filters:                |= "ERROR"   != "health"
Parsers:                     | json       | logfmt
Field filter after parse:    | json | status >= 500

Metrics from logs:
  sum(rate({app="payment"} |= "ERROR" [5m])) by (pod)
  sum by (status) (rate({app="nginx"} | logfmt | status =~ "5.." [5m]))

Advanced — unwrap for numeric fields already in structured logs:
  quantile_over_time(0.99, {app="api"} | json | unwrap duration [5m]) by (endpoint)
  — lets a service get a real p99 without ever having instrumented
  a dedicated metric, as long as duration is a structured log field
```

## Retention — the Two-Piece Gotcha (verified, real misconfiguration pattern)

```yaml
limits_config:
  retention_period: 30d        # by itself, does NOTHING

compactor:
  retention_enabled: true      # REQUIRED — this is what actually deletes data
  delete_request_store: filesystem  # also REQUIRED with retention since Loki 3.0 (s3/gcs/azure in prod)
```
**Critical:** `retention_period` alone silently retains everything forever. Both fields are required together — this is the single most common real Loki misconfiguration.

## Cardinality Safety Net

`max_global_streams_per_user` caps a tenant's active streams across the cluster; `max_streams_per_user` is the per-ingester version (default 0, off). Hitting the cap returns HTTP 429 "maximum active stream limit exceeded". Source: [Loki configuration reference, `limits_config`](https://grafana.com/docs/loki/latest/configure/) (checked 2026-12-22); the 429 rejection was reproduced on Loki 3.7.11 by the SynfraCore team on 2026-12-22.

```
max_global_streams_per_user: 10000   (default 5000; per tenant, cluster-wide)
— once a tenant hits this cap, NEW streams are REJECTED with an
  explicit error, rather than silently accepted into a slow-building
  Ingester memory crisis. A blunt but effective guard against a
  label-cardinality mistake.
```

## Chunk vs. Index Storage

```
Chunks  — the actual compressed log content
Index   — label-to-chunk mapping only (small, since only labels are indexed)
Label cardinality (NOT log volume alone) drives index size and cost —
  this is the direct consequence of "index only labels."
```

## Deployment Modes

```
Single-binary (monolithic) — every component in one process,
  fastest path for evaluation/smaller deployments. NOT for
  production scale — can't independently scale ingestion vs. query load.

Simple scalable — write / read / backend targets, scaled separately.

Microservices (distributed) — every component scaled on its own.

loki-stack (old bundled chart with Promtail) — DEPRECATED, ships Loki 2.9.
```

## Alerting — Ruler

```
Loki's Ruler evaluates LogQL metric queries on a schedule, same
mechanism as Prometheus evaluating PromQL — catches problems that
were NEVER emitted as a metric, straight from raw log content.
```

## Terminology Cross-Reference

```
Loki term         | ELK equivalent
-------------------|----------------------------------
LogQL              | KQL / Lucene / DSL
Alloy (was Promtail) | Filebeat / Logstash (ingestion)
Label               | (no direct equivalent — ELK indexes full content)
Stream               | A specific label-combination's log series
Ruler                | Watcher / ElastAlert (log-based alerting)
```
