// Kubernetes & OpenShift workbook: "Scheduling & resources". Task code and
// outputs come from the run records (runs/kind/<id>.sh, runs/kind-records.json).
import type { PrepSection } from "../types";
import { S, checked, glossary, onceTask, qa } from "./sources";

export const scheduling: PrepSection = {
  slug: "scheduling",
  title: "Scheduling & resources",
  intro: "Where a pod lands, how much it may use, and what happens when a node runs short. The practice cluster has two workers, `kp-worker` and `kp-worker2`; tasks that label or taint a node undo it at the end.",
  countLabel: "8 tasks, 4 questions",
  items: [
    onceTask("s01", {
      level: "Basic", title: "Three QoS classes from three resource settings", tags: ["qos", "requests", "limits"],
      sources: [S.qos, S.res], reviewedAgainst: "the Kubernetes Pod QoS classes page",
      why: "When a node runs out of memory, the kubelet evicts BestEffort pods first and Guaranteed pods last. You choose the class through requests and limits.",
      mistake: ["Setting only limits and thinking the pod is BestEffort.", "If you set only a limit, Kubernetes copies it into the request. Requests equal to limits for every container (CPU and memory) makes the pod Guaranteed."],
      task: "Create one pod of each QoS class and print the class Kubernetes gave each.",
    }),
    onceTask("s02", {
      level: "Basic", title: "Pending: the pod asks for more CPU than any node has", tags: ["pending", "requests"],
      sources: [S.res, S.debugApp], reviewedAgainst: "the Kubernetes debug Pods page",
      why: "The scheduler places pods by **requests**, not by real use. A request no node can satisfy keeps the pod Pending forever, and the reason is in the events.",
      task: "Create a pod that requests 64 CPUs and read why it is not scheduled.",
    }),
    onceTask("s03", {
      level: "Intermediate", title: "Keep a node for batch work with a taint", tags: ["taints", "tolerations"],
      sources: [S.taints], reviewedAgainst: "the Kubernetes taints and tolerations page",
      why: "A taint pushes pods away from a node; a toleration lets a pod in. Interviewers check that you know a toleration does **not** pull a pod to that node.",
      mistake: ["Adding only a toleration and expecting the pod on the tainted node.", "A toleration only allows it. Add a nodeSelector or node affinity too, as this task does."],
      task: "Taint `kp-worker2` for batch work. Show that ordinary pods avoid it and that a pod with the toleration and a nodeSelector runs there.",
    }),
    onceTask("s04", {
      level: "Intermediate", title: "Require nodes with a label (node affinity)", tags: ["node-affinity"],
      sources: [S.affinity], reviewedAgainst: "the Kubernetes assigning Pods to nodes page",
      why: "`requiredDuringSchedulingIgnoredDuringExecution` is a hard rule at scheduling time. \"IgnoredDuringExecution\" means removing the label later does not evict running pods.",
      task: "Label one worker `disk=ssd` and run 3 replicas that must land on it.",
    }),
    onceTask("s05", {
      level: "Advanced", title: "Pod anti-affinity: one replica per node, and the one that cannot fit", tags: ["pod-anti-affinity", "pending"],
      sources: [S.affinity], reviewedAgainst: "the Kubernetes assigning Pods to nodes page",
      why: "Required anti-affinity spreads replicas across nodes, but it is a hard rule: with more replicas than nodes, the extra ones stay Pending.",
      mistake: ["Using required anti-affinity on a Deployment that can scale past the node count.", "Use `preferredDuringScheduling…` or a topology spread constraint if extra replicas should still run."],
      task: "Run 3 replicas that must never share a node, on a cluster with 2 schedulable workers.",
    }),
    onceTask("s06", {
      level: "Advanced", title: "Spread replicas evenly with a topology spread constraint", tags: ["topology-spread"],
      sources: [S.spread], reviewedAgainst: "the Kubernetes Pod topology spread constraints page",
      why: "`maxSkew: 1` keeps the difference between the fullest and emptiest node at one pod. In production the key is usually `topology.kubernetes.io/zone`.",
      mistake: ["Leaving `nodeTaintsPolicy` at its default on a cluster with tainted nodes.", "By default, tainted nodes (here the control plane) still count as places to spread to. They hold 0 pods, so the skew blocks the third replica and it stays Pending. `nodeTaintsPolicy: Honor` leaves them out."],
      task: "Run 4 replicas with `maxSkew: 1` across nodes and count pods per node.",
    }),
    onceTask("s07", {
      level: "Intermediate", title: "Namespace defaults and a quota", tags: ["limitrange", "resourcequota"],
      sources: [S.limitrange, S.quota], reviewedAgainst: "the Kubernetes limit ranges and resource quotas pages",
      why: "A platform team gives each team a namespace with defaults (LimitRange) and a ceiling (ResourceQuota). The quota is checked when the pod is created, so the error comes from `kubectl`, not from the scheduler.",
      mistake: ["Adding a CPU quota without defaults.", "Every pod must then state its CPU request, or it is rejected. A LimitRange with `defaultRequest` fills it in."],
      task: "Give a namespace default requests and a quota of 2 pods. Create three pods and read the error for the third.",
    }),
    onceTask("s08", {
      level: "Advanced", title: "Resize a running pod's CPU without a restart", tags: ["in-place-resize"],
      sources: [S.resize], reviewedAgainst: "the Kubernetes resize container resources page", volatile: true,
      why: "In-place resize is GA in current Kubernetes. It changes requests and limits through the `resize` subresource; for CPU the container keeps running.",
      mistake: ["Using `kubectl edit pod` to change resources.", "The ordinary pod update rejects it; patch the `resize` subresource (kubectl 1.32 or newer)."],
      task: "Raise a running pod's CPU from 100m to 200m and show that the restart count stays 0.",
    }),
    qa("s09", {
      level: "Intermediate", title: "How does the HPA decide how many replicas?", tags: ["hpa"],
      sources: [S.hpa],
      answer: "desired = ceil(current replicas × current metric ÷ target metric). With 4 pods at 90% CPU and a target of 60%: ceil(4 × 90 ÷ 60) = 6. The HPA skips a change when the ratio is within the **tolerance**, 10% by default. CPU utilisation is measured **against the request**, so a pod without a CPU request cannot be scaled on CPU. It needs the metrics API (metrics-server on most clusters, which kind does not include).",
      v: checked("Read against the Kubernetes HPA page on 2026-12-22."),
    }),
    qa("s10", {
      level: "Intermediate", title: "Priority and preemption: who gets evicted for whom?", tags: ["priority", "preemption"],
      sources: [S.priority],
      answer: "A **PriorityClass** gives pods a number. When a high-priority pod cannot be scheduled, the scheduler may **preempt** (evict) lower-priority pods on one node to make room. PodDisruptionBudgets are respected on a best-effort basis only. Keep the built-in `system-cluster-critical` and `system-node-critical` classes for cluster parts, and avoid giving every team the highest class, or priority means nothing.",
      v: checked("Read against the Kubernetes Pod priority and preemption page on 2026-12-22."),
    }),
    qa("s11", {
      level: "Advanced", title: "Node-pressure eviction versus OOMKilled", tags: ["eviction", "oom"],
      sources: [S.eviction, S.qos],
      answer: "They are different events. **OOMKilled** is the Linux kernel killing one container that went over its own memory **limit** (exit code 137); the pod stays and the container restarts. **Eviction** is the kubelet removing whole pods because the **node** is short of memory, disk or PIDs (for example `memory.available` below its threshold). It picks pods that use more than they requested first, then by priority. An evicted pod shows status `Evicted` and is not restarted on that node; its controller creates a new one.",
      v: checked("Read against the Kubernetes node-pressure eviction and QoS pages on 2026-12-22."),
    }),
    glossary("s12", {
      level: "Basic", title: "Scheduling words", tags: ["glossary"],
      sources: [S.res, S.taints, S.affinity],
      terms: [
        { term: "Request", meaning: "What the scheduler reserves for a container. Placement uses requests only." },
        { term: "Limit", meaning: "The ceiling at run time: CPU above it is throttled, memory above it is OOMKilled." },
        { term: "QoS class", meaning: "Guaranteed, Burstable or BestEffort, worked out from requests and limits." },
        { term: "Taint / toleration", meaning: "A taint on a node repels pods; a toleration on a pod lets it ignore that taint." },
        { term: "Node affinity", meaning: "Rules that attract a pod to nodes with certain labels." },
        { term: "Pod (anti-)affinity", meaning: "Rules about which other pods a pod should (or should not) run near." },
        { term: "Topology spread", meaning: "Keep replicas evenly spread across nodes or zones, within `maxSkew`." },
        { term: "Cordon", meaning: "Mark a node unschedulable; running pods stay." },
      ],
    }),
  ],
};
