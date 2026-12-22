# Kubernetes — Workloads, Networking & Storage

## Deployments, StatefulSets, and DaemonSets — choosing the right one

A **Deployment** manages stateless, interchangeable pods — any replica can be killed and replaced with an identical one, no stable identity or storage needed. Use it for web servers, APIs, microservices.

A **StatefulSet** gives each pod a stable, ordinal name (`db-0`, `db-1`, `db-2`), ordered startup/shutdown, and its own PersistentVolumeClaim that follows it across rescheduling — the pod can move to a different node and still get the same data back. Use it for databases, Kafka, anything where "which specific instance" matters.

A **DaemonSet** ensures exactly one pod runs on every node (or every matching node) — used for node-level agents: log collectors, monitoring exporters, CNI plugins. It doesn't scale with a replica count; it scales with your node count automatically.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 3
  strategy: { type: RollingUpdate, rollingUpdate: { maxUnavailable: 0, maxSurge: 1 } }
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
      - name: web
        image: myapp:v2.1.0
        resources: { requests: { cpu: "100m", memory: "128Mi" }, limits: { memory: "256Mi" } }
```

## ConfigMaps and Secrets — configuration, correctly separated

ConfigMaps hold non-sensitive configuration; Secrets hold sensitive data — but by default, Secrets are only **base64-encoded, not encrypted**. Anyone with `get`/`list` RBAC access on Secrets, or read access to etcd directly, can decode them trivially. Real production hardening needs at least one of: etcd encryption at rest, or better, external secret management (AWS Secrets Manager, Azure Key Vault, HashiCorp Vault) via an External Secrets Operator, so credentials never live in Kubernetes' own storage at all.

```yaml
apiVersion: v1
kind: ConfigMap
metadata: { name: app-config }
data:
  LOG_LEVEL: "info"
---
# mounted as env vars or files
envFrom:
- configMapRef: { name: app-config }
```

## Services and Ingress — routing traffic in

| Type | Reachable from | Use case |
|---|---|---|
| ClusterIP (default) | Inside cluster only | Service-to-service traffic — most services in a real cluster |
| NodePort | Node IP + static port | Dev/testing, non-cloud clusters |
| LoadBalancer | External cloud LB | Direct external access, TCP/UDP services |
| ExternalName | Internal DNS alias | Integrating an external dependency into cluster DNS |

```conceptgrid
{
  "boxes": [
    { "title": "ClusterIP", "description": "Default — inside cluster only. Most services in a real cluster", "color": "blue" },
    { "title": "NodePort", "description": "Node IP + static port. Dev/testing, non-cloud clusters", "color": "purple" },
    { "title": "LoadBalancer", "description": "External cloud LB. Direct external access, TCP/UDP services", "color": "green" },
    { "title": "ExternalName", "description": "Internal DNS alias. Integrating an external dependency into cluster DNS", "color": "amber" }
  ]
}
```

An Ingress is a separate resource routing external HTTP/HTTPS by host/path to one or more Services — it needs an Ingress Controller (for example Traefik, HAProxy or your cloud provider's controller) actually running in the cluster to do anything; the resource alone is just a routing spec. Production pattern: one `LoadBalancer` Service for the Ingress Controller itself, `ClusterIP` for everything it routes to — this avoids paying for (and managing) a separate cloud load balancer per service.

> **Ingress NGINX retired (March 2026).** The Kubernetes project's community controller, `ingress-nginx` ([kubernetes/ingress-nginx](https://github.com/kubernetes/ingress-nginx), now archived), gets no more releases, bug fixes or security fixes. Existing installs keep running but stay exposed to any new vulnerability. For new work, use [Gateway API](https://gateway-api.sigs.k8s.io/), the modern replacement for Ingress, or a maintained Ingress controller from the [Kubernetes list](https://kubernetes.io/docs/concepts/services-networking/ingress-controllers/). F5's NGINX Ingress Controller (`nginx/kubernetes-ingress`) is a separate product and is still maintained. Sources: [Kubernetes blog, 11 Nov 2025](https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/); [Kubernetes Steering and Security Response Committees, 29 Jan 2026](https://kubernetes.io/blog/2026/01/29/ingress-nginx-statement/) (checked 2026-12-22).

### Gateway API — the current way to route traffic in

Gateway API (`gateway.networking.k8s.io`, v1 resources; current release v1.7.1) does the same job as Ingress and splits it by role:

- **GatewayClass** — which implementation runs the traffic (installed by the platform team; for example Envoy Gateway, Istio, Cilium, Kong, Traefik or NGINX Gateway Fabric).
- **Gateway** — the entry point: listeners, ports, hostnames and TLS. Owned by the cluster operator.
- **HTTPRoute** — the routing rules: hostnames, path matches and backend Services. Owned by each app team, in its own namespace.

What you learned for Ingress carries over: host and path rules become HTTPRoute `matches`, and the Ingress controller becomes a Gateway implementation. Things Ingress could only do through controller-specific annotations — traffic weights, header matches, redirects — are part of the standard API. The Ingress API itself still works but is frozen: it gets no new features.

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: web
  namespace: infra
spec:
  gatewayClassName: example        # set by the Gateway API implementation you install
  listeners:
  - name: http
    protocol: HTTP
    port: 80
    allowedRoutes:
      namespaces:
        from: All                  # let app teams attach routes from their namespaces
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: shop
  namespace: production
spec:
  parentRefs:
  - name: web
    namespace: infra
  hostnames: ["shop.example.com"]
  rules:
  - matches:
    - path: { type: PathPrefix, value: /api }
    backendRefs:                   # weights are part of the standard API
    - name: api-v1
      port: 80
      weight: 90
    - name: api-v2
      port: 80
      weight: 10
  - backendRefs:                   # everything else goes to the frontend
    - name: frontend
      port: 80
```

