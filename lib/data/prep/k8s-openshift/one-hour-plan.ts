// Kubernetes & OpenShift workbook: the one-hour plan and the practice cluster.
import type { PrepSection } from "../types";
import { S, checked, note } from "./sources";

const B = "/prep/k8s-openshift";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "One-hour plan",
  intro: "Interview tomorrow? Use this page. More time? Start with the [3-week plan](/prep/k8s-openshift/study-plan) and come back here the evening before.",
  items: [
    note("plan-1h", {
      level: "Intermediate", title: "One hour before the interview, and the practice cluster", tags: ["plan", "setup", "kind"],
      sources: [S.kind, S.kindRelease, S.envoyGw, S.helmOci], volatile: true,
      v: checked("The kind and Envoy Gateway commands were read against their official docs on 2026-12-22."),
      body: [
        { table: { columns: ["Minutes", "Do this", "Where"], rows: [
          ["0–10", "Say your introduction and one outage story aloud, twice", `[HR round](${B}/hr-round): h01, h02`],
          ["10–25", "The five pod errors and the first command for each", `[Interview questions](${B}/interview-questions): i21; [Troubleshooting](${B}/troubleshooting): t14`],
          ["25–35", "Requests and limits, probes, Services and DNS", `[Interview questions](${B}/interview-questions): i05, i07, i11, i12`],
          ["35–45", "One scenario with the method, aloud", `[Scenarios](${B}/scenarios): sc01 or sc04`],
          ["45–55", "OpenShift role? SCCs, Routes, updates. Platform role? Gateway API, GitOps", `[OpenShift essentials](${B}/openshift-essentials): e07, e05; [Interview questions](${B}/interview-questions): i13, i27`],
          ["55–60", "Choose two questions for the interviewer", `[HR round](${B}/hr-round): h08`],
        ] } },
        { md: "**The practice cluster.** You need Docker (Docker Desktop, or Docker Engine in Linux/WSL), `kind`, `kubectl` and, for the Helm and Gateway tasks, `helm`. All free; no cloud account. The task outputs in this workbook come from a cluster with this layout, running Kubernetes v1.37.0 (kind v0.33.0's default node image):" },
        { code: { label: "kind-3-nodes.yaml", lang: "yaml", code: `kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
- role: control-plane
- role: worker
- role: worker` } },
        { code: { label: "Create it (about two minutes)", lang: "bash", code: `kind create cluster --name kp --config kind-3-nodes.yaml
kubectl get nodes        # kp-control-plane, kp-worker, kp-worker2: Ready` } },
        { md: "**Before the Gateway tasks** (n04, n05): install Envoy Gateway, which also installs the Gateway API CRDs. kind has no cloud load balancer, so the GatewayClass below gives the proxy a ClusterIP Service and the tasks call it from inside the cluster." },
        { code: { label: "Gateway setup (once)", lang: "bash", code: `helm upgrade --install eg oci://docker.io/envoyproxy/gateway-helm --version 1.10.1 \\
  -n envoy-gateway-system --create-namespace --wait --timeout 300s
kubectl apply -f - <<'YAML'
apiVersion: gateway.envoyproxy.io/v1alpha1
kind: EnvoyProxy
metadata: { name: clusterip, namespace: envoy-gateway-system }
spec:
  provider:
    type: Kubernetes
    kubernetes:
      envoyService: { type: ClusterIP }
---
apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata: { name: eg }
spec:
  controllerName: gateway.envoyproxy.io/gatewayclass-controller
  parametersRef: { group: gateway.envoyproxy.io, kind: EnvoyProxy, name: clusterip, namespace: envoy-gateway-system }
YAML
kubectl wait --for=condition=Accepted gatewayclass/eg --timeout=120s` } },
        { md: "A computer with 8 GB of memory runs this cluster if little else is open. Two tasks change nodes on purpose (t07 stops a kubelet for two minutes; o01 drains a node) and undo it themselves. When you finish for the day, `kind delete cluster --name kp` frees everything.\n\n**How to use a task:** read it, try it for ten minutes, then open the solution. Your pod names, IPs and ages will differ from the stored output; the statuses and messages should not." },
      ],
    }),
  ],
};
