# Loki Interview Q&A

> **Promtail end of life (2 March 2026).** Grafana Labs ended Promtail on 2 March 2026: no more updates or support, and its Helm chart is deprecated. Collect logs for Loki with **Grafana Alloy** instead. To move an existing setup, run `alloy convert --source-format=promtail --output=config.alloy promtail.yaml` (the Installation tab shows the output). Sources: [Promtail docs (end-of-life notice)](https://grafana.com/docs/loki/latest/send-data/promtail/), [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

**Q: Loki vs ELK vs Datadog logs?**
Loki: lightweight, index-free (labels only), cost-efficient, tight Grafana integration. ELK: full-text search, complex queries (KQL), heavy resource. Datadog: SaaS, expensive, best APM integration. Loki best for K8s-native teams already using Grafana.

**Q: What is Promtail, and what replaced it?**
Promtail was Loki's original log collector — a DaemonSet that discovered pod logs, attached labels and pushed to Loki, like Filebeat for ELK. It reached end of life on 2 March 2026. Its replacement is Grafana Alloy, which does the same job (plus metrics and traces) and can convert a Promtail config with `alloy convert --source-format=promtail`.

**Q: LogQL vs KQL?**
LogQL (Loki): `sum(rate({namespace="production"} |= "error" [5m]))`. KQL (Kibana): `status: 5* AND namespace: "production"`. LogQL uses metric queries for aggregation; KQL has better text search.


**Q: What makes Loki different from Elasticsearch for logs?**
Loki does NOT index log content — only indexes labels (namespace, pod, container, app). Logs are stored compressed in chunks. This means: very cheap storage, fast label-based filtering, but no full-text search across all log content. Trade-off: use Loki when you know the labels to filter on; use ELK when you need arbitrary text search.

**Q: How does Grafana Alloy collect Kubernetes logs?**
Alloy runs as a DaemonSet on every node. `discovery.kubernetes` watches the Kubernetes API for pods, `discovery.relabel` turns pod metadata into labels, `loki.source.file` tails the container log files, optional `loki.process` stages parse or drop lines, and `loki.write` pushes to Loki. Light processing only — not a heavy transformation engine like Logstash.

**Q: What is chunk and index in Loki's architecture?**
Index: maps label sets to chunk IDs — a TSDB index stored in object storage (S3/GCS); DynamoDB/BoltDB were older index stores. Chunks: compressed log data — stored in object storage. Querier fetches index first to find relevant chunks, then decompresses and streams matching lines. Ruler: evaluates LogQL metric rules for alerting.

**Q: How do you alert on logs in Loki?**
Define Ruler rules using LogQL metric queries. Example: alert when error log rate exceeds threshold. `count_over_time({app="myapp"} |= "ERROR" [5m]) > 10`. Rules evaluated by Ruler component, alerts sent to Alertmanager. Same as Prometheus alerting workflow but for log-derived metrics.


