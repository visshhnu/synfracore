# Loki + OpenTelemetry — Installation Guide

> **Promtail end of life (2 March 2026).** Grafana Labs ended Promtail on 2 March 2026: no more updates or support, and its Helm chart is deprecated. Collect logs for Loki with **Grafana Alloy** instead. To move an existing setup, run `alloy convert --source-format=promtail --output=config.alloy promtail.yaml` (the Installation tab shows the output). Sources: [Promtail docs (end-of-life notice)](https://grafana.com/docs/loki/latest/send-data/promtail/), [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

This page installs Loki with **Grafana Alloy** as the log collector, two ways: on Kubernetes with Helm, and locally with Docker Compose. Every config below was run as written (see the "Run by" line under each).

## Which Helm charts to use (December 2026)

| Chart | Status | Use it? |
|---|---|---|
| `grafana-community/loki` 22.6.0 (Loki 3.7.11) | Maintained by Grafana Community Champions | **Yes** — open-source Loki |
| `grafana/alloy` 1.17.0 (Alloy v1.23.0) | Maintained by Grafana Labs | **Yes** — the log collector |
| `grafana-community/grafana` 15.5.2 (Grafana 13.4.0) | Maintained by Grafana Community Champions | **Yes** — the UI |
| `grafana/loki-stack` | Deprecated, still ships Loki 2.9.3 and Promtail | No |
| `grafana/promtail` | Deprecated with Promtail itself | No |
| `grafana/loki` | Marked deprecated; now aimed at Grafana Enterprise Logs | No, for open-source Loki |

Sources: [Loki Helm install docs](https://grafana.com/docs/loki/latest/setup/install/helm/), [loki-stack README](https://github.com/grafana/helm-charts/tree/main/charts/loki-stack), [promtail chart README](https://github.com/grafana/helm-charts/tree/main/charts/promtail), [Install Alloy on Kubernetes](https://grafana.com/docs/alloy/latest/set-up/install/kubernetes/); versions from `helm search repo` (checked 2026-12-22).

## Install on Kubernetes (Helm)

### 1. Add the chart repositories

```bash
helm repo add grafana-community https://grafana-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update
```

### 2. Install Loki (single-binary mode, for a lab cluster)

```yaml
# loki-values.yaml — single-binary Loki for a lab cluster (filesystem storage)
deploymentMode: SingleBinary
loki:
  auth_enabled: false
  commonConfig:
    replication_factor: 1
  storage:
    type: filesystem
  schemaConfig:
    configs:
      - from: "2024-04-01"
        store: tsdb
        object_store: filesystem
        schema: v13
        index:
          prefix: loki_index_
          period: 24h
singleBinary:
  replicas: 1
read:
  replicas: 0
write:
  replicas: 0
backend:
  replicas: 0
chunksCache:
  enabled: false     # memcached caches: worth it in production, too heavy for a lab
resultsCache:
  enabled: false
```

```bash
helm install loki grafana-community/loki --version 22.6.0 \
  --namespace logging --create-namespace -f loki-values.yaml
```

Single-binary mode runs every Loki component in one pod with local disk storage. That is right for learning and small clusters. Production setups use object storage (Advanced tab) and the simple-scalable or distributed mode.

### 3. Install Grafana Alloy as a DaemonSet

A DaemonSet runs one Alloy pod on every node. Each pod reads the log files of the containers on its own node (`/var/log/pods/...`), adds Kubernetes labels, and pushes to Loki through the `loki-gateway` service the Loki chart created.

```yaml
# alloy-values.yaml — Alloy as a DaemonSet that tails pod log files on its own node
alloy:
  mounts:
    varlog: true            # mount the node's /var/log (read-only) into Alloy
  extraEnv:
    - name: NODE_NAME
      valueFrom:
        fieldRef:
          fieldPath: spec.nodeName
  configMap:
    content: |
      // Find the pods running on this node only (each node's Alloy reads its own pods).
      discovery.kubernetes "pods" {
        role = "pod"
        selectors {
          role  = "pod"
          field = "spec.nodeName=" + sys.env("NODE_NAME")
        }
      }

      // Kubernetes metadata -> Loki labels, and the path of each container's log file.
      discovery.relabel "pods" {
        targets = discovery.kubernetes.pods.targets

        rule {
          source_labels = ["__meta_kubernetes_namespace"]
          target_label  = "namespace"
        }
        rule {
          source_labels = ["__meta_kubernetes_pod_name"]
          target_label  = "pod"
        }
        rule {
          source_labels = ["__meta_kubernetes_pod_container_name"]
          target_label  = "container"
        }
        rule {
          source_labels = ["__meta_kubernetes_pod_label_app"]
          target_label  = "app"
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
          enabled = true        // expand the * in __path__
        }
        forward_to = [loki.process.pods.receiver]
      }

      loki.process "pods" {
        stage.cri {}            // unwrap the containerd / CRI-O log format
        forward_to = [loki.write.default.receiver]
      }

      loki.write "default" {
        endpoint {
          url = "http://loki-gateway.logging.svc.cluster.local/loki/api/v1/push"
        }
      }
```

```bash
helm install alloy grafana/alloy --version 1.17.0 \
  --namespace logging -f alloy-values.yaml
```

How the Alloy config reads, top to bottom: `discovery.kubernetes` lists the pods on this node → `discovery.relabel` turns pod metadata into the labels `namespace`, `pod`, `container`, `app` and builds each log file's path → `loki.source.file` tails those files → `loki.process` strips the container runtime's wrapper (`stage.cri`) → `loki.write` sends to Loki. The `spec.nodeName` filter matters: without it, every Alloy pod would ship every pod's logs and Loki would store them once per node.

### 4. Install Grafana with Loki already connected

```yaml
# grafana-values.yaml — Grafana with Loki already added as a data source
datasources:
  datasources.yaml:
    apiVersion: 1
    datasources:
      - name: Loki
        type: loki
        url: http://loki-gateway.logging.svc.cluster.local
        isDefault: true
```

```bash
helm install grafana grafana-community/grafana --version 15.5.2 \
  --namespace logging -f grafana-values.yaml

# Admin password, then open http://localhost:3000 (user: admin)
kubectl get secret --namespace logging grafana \
  -o jsonpath="{.data.admin-password}" | base64 --decode
kubectl port-forward -n logging svc/grafana 3000:80
```

**Run by the SynfraCore team on 2026-12-22** on a throwaway k3s v1.37.4 cluster: every rendered chart passed `kubectl apply --dry-run=server` (except the Grafana chart's optional `helm test` pod, whose service account is created in the same apply); then all three charts were installed for real. A test pod's JSON log lines reached Loki within two minutes with the labels `app`, `namespace`, `pod` and `container`, Alloy logged no errors, and Grafana's data-source check returned "Data source successfully connected."

## Install locally — Docker Compose

Four containers: Loki, Alloy, Grafana, and a small demo app that prints JSON logs. Alloy finds containers through the Docker API, parses their JSON, drops health-check lines, and also tails any `*.log` file you put in `./logs`.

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

```bash
mkdir -p logs
echo 'level=error method=POST path=/api/pay status=500 duration_ms=870' > logs/app.log
docker compose up -d
curl http://localhost:3100/ready       # "ready" (allow ~30 s after start)
```

Then open Grafana at http://localhost:3000 (admin / admin on first login), add a **Loki** data source with URL `http://loki:3100`, and query `{service="demo"}` in Explore. Alloy's own UI at http://localhost:12345 shows every component and whether it is healthy.

The Docker socket is mounted read-only (`:ro`): Alloy only needs to list containers and read their logs.

**Run by the SynfraCore team on 2026-12-22** with Docker Engine 29.2: logs from the demo container arrived with the labels `service`, `container` and `level`; the file in `./logs` arrived as `{job="app-files"}`; `count_over_time({service="demo"} |= "/health" [5m])` returned nothing (the drop stage works); Alloy logged no errors; Grafana (`:latest`, 13.4.1 that day) connected to the Loki data source at `http://loki:3100` ("Data source successfully connected.").

## Migrating from Promtail

Alloy converts a Promtail config for you:

```bash
alloy convert --source-format=promtail --output=config.alloy promtail.yaml
# Docker version, no install needed:
docker run --rm -v "$PWD:/work" grafana/alloy:v1.23.0 \
  convert --source-format=promtail --output=/work/config.alloy /work/promtail.yaml
```

A classic Promtail file job:

```yaml
server:
  http_listen_port: 9080
positions:
  filename: /tmp/positions.yaml
clients:
  - url: http://loki:3100/loki/api/v1/push
scrape_configs:
  - job_name: system
    static_configs:
      - targets: [localhost]
        labels:
          job: varlogs
          __path__: /var/log/*.log
```

becomes:

```alloy
loki.source.file "system" {
  targets = [{
    __address__ = "localhost",
    __path__    = "/var/log/*.log",
    job         = "varlogs",
  }]
  forward_to = [loki.write.default.receiver]

  file_match {
    enabled = true
  }
  legacy_positions_file = "/tmp/positions.yaml"
}

loki.write "default" {
  endpoint {
    url = "http://loki:3100/loki/api/v1/push"
  }
  external_labels = {}
}
```

Note `legacy_positions_file`: Alloy reads Promtail's saved read offsets, so after the switch it carries on where Promtail stopped instead of shipping old lines again. Add `--report=report.txt` to list anything that could not be converted, and review the output before you use it. (Alloy can also run a Promtail file directly with `alloy run --config.format=promtail`, but converting once and keeping the Alloy file is easier to maintain.) **Run by the SynfraCore team on 2026-12-22**: the conversion above exited 0 with this output. Source: [Migrate from Promtail to Alloy](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/) (checked 2026-12-22).

## Verify Everything Works

```bash
# 1. Loki is up and has labels
curl -s http://localhost:3100/ready
curl -s "http://localhost:3100/loki/api/v1/labels"

# 2. Alloy components are healthy: open http://localhost:12345
#    (on Kubernetes: kubectl port-forward -n logging ds/alloy 12345:12345)

# 3. In Grafana Explore (Loki data source):
# {namespace="default"}
# {namespace="default"} |= "error" | json
```

## Common Installation Issues

**Alloy pods are running but no logs appear in Grafana**
```bash
kubectl logs -n logging ds/alloy -c alloy | grep -i error
# Most common cause: the loki.write endpoint URL doesn't match Loki's in-cluster
# service (with the grafana-community/loki chart it is the loki-gateway service)
```
The Alloy UI (port 12345) shows each component's health and, for `loki.source.file`, which files it is reading.

**"429 Too Many Requests" / rate-limit errors on ingestion**
Check `limits_config.ingestion_rate_mb` in the Loki config (covered in Intermediate). A burst above the configured rate is rejected, not queued, by design.

**Loki pod stays Pending**
```bash
kubectl get pvc -n logging
# The chart asks for a PersistentVolumeClaim; confirm the cluster's default
# StorageClass can satisfy it
```

**Grafana shows the Loki data source but queries return nothing**
Confirm the label selector in the query matches labels Alloy actually attaches. In the Alloy UI, open `discovery.relabel.pods` to see the labels each target gets.

## What's Installed

- **Loki** — log storage and query engine (single-binary mode here)
- **Grafana Alloy** — the log collector, one pod per node, adding Kubernetes labels
- **Grafana** — with Loki connected as a data source, ready for Explore

## Next Steps

Go to the **Fundamentals** section to run your first LogQL queries.
