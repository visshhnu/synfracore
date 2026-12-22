// Kubernetes & OpenShift prep workbook: the 40-question mock test (Phase 10,
// 2026-12-22). Original questions written with Claude for this workbook from
// its own sections; not real exam questions, not from any vendor/course
// material or exam dump. Domains: Core objects 5, Scheduling 5, Networking 5,
// Storage 3, Security 5, Troubleshooting 6, Cluster operations 3, OpenShift 6,
// Helm & GitOps 2.
// Behaviour questions match the workbook's run records
// (lib/data/prep/k8s-openshift/runs); changing facts were read in the
// official docs below on 2026-12-22 (OpenShift: OCP 4.22 / OpenShift 5.0 docs
// source). RAW keeps the correct option first for review;
// balanceAnswerPositions spreads the positions (≤40% each).
// Premium option B (owner, 2026-12-18): label only, no gating.
import type { PracticeQuestion, PracticeSet } from "../types";
import { balanceAnswerPositions } from "../balanceAnswerPositions";

const q = (n: number, domain: string, question: string, options: string[], explanation: string): PracticeQuestion => ({
  id: `prep-k8s-openshift-mock-${String(n).padStart(2, "0")}`, domain, question, options, correct: 0, explanation,
});

const RAW: PracticeQuestion[] = [
  q(1, "Core objects", "Which object directly creates the pods of a Deployment?", ["A ReplicaSet owned by the Deployment", "The Deployment itself", "The scheduler", "The kubelet on each node"], "The Deployment manages ReplicaSets, one per pod template version. The ReplicaSet creates the pods, as ownerReferences show."),
  q(2, "Core objects", "You change a ConfigMap. A running pod reads one key as an env variable and one as a mounted file. What changes?", ["Only the mounted file, after a short delay", "Both, at once", "Only the env variable", "Neither, until the node restarts"], "Env values are read once at container start. Mounted ConfigMap files are refreshed by the kubelet, except with subPath."),
  q(3, "Core objects", "A Job's pod has a log shipper as a second normal container that never exits. What happens?", ["The Job never completes", "The Job completes when the main container exits", "Kubernetes kills the shipper after a minute", "The Job is rejected at creation"], "A Job waits for all normal containers. A native sidecar, an init container with restartPolicy Always, is stopped automatically instead."),
  q(4, "Core objects", "What does kubectl delete deployment web --cascade=orphan do?", ["Deletes the Deployment but keeps its ReplicaSet and pods", "Deletes only the pods", "Deletes everything in the namespace", "Marks the Deployment read-only"], "Orphan removes the owner without deleting its children. The default cascade deletes them too."),
  q(5, "Core objects", "What are the default maxSurge and maxUnavailable of a Deployment's rolling update?", ["25% and 25%", "1 and 0", "50% and 0", "100% and 100%"], "Both default to 25%. Surge rounds up and unavailable rounds down."),
  q(6, "Scheduling", "A pod requests 64 CPUs on a cluster of small nodes. What is its status?", ["Pending, with a FailedScheduling event", "Running, but throttled", "CrashLoopBackOff", "OOMKilled"], "The scheduler places pods by requests. If no node can satisfy them, the pod waits, and the event says why."),
  q(7, "Scheduling", "A pod sets memory and CPU limits but no requests, for its only container. What is its QoS class?", ["Guaranteed", "BestEffort", "Burstable", "None"], "When only limits are set, Kubernetes copies them into the requests. Equal requests and limits for every resource mean Guaranteed."),
  q(8, "Scheduling", "A pod tolerates the taint on node B, but has no nodeSelector or affinity. Where can it run?", ["On node B or on any other node that fits", "Only on node B", "Nowhere until the taint is removed", "Only on the control plane"], "A toleration only allows the tainted node. To pull the pod there, add a nodeSelector or node affinity."),
  q(9, "Scheduling", "Three replicas have required pod anti-affinity on hostname. Only two worker nodes can take them. What happens?", ["Two run and one stays Pending", "All three run on two nodes", "The Deployment is rejected", "The rule is ignored after a minute"], "Required rules are hard. Use a preferred rule or a topology spread constraint if extra replicas should still run."),
  q(10, "Scheduling", "An HPA targets 60% CPU. Four pods run at 90%. How many replicas does it want?", ["6", "5", "8", "4"], "ceil(4 × 90 ÷ 60) = 6. The ratio is outside the 10% tolerance, so it scales."),
  q(11, "Networking", "From namespace team-a, which name reaches Service billing in namespace finance?", ["billing.finance", "billing", "finance.billing", "billing.team-a"], "The resolver's search list starts with the pod's own namespace, so a short name stays inside team-a."),
  q(12, "Networking", "Which API is where new Kubernetes traffic-routing features are added?", ["Gateway API", "Ingress", "Endpoints", "kube-proxy annotations"], "Ingress is frozen, and its extras live in controller annotations. Gateway API puts weights, header matches and the role split in the spec."),
  q(13, "Networking", "An HTTPRoute sends traffic to Service shop-v1 with weight 90 and shop-v2 with weight 10. Over 200 requests, what do you expect?", ["About 180 and 20, not exactly", "Exactly 180 and 20", "The first 180 to v1, then 20 to v2", "All to v1 until v1 fails"], "The split is decided per request, so real counts land close to the weights."),
  q(14, "Networking", "You add a NetworkPolicy that selects all pods with only policyTypes Ingress and no rules. What is the effect?", ["All incoming traffic to those pods is denied", "All traffic is allowed", "Only DNS is allowed", "Outgoing traffic is denied"], "Selected pods accept only what some policy allows. With no rules, nothing incoming is allowed."),
  q(15, "Networking", "Which command shows the pod addresses behind Service web without a deprecation warning?", ["kubectl get endpointslices -l kubernetes.io/service-name=web", "kubectl get endpoints web", "kubectl get svc web -o wide", "kubectl describe node"], "The Endpoints API is deprecated since v1.33. EndpointSlices are the current API."),
  q(16, "Storage", "A new PVC on a class with volumeBindingMode WaitForFirstConsumer stays Pending. No pod uses it yet. What is this?", ["Normal: it binds when a pod using it is scheduled", "A broken provisioner", "A full disk", "A missing StorageClass"], "Waiting for the first pod lets the volume be created in the zone where that pod lands."),
  q(17, "Storage", "A StatefulSet with a volumeClaimTemplate is scaled from 2 replicas to 1. What happens to the claims?", ["Both claims remain", "The second claim is deleted", "Both claims are deleted", "The claims merge into one"], "The default retention policy keeps claims on scale-down. Data is there again when you scale back up."),
  q(18, "Storage", "Which access mode lets exactly one pod in the cluster mount a volume read-write?", ["ReadWriteOncePod", "ReadWriteOnce", "ReadWriteMany", "ReadOnlyMany"], "ReadWriteOnce limits mounting to one node, not one pod. ReadWriteOncePod is stable since v1.29 for CSI volumes."),
  q(19, "Security", "What replaced PodSecurityPolicy after its removal in v1.25?", ["Pod Security Admission", "NetworkPolicy", "ResourceQuota", "RBAC aggregation"], "Pod Security Admission applies the privileged, baseline or restricted level per namespace by label."),
  q(20, "Security", "A new ServiceAccount is created on a current cluster. How many long-lived token Secrets does it get?", ["None", "One", "One per pod", "One per node"], "Since v1.24, pods get short-lived projected tokens instead."),
  q(21, "Security", "Which pod setting is NOT required by the restricted Pod Security level?", ["readOnlyRootFilesystem: true", "runAsNonRoot: true", "capabilities drop ALL", "allowPrivilegeEscalation: false"], "A read-only root filesystem is good practice, but the restricted level does not require it. The other three, plus a seccomp profile, are required."),
  q(22, "Security", "Why is permission to create pods in a namespace close to reading every Secret there?", ["A pod can mount any Secret in its namespace", "Pods run as cluster-admin", "Secrets are stored in pods", "kubectl shows Secrets to pod creators"], "Review pod creation rights together with Secret read rights."),
  q(23, "Security", "What is a main advantage of ValidatingAdmissionPolicy over a validating webhook?", ["No separate service has to stay available", "It can call outside APIs", "It can change objects", "It works without the API server"], "The CEL rules run inside the API server. A webhook with failurePolicy Fail blocks writes when it is down."),
  q(24, "Troubleshooting", "A container restarts every few minutes. Which command shows the log of the run that crashed?", ["kubectl logs <pod> --previous", "kubectl logs <pod> --since=1s", "kubectl get events --watch", "kubectl top pod"], "The current container may have just started and logged nothing yet."),
  q(25, "Troubleshooting", "A pod shows CreateContainerConfigError. What is the most likely cause?", ["A referenced ConfigMap or Secret key is missing", "The image tag does not exist", "The node is out of memory", "The readiness probe fails"], "The kubelet cannot build the container's settings. The pod's waiting message names the missing key."),
  q(26, "Troubleshooting", "A pod is Running with 0 restarts but gets no traffic. What do you check first?", ["Its readiness probe and READY column", "The image size", "The node's kernel version", "The Deployment's revision history"], "An unready pod's endpoint is not ready, so the Service skips it."),
  q(27, "Troubleshooting", "kubectl exec fails because the image has no shell. What do you use instead?", ["kubectl debug with an ephemeral container and --target", "kubectl cp a shell into it", "kubectl port-forward", "kubectl rollout restart"], "The ephemeral container brings its own tools and, with --target, sees the app's processes."),
  q(28, "Troubleshooting", "In kubectl get pods output, why can awk's sixth column be wrong for some rows?", ["RESTARTS can read like 4 (2m4s ago), which is three words", "awk cannot read tabs", "The NAME column has spaces", "kubectl sorts columns randomly"], "Count fixed columns from the right with NF, or use -o jsonpath or custom-columns."),
  q(29, "Troubleshooting", "A node turns NotReady. What is the most common cause to check first?", ["The kubelet has stopped reporting", "The pods have too many labels", "The Service has no selector", "etcd has too many namespaces"], "Check the kubelet service and its logs on the node, then the runtime, disk, memory and certificates."),
  q(30, "Cluster operations", "kubectl drain never finishes on a node. The app has 2 replicas and a PDB with minAvailable 2. Why?", ["The PDB allows zero disruptions, so no eviction succeeds", "Drain only works on control-plane nodes", "The node has no DaemonSets", "The pods are BestEffort"], "Allow at least one disruption, for example with maxUnavailable 1."),
  q(31, "Cluster operations", "What is the supported order for a Kubernetes minor-version upgrade?", ["Control plane first, then nodes, one minor version at a time", "Nodes first, then the control plane", "All parts at once", "Skip to the newest minor version directly"], "A kubelet may be up to three minor versions older than the API server, never newer."),
  q(32, "Cluster operations", "Which tool should you use to check an etcd snapshot file's status on current etcd?", ["etcdutl snapshot status", "etcdctl snapshot status", "kubectl get etcd", "kubeadm certs check-expiration"], "etcdctl snapshot status is deprecated. etcdutl works on files, without a running server."),
  q(33, "OpenShift", "On OpenShift, an image writes to /app/data and fails with permission denied. What is the recommended fix?", ["Make /app/data owned by group 0 with group rights equal to the owner's", "Grant the privileged SCC to all users", "Run the container as UID 0", "Disable SCCs for the project"], "OpenShift runs containers as a random UID in group 0. chgrp -R 0 and chmod -R g=u let that UID write."),
  q(34, "OpenShift", "What does OpenShift do with an ordinary Kubernetes Ingress object?", ["It creates a matching Route automatically", "It rejects it", "It ignores it", "It converts it to a DeploymentConfig"], "The Ingress Controller serves Routes, so Ingress objects work through generated Routes."),
  q(35, "OpenShift", "Which route type lets the pod terminate TLS, with the router unable to read the traffic?", ["Passthrough", "Edge", "Re-encrypt", "Insecure"], "Edge and re-encrypt end TLS at the router. Passthrough forwards the encrypted stream untouched."),
  q(36, "OpenShift", "What should replace a DeploymentConfig in new work?", ["A Deployment, with the image trigger annotation if needed", "A ReplicationController", "A BuildConfig", "An ImageStream"], "DeploymentConfig is deprecated since OCP 4.14. Image-change rollouts use the image.openshift.io/triggers annotation."),
  q(37, "OpenShift", "Before deleting the kubeadmin secret, what must already exist?", ["Another user with cluster-admin rights", "A second cluster", "An etcd snapshot", "A must-gather archive"], "Without another cluster-admin, nobody can administer the cluster through login."),
  q(38, "OpenShift", "Which network plugin do OpenShift clusters use since OpenShift SDN was removed in 4.17?", ["OVN-Kubernetes", "Flannel", "kindnet", "Weave Net"], "OpenShift SDN was deprecated in 4.15 and 4.16 and removed in 4.17."),
  q(39, "Helm & GitOps", "helm template uses values.yaml, -f prod.yaml, -f override.yaml and --set replicaCount=5. Which replicaCount wins?", ["5, from --set", "The value in values.yaml", "The value in prod.yaml", "The value in override.yaml"], "Files merge left to right and --set is applied last, key by key."),
  q(40, "Helm & GitOps", "An HPA scales a Deployment that Argo CD manages, and the app keeps showing OutOfSync. What is the usual fix?", ["Remove replicas from Git or ignore that field", "Turn off the HPA", "Delete the Application", "Sync more often"], "Two owners of one field cause endless drift. Let the HPA own replicas."),
];