Both manifests were checked with `kubectl apply --dry-run=server` against Kubernetes v1.37.4 with the Gateway API v1.7.1 CRDs installed (2026-12-22). `gatewayClassName: example` is a placeholder: use the class your implementation creates (`kubectl get gatewayclass`).

## Storage: PV, PVC, StorageClass

Containers are ephemeral — data written inside one is lost when the pod dies. Three resources work together: a **StorageClass** defines *how* storage gets provisioned (which cloud disk type, which driver); a **PersistentVolumeClaim** is a pod's *request* for storage; a **PersistentVolume** is the actual, bound storage resource, created either manually or dynamically by the StorageClass in response to a claim.

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: db-data }
spec:
  accessModes: [ReadWriteOnce]
  storageClassName: fast-ssd
  resources: { requests: { storage: 20Gi } }
```

## RBAC: the four objects and how they fit together

**Role** grants permissions within one namespace. **ClusterRole** grants permissions cluster-wide, or on cluster-scoped resources (nodes, PVs). **RoleBinding** attaches a Role (or ClusterRole) to a subject within one namespace. **ClusterRoleBinding** attaches a ClusterRole cluster-wide. The practical pattern: give a CI/CD service account a `ClusterRole` (defining *what* it can do) bound via a namespace-scoped `RoleBinding` (defining *where*) — this reuses one role definition across many namespaces without granting cluster-wide access.

## Debugging a Service that isn't routing traffic

```bash
kubectl get endpointslices -l kubernetes.io/service-name=myservice -n production
# ENDPOINTS <unset> means the Service's label selector doesn't match any pod's labels — the #1 real cause

kubectl describe svc myservice -n production | grep Selector
kubectl get pods --show-labels -n production | grep myapp
# Compare these two outputs directly — a typo or a missed label update is almost always the mismatch
```
An Ingress or Service that "isn't working" is overwhelmingly a label-selector mismatch or a not-yet-Ready pod (check `readinessProbe`) — not a networking bug, in the large majority of real cases.
