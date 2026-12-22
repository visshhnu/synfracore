// Kubernetes & OpenShift workbook: "Troubleshooting". t01–t08 come from kind
// run records; t09–t13 are bash on the downloadable snapshot and are re-run on
// every build (runs/build/, runs/build-records.json).
import type { PrepSection } from "../types";
import { S, buildTask, checked, onceTask, qa } from "./sources";

export const troubleshooting: PrepSection = {
  slug: "troubleshooting",
  title: "Troubleshooting",
  intro: "Break it on purpose, read the evidence, fix it. Tasks t09–t13 need no cluster: they read a snapshot of a broken namespace (`pods.txt`, `events.txt`, `nodes.txt`) from the downloads on the [workbook home](/prep/k8s-openshift). The basic pod errors are also in the [DevOps workbook](/prep/devops/kubernetes); here each one is reproduced and read in full.",
  countLabel: "13 tasks, 2 questions",
  items: [
    onceTask("t01", {
      level: "Basic", title: "CrashLoopBackOff: read the log of the attempt that died", tags: ["crashloopbackoff", "logs"],
      sources: [S.debugApp, S.podLife], reviewedAgainst: "the Kubernetes debug Pods page",
      why: "Between restarts the kubelet waits longer each time (10 s, 20 s, 40 s …). While it waits, the crashed container is still the current one, so plain `kubectl logs` shows its error. Once a new attempt is running, `--previous` is the one that holds the crash.",
      mistake: ["Trusting `--previous` alone.", "On this run it could not read the older attempt's log, while plain `kubectl logs` had the error. Try both, and read the last exit code."],
      task: "Run a container that exits with an error. When it has restarted twice, show the restart count, the last exit code, and what `kubectl logs` and `kubectl logs --previous` return.",
    }),
    onceTask("t02", {
      level: "Basic", title: "ImagePullBackOff: find the exact reason, then fix the tag", tags: ["imagepullbackoff", "events"],
      sources: [S.debugApp, S.images], reviewedAgainst: "the Kubernetes debug Pods page",
      why: "\"Not found\" (wrong name or tag), \"unauthorized\" (missing pull secret) and a timeout (network or registry down) need three different fixes. The event says which one it is.",
      task: "Deploy an image tag that does not exist, read the pull error from the events, and fix the tag.",
    }),
    onceTask("t03", {
      level: "Intermediate", title: "OOMKilled: exit code 137 and the limit that caused it", tags: ["oomkilled", "limits"],
      sources: [S.res], reviewedAgainst: "the Kubernetes resource management page",
      why: "137 = 128 + 9: the process got SIGKILL. With reason `OOMKilled`, the kernel killed it for going over its memory limit.",
      task: "Run a container that keeps allocating memory under a 32Mi limit. Print the reason, the exit code and the limit.",
    }),
    onceTask("t04", {
      level: "Intermediate", title: "CreateContainerConfigError: a missing ConfigMap key", tags: ["configmap", "createcontainerconfigerror"],
      sources: [S.cm], reviewedAgainst: "the Kubernetes ConfigMaps page",
      why: "The image is fine and nothing has run yet: the kubelet cannot build the container's environment. The message names the missing key.",
      task: "Start a pod that reads `TAX_RATE` from a ConfigMap that lacks it. Read the message, add the key, and watch the pod start.",
    }),
    onceTask("t05", {
      level: "Intermediate", title: "Running but not Ready: a readiness probe on the wrong port", tags: ["readiness", "endpointslices"],
      sources: [S.podLife, S.eps], reviewedAgainst: "the Kubernetes Pod lifecycle page",
      why: "A pod can be Running with 0 restarts and still get no traffic: until readiness passes, its endpoint is marked not ready and the Service skips it.",
      task: "Deploy nginx with a readiness probe on port 8080 (nginx listens on 80). Show READY, the endpoint condition and the probe event, then fix the port.",
    }),
    onceTask("t06", {
      level: "Advanced", title: "Debug a container that has no shell", tags: ["kubectl-debug", "ephemeral-containers"],
      sources: [S.debugPod], reviewedAgainst: "the Kubernetes debug running Pods page",
      why: "Minimal images have no shell, so `kubectl exec` fails. An **ephemeral container** joins the pod with your tools; `--target` shares the app's process namespace.",
      task: "Try to exec into a pod built from the `pause` image, then attach a busybox debug container and look at the app's processes.",
    }),
    onceTask("t07", {
      level: "Advanced", title: "A node goes NotReady when its kubelet stops", tags: ["node", "kubelet", "notready"],
      sources: [S.debugCluster], reviewedAgainst: "the Kubernetes troubleshooting clusters page",
      why: "NotReady usually means the kubelet stopped reporting, not that the machine is off. After a short wait the node gets `unreachable` taints, and its pods are evicted once their toleration time runs out.",
      mistake: ["Restarting pods on a NotReady node.", "The problem is the node. Look at the kubelet first (`systemctl status kubelet`, `journalctl -u kubelet`)."],
      task: "Stop the kubelet on `kp-worker2` (a timer starts it again two minutes later). Show the node status, the condition message and the taints, then wait for it to recover.",
    }),
    onceTask("t08", {
      level: "Basic", title: "Only the warnings, please", tags: ["events"],
      sources: [S.events], reviewedAgainst: "the kubectl events reference",
      why: "A busy namespace prints hundreds of Normal events. `kubectl events --types=Warning` shows only the ones that need attention, oldest first.",
      task: "Run one healthy and one crashing Deployment, then list only the warning events.",
    }),
    buildTask("t09", {
      level: "Basic", title: "Count pods by status from a saved `kubectl get pods -A`", tags: ["awk", "snapshot"],
      sources: [S.debugApp], reviewedAgainst: "the downloadable snapshot",
      why: "In an incident you often get a pasted output, not cluster access. Counting by status tells you the size of the problem in one line.",
      task: "From `pods.txt`, count the `shop-prod` pods by STATUS.",
    }),
    buildTask("t10", {
      level: "Intermediate", title: "List pods that are not fully ready", tags: ["awk", "snapshot"],
      sources: [S.podLife], reviewedAgainst: "the downloadable snapshot",
      why: "\"Running\" is not enough: `1/2` READY means one container is failing. Check both columns.",
      task: "From `pods.txt`, print every pod that is not Running, or Running with fewer ready containers than total.",
    }),
    buildTask("t11", {
      level: "Advanced", title: "The RESTARTS column trap in awk", tags: ["awk", "snapshot"],
      sources: [S.podLife], reviewedAgainst: "the downloadable snapshot",
      why: "`kubectl` prints restarts as `4 (2m4s ago)`: three words. Column numbers after it shift for those rows only, so scripts break on exactly the pods you care about.",
      task: "Show the wrong way (a fixed column for AGE) and a safe way (count from the right) on `pods.txt`.",
    }),
    buildTask("t12", {
      level: "Basic", title: "Group warning events by reason", tags: ["awk", "events", "snapshot"],
      sources: [S.events], reviewedAgainst: "the downloadable snapshot",
      task: "From `events.txt`, count the Warning events by REASON, largest first.",
    }),
    buildTask("t13", {
      level: "Intermediate", title: "Why is the Pending pod not scheduled?", tags: ["pending", "events", "snapshot"],
      sources: [S.res], reviewedAgainst: "the downloadable snapshot",
      why: "The scheduler explains itself in one FailedScheduling event: how many nodes, and why each group was rejected.",
      task: "From `events.txt`, print the Pending pod's name and the scheduler's reason.",
    }),
    qa("t14", {
      level: "Scenario", title: "A five-step method that works for any pod problem", tags: ["method"],
      sources: [S.debugApp],
      answer: "1. **Scope**: one pod, one Deployment, one node or everything? `kubectl get pods -A -o wide | grep -v Running` and `kubectl get nodes`.\n2. **Status and reason**: `kubectl describe pod`: container state, reason, last exit code, and the Events at the bottom.\n3. **Logs**: `kubectl logs <pod> [-c <container>] --previous` for crashes.\n4. **What changed**: `kubectl rollout history`, recent config changes, a new image, node events.\n5. **Fix, then prove it**: roll back first if users are affected, find the cause second, and add the check that would have caught it.\n\nSay the steps aloud in an interview; the order matters more than speed.",
      v: checked("Read against the Kubernetes debug Pods page on 2026-12-22."),
    }),
    qa("t15", {
      level: "Intermediate", title: "Is the API server healthy? livez and readyz, not healthz", tags: ["apiserver", "health"],
      sources: [S.health],
      answer: "Use `kubectl get --raw='/readyz?verbose'` (can it serve requests?) and `/livez?verbose` (should it be restarted?). Each prints one line per check, so a failing etcd check shows by name. `/healthz` is deprecated since v1.16. For one check, ask for it alone: `/readyz/etcd`.",
      v: checked("Read against the Kubernetes API health endpoints page on 2026-12-22."),
    }),
  ],
};