export const prepK8sOpenshiftMock: PracticeSet = {
  slug: "prep-k8s-openshift-mock",
  title: "Kubernetes & OpenShift Interview Mock Test (Prep Workbook)",
  academy: "devops",
  technology: "kubernetes",
  level: "Advanced",
  premiumLabel: true,
  lastVerified: "2026-12-22",
  sources: [
    { label: "Kubernetes: Deployments", url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" },
    { label: "Kubernetes: resource management for Pods and containers", url: "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" },
    { label: "Kubernetes: Gateway API", url: "https://kubernetes.io/docs/concepts/services-networking/gateway/" },
    { label: "Kubernetes: Pod Security Standards", url: "https://kubernetes.io/docs/concepts/security/pod-security-standards/" },
    { label: "Kubernetes: version skew policy", url: "https://kubernetes.io/releases/version-skew-policy/" },
    { label: "Red Hat OpenShift docs (OCP 4.22): about security context constraints", url: "https://github.com/openshift/openshift-docs/blob/enterprise-4.22/modules/security-context-constraints-about.adoc" },
    { label: "Red Hat OpenShift docs (OCP 4.17): release notes (OpenShift SDN removed)", url: "https://github.com/openshift/openshift-docs/blob/enterprise-4.17/release_notes/ocp-4-17-release-notes.adoc" },
    { label: "Helm: values files", url: "https://helm.sh/docs/chart_template_guide/values_files/" },
  ],
  questions: balanceAnswerPositions(RAW, "prep-k8s-openshift-mock"),
};
