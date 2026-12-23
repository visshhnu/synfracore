// AI-DevOps workbook: "GPU and accelerator scheduling". kind task code and
// outputs come from run records (no GPU needed for them); GPU Operator, MIG,
// time-slicing and the DRA example driver are reviewed, not executed.
import type { PrepSection } from "../types";
import { S, checked, docTask, onceTask, qa } from "./sources";

export const gpu: PrepSection = {
  slug: "gpu",
  title: "GPU and accelerator scheduling",
  intro: "How Kubernetes hands out GPUs (device plugins, and the newer Dynamic Resource Allocation), how to share them, and how to stop one team's training job from taking all of them. The Kubernetes and Kueue tasks ran on kind with no GPU; everything that needs a real GPU is reviewed against NVIDIA's and Kubernetes' docs.",
  countLabel: "7 tasks, 5 questions",
  items: [
    onceTask("kind", "gp01", {
      level: "Basic", title: "A GPU request on a cluster with no GPU", tags: ["gpu", "scheduling", "pending"],
      sources: [S.resources], reviewedAgainst: "the Kubernetes resource-management page",
      why: "\"My training pod is stuck\" is the most common GPU ticket. The scheduler's event says exactly why; you need to know where to read it.",
      task: "Create a pod that asks for `nvidia.com/gpu: 1`, then read its phase, the scheduler's event and each node's allocatable GPUs.",
      after: [{ md: "No node advertises `nvidia.com/gpu`, so the pod waits forever (it is not an error, so nothing alerts). On a real GPU cluster the same message means every GPU is taken, the device plugin isn't running on the GPU nodes, or a taint keeps the pod off them (gp10). Alert on pods Pending longer than a few minutes." }],
    }),
    qa("gp02", { level: "Basic", title: "How GPUs appear in Kubernetes (device plugins)", tags: ["gpu", "device-plugin"], sources: [S.resources, S.gpuOperator],
      answer: "A GPU vendor's **device plugin** runs on each GPU node and advertises the GPUs as an **extended resource** such as `nvidia.com/gpu`. Pods ask for it in `resources.limits` (requests default to the limit and must equal it). Extended resources are whole integers and are not overcommitted: `nvidia.com/gpu: 1` gets one whole GPU, exclusively, and `0.5` is invalid. That is why GPU sharing needs extra machinery (time-slicing, MIG, or DRA). The **NVIDIA GPU Operator** installs and manages the pieces a node needs: the driver, the container toolkit, the device plugin, GPU Feature Discovery (node labels), DCGM monitoring and the MIG manager.",
      v: checked("Extended-resource rules read on the Kubernetes resource-management page; GPU Operator components on NVIDIA's overview page, 2026-12-23.") }),
    onceTask("kind", "gp03", {
      level: "Intermediate", title: "Kueue: a team quota, and a job that waits for it", tags: ["kueue", "quota", "batch"],
      sources: [S.kueueInstall, S.kueueConcepts, S.kueueJobs], reviewedAgainst: "the Kueue installation, concepts and \"run a Job\" pages",
      why: "Without a queue, batch jobs either fail on quota errors or overload the cluster. Kueue admits a job only when its whole request fits the team's quota, and holds the rest in order.",
      task: "Install Kueue v0.21.2, create a ResourceFlavor, a ClusterQueue with a 3-CPU quota and a LocalQueue for `team-ml`, submit two 2-CPU Jobs, and read which one is admitted.",
      after: [{ md: "Kueue suspends each new Job (through its webhook) and unsuspends it when it admits the Job's Workload. GPUs work the same way: add `nvidia.com/gpu` to `coveredResources` with a `nominalQuota`. ClusterQueues in a **cohort** can lend unused quota to each other and take it back (preemption), which is how teams share an expensive GPU pool fairly." }],
    }),
    onceTask("kind", "gp04", {
      level: "Advanced", title: "Dynamic Resource Allocation: a claim nobody can satisfy", tags: ["dra", "gpu"],
      sources: [S.dra, S.draTask], reviewedAgainst: "the Kubernetes DRA concept and task pages",
      why: "DRA is how Kubernetes now describes devices (GPUs, NICs, accelerators) richly enough to share and select them. Seeing the objects, and what an unsatisfied claim looks like, makes the rest of the docs readable.",
      task: "Check that the cluster serves `resource.k8s.io/v1`, create a DeviceClass for driver `gpu.example.com`, and run a pod that asks for one device through a ResourceClaimTemplate. Read the claim, the pod and the scheduler event.",
      after: [{ md: "No driver publishes **ResourceSlices** here, so the claim stays unallocated and the pod Pending. With a DRA driver installed (gp12, or NVIDIA's DRA driver on GPU nodes) the scheduler picks a device that matches the class and the request's CEL selectors, records it in the claim, and the driver prepares it for the container." }],
    }),
    qa("gp05", { level: "Intermediate", title: "Device plugin vs DRA", tags: ["dra", "device-plugin"], sources: [S.dra],
      answer: "**Device plugin**: a count (`nvidia.com/gpu: 2`). Simple, everywhere, but it can't say *which* kind of GPU, can't share one cleanly, and can't express \"two GPUs on the same NVLink\". **DRA** (`resource.k8s.io/v1`, stable since Kubernetes 1.35): drivers publish devices with attributes in **ResourceSlices**; admins define **DeviceClasses**; workloads ask through **ResourceClaims** (or per-pod **ResourceClaimTemplates**) with CEL selectors, for example memory above 40 GiB. The scheduler allocates a matching device and records the result in the claim. Use device plugins where they're enough; plan for DRA when you need sharing, selection by attributes, or devices other than GPUs.",
      v: checked("API group, kinds and the \"stable since v1.35\" state read on the Kubernetes DRA pages on 2026-12-23.") }),
    docTask("gp06", {
      level: "Intermediate", title: "Install the NVIDIA GPU Operator", tags: ["gpu-operator", "helm"],
      sources: [S.gpuOperator],
      needs: "a node with an NVIDIA GPU", docs: "NVIDIA GPU Operator overview and install pages",
      task: "Install the GPU Operator with Helm and check that the GPU nodes advertise `nvidia.com/gpu`.",
      code: `helm repo add nvidia https://helm.ngc.nvidia.com/nvidia && helm repo update
helm install gpu-operator nvidia/gpu-operator -n gpu-operator --create-namespace --version=v26.7.3
kubectl -n gpu-operator get pods          # driver, toolkit, device plugin, GFD, DCGM exporter, validator
kubectl get nodes -o custom-columns='NODE:.metadata.name,GPU:.status.allocatable.nvidia\\.com/gpu'`,
      expected: "After the validator pods complete, each GPU node shows its GPU count. Managed Kubernetes services often install the driver for you (check your provider's GPU page and the operator's options for disabling the driver it would install), so read before installing a second driver.",
    }),
    docTask("gp07", {
      level: "Advanced", title: "Share one GPU between pods with time-slicing", tags: ["gpu-sharing", "time-slicing"],
      sources: [S.gpuSharing],
      needs: "a GPU node with the GPU Operator", docs: "NVIDIA GPU Operator \"time-slicing GPUs\" page",
      task: "Configure the device plugin to advertise each GPU as four `nvidia.com/gpu` replicas.",
      lang: "yaml",
      code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: time-slicing-config
  namespace: gpu-operator
data:
  any: |-
    version: v1
    flags:
      migStrategy: none
    sharing:
      timeSlicing:
        resources:
        - name: nvidia.com/gpu
          replicas: 4
# then: kubectl patch clusterpolicies.nvidia.com/cluster-policy --type merge \\
#   -p '{"spec": {"devicePlugin": {"config": {"name": "time-slicing-config", "default": "any"}}}}'`,
      expected: "A node with one GPU now advertises `nvidia.com/gpu: 4`. NVIDIA's warning matters in interviews: unlike MIG there is no memory or fault isolation between replicas, so one pod can use all the GPU memory and crash the others, and four replicas don't give each pod a quarter of the compute. The operator doesn't watch the ConfigMap: restart the device-plugin DaemonSet after editing it.",
    }),
    qa("gp08", { level: "Advanced", title: "MIG: single and mixed strategies", tags: ["mig", "gpu-sharing"], sources: [S.gpuMig],
      answer: "**Multi-Instance GPU** splits a supported data-centre GPU into hardware-isolated instances, each with its own memory and compute slices (profiles such as `1g.10gb`). The GPU Operator's MIG manager applies a layout from the node label `nvidia.com/mig.config` (for example `all-1g.10gb`). The **strategy** decides how instances are advertised: **single**: every instance appears as `nvidia.com/gpu`, and all GPUs on the node must use the same profile; **mixed**: each profile is its own resource, such as `nvidia.com/mig-1g.10gb`, and whole GPUs stay `nvidia.com/gpu`. Choose MIG when tenants need isolation (inference for several teams); time-slicing when you only need more pods per GPU and trust them.",
      v: checked("Strategies, the mig.config label and resource names read on NVIDIA's GPU Operator MIG page on 2026-12-23.") }),
    qa("gp09", { level: "Intermediate", title: "What to monitor on a GPU", tags: ["gpu", "dcgm", "metrics"], sources: [S.dcgm],
      answer: "NVIDIA's **DCGM Exporter** serves Prometheus metrics (port 9400 by default). Watch: framebuffer memory used/free (`DCGM_FI_DEV_FB_USED`, `DCGM_FI_DEV_FB_FREE`): out-of-memory is the usual GPU failure; how busy the engine is (`DCGM_FI_PROF_GR_ENGINE_ACTIVE`) and tensor-core activity (`DCGM_FI_PROF_PIPE_TENSOR_ACTIVE`); temperature and power (`DCGM_FI_DEV_GPU_TEMP`, `DCGM_FI_DEV_POWER_USAGE`). Pair them with the server's own metrics (queue depth, time to first token): a GPU can look 100% busy while users wait, or idle because requests are stuck elsewhere. With time-slicing, DCGM can't attribute metrics to containers.",
      v: checked("Metric names and the default port read on NVIDIA's DCGM Exporter page on 2026-12-23 (only names shown on that page are used here).") }),
    docTask("gp10", {
      level: "Intermediate", title: "Keep ordinary pods off GPU nodes", tags: ["taints", "gpu"],
      sources: [S.resources],
      needs: "a cluster with GPU nodes", docs: "Kubernetes taints, tolerations and resource-management pages",
      task: "Taint the GPU nodes so that only pods that tolerate the taint (and ask for a GPU) land there.",
      code: `kubectl taint nodes gpu-node-1 nvidia.com/gpu=present:NoSchedule
# in the GPU workload's pod spec:
#   tolerations:
#   - key: nvidia.com/gpu
#     operator: Exists
#     effect: NoSchedule
#   resources:
#     limits: {nvidia.com/gpu: 1}`,
      expected: "Pods without the toleration are no longer scheduled on the GPU node, so a log shipper or a web app can't fill an expensive machine. Many managed GPU node pools add a similar taint automatically. The toleration only allows the pod there; it's the GPU request (or node affinity) that sends it there.",
    }),
    qa("gp11", { level: "Advanced", title: "Kueue's objects, gang admission and preemption", tags: ["kueue", "training", "scheduling"], sources: [S.kueueConcepts, S.kueueJobs],
      answer: "**ResourceFlavor**: a kind of capacity (for example \"A100 nodes\" via node labels; or an empty default). **ClusterQueue**: cluster-scoped pool with quotas per flavor and resource (`nominalQuota`), which namespaces may use it, and fair-sharing/borrowing rules (cohorts). **LocalQueue**: a namespace's entry point, pointing at a ClusterQueue. **Workload**: Kueue's record of one job's request: the unit of admission. A Job opts in with the label `kueue.x-k8s.io/queue-name: <local-queue>`; you don't create it suspended, Kueue's webhook does that and unsuspends it on admission. The API is `kueue.x-k8s.io/v1beta2` in v0.21.\n\nDistributed training needs **all** its workers at once: 7 of 8 GPUs is useless and blocks others while it waits. Kueue admits a workload only when its whole request fits (all-or-nothing admission), which avoids half-started jobs. **Preemption**: a higher-priority workload, or a team reclaiming the quota it lent, can evict running jobs. So training jobs must **checkpoint** regularly to shared storage and resume from the last checkpoint; otherwise every preemption throws away hours of GPU time. Interview line: \"Quotas per team, borrowing in a cohort, priorities for production retraining, and checkpoints every N minutes so preemption is cheap.\"",
      v: checked("Read against the Kueue concepts, ClusterQueue, LocalQueue and \"run a Job\" pages (v0.21.2) on 2026-12-23.") }),
    docTask("gp12", {
      level: "Advanced", title: "A DRA driver you can run without GPUs", tags: ["dra", "kind"],
      sources: [S.draExample],
      needs: "Go 1.26, a local image build and a DRA-enabled kind cluster", docs: "kubernetes-sigs/dra-example-driver README",
      task: "Build and install the example DRA driver, which publishes mock GPUs, then rerun gp04's pod.",
      code: `git clone https://github.com/kubernetes-sigs/dra-example-driver.git && cd dra-example-driver
./demo/build-driver.sh
./demo/clusters/kind/create-cluster.sh
go tool -modfile hack/tools/go.mod helm upgrade -i --create-namespace \\
  --namespace dra-example-driver dra-example-driver deployments/helm/dra-example-driver
kubectl get resourceslices -o wide     # mock devices gpu-0 ... gpu-7 from driver gpu.example.com`,
      expected: "ResourceSlices from `gpu.example.com` appear, the claim from gp03 gets an allocation, and the pod runs. The README is clear that no real GPU reaches the container: the driver sets environment variables describing the mock device. It is a teaching and testing driver, not something to run in production.",
    }),
  ],
};
