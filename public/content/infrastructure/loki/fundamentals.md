# Loki — Fundamentals

## What is Loki?

Grafana Loki is a horizontally scalable, highly available log aggregation system inspired by Prometheus. Unlike Elasticsearch, Loki does NOT index log content — it only indexes metadata (labels), making it much cheaper to operate.

**Key difference from ELK/Splunk:**
- ELK: Full text indexing — expensive but fast full-text search
- Loki: Label indexing only — cheap storage, query time full-text search

## The Stack: Alloy + Loki + Grafana

```
Applications → Grafana Alloy (agent, runs on each host) → Loki (aggregator) → Grafana (query & visualize)
```

Older material calls this the PLG stack (Promtail + Loki + Grafana).

> **Promtail end of life (2 March 2026).** Grafana Labs ended Promtail on 2 March 2026: no more updates or support, and its Helm chart is deprecated. Collect logs for Loki with **Grafana Alloy** instead. To move an existing setup, run `alloy convert --source-format=promtail --output=config.alloy promtail.yaml` (the Installation tab shows the output). Sources: [Promtail docs (end-of-life notice)](https://grafana.com/docs/loki/latest/send-data/promtail/), [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

## Install with Docker Compose

Loki, Grafana Alloy, Grafana and a demo app that logs JSON. Run by the SynfraCore team on 2026-12-22 (Docker Engine 29.2): the demo app's logs reached Loki with the labels `service`, `container` and `level`.

```yaml
# compose.yaml — Loki + Grafana Alloy + Grafana, plus a demo app that logs JSON
services:
  loki:
    image: grafana/loki:3.7.11
    ports: ["3100:3100"]
    command: -config.file=/etc/loki/local-config.yaml

  alloy:
    image: grafana/alloy:v1.23.0
    ports: ["12345:12345"]            # Alloy's own UI: http://localhost:12345
    volumes:
      - ./config.alloy:/etc/alloy/config.alloy:ro
      - ./logs:/var/log/app:ro        # plain log files to tail
      - /var/run/docker.sock:/var/run/docker.sock:ro   # read-only: list containers, read their logs
    command: run --server.http.listen-addr=0.0.0.0:12345 --storage.path=/var/lib/alloy/data /etc/alloy/config.alloy
    depends_on: [loki]

  demo:
    image: busybox:1.37
    command:
      - sh
      - -c
      - |
        while true; do
          echo '{"level":"info","message":"GET /api/orders 200","duration":42}'
          echo '{"level":"error","message":"POST /api/pay 500","duration":870}'
          echo '{"level":"info","message":"GET /health 200","duration":1}'
          sleep 2
        done

  grafana:
    image: grafana/grafana:latest
    ports: ["3000:3000"]
```

## Alloy Configuration

```alloy
// config.alloy — collect Docker container logs and one log folder, send to Loki

// 1. Find running containers through the Docker API.
discovery.docker "containers" {
  host = "unix:///var/run/docker.sock"
}

// 2. Turn Docker metadata into Loki labels.
discovery.relabel "containers" {
  targets = []

  rule {
    source_labels = ["__meta_docker_container_name"]
    regex         = "/(.*)"
    target_label  = "container"
  }
  rule {
    source_labels = ["__meta_docker_container_label_com_docker_compose_service"]
    target_label  = "service"
  }
}

// 3. Read each container's logs.
loki.source.docker "containers" {
  host          = "unix:///var/run/docker.sock"
  targets       = discovery.docker.containers.targets
  relabel_rules = discovery.relabel.containers.rules
  forward_to    = [loki.process.app.receiver]
}

// 4. Parse JSON, promote "level" to a label, drop health checks.
loki.process "app" {
  stage.json {
    expressions = { level = "level", msg = "message" }
  }
  stage.labels {
    values = { level = "" }   // "" means: use the extracted field of the same name
  }
  stage.drop {
    source     = "msg"
    expression = ".*GET /health.*"
  }
  forward_to = [loki.write.local.receiver]
}

// 5. Tail plain log files (the file_match block finds new files).
loki.source.file "app_files" {
  targets    = [{ __path__ = "/var/log/app/*.log", job = "app-files" }]
  file_match {
    enabled = true
  }
  forward_to = [loki.write.local.receiver]
}

// 6. Push everything to Loki.
loki.write "local" {
  endpoint {
    url = "http://loki:3100/loki/api/v1/push"
  }
}
```

## LogQL Basics

```logql
# Select logs by label
{job="nginx"}
{service="api", env="prod"}

# Filter by content
{service="api"} |= "error"              # Contains "error"
{service="api"} != "healthcheck"        # Does NOT contain
{service="api"} |~ "user.*login"        # Regex match

# Parse and extract fields
{service="api"} | json                  # Parse JSON logs
{service="api"} | logfmt                # Parse logfmt
{service="api"} | json | status >= 500  # Filter parsed field

# Metric queries
rate({service="api"} |= "error" [5m])  # Error rate per second
count_over_time({service="api"}[1h])    # Log volume per hour
```
