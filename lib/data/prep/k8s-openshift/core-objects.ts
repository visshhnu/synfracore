// Kubernetes & OpenShift workbook: "Core objects". Task code and outputs come
// from the run records (runs/kind/<id>.sh, runs/kind-records.json).
import type { PrepSection } from "../types";
import { S, checked, glossary, onceTask, qa } from "./sources";

export const coreObjects: PrepSection = {
  slug: "core-objects",
  title: "Core objects",
  intro: "Pods, the controllers that own them, and the objects that feed them settings. Each task works in its own namespace and deletes it at the end. Names, IPs and ages will differ on your cluster. The basics (Deployment self-healing, Services, probes, ConfigMaps and Secrets) are in the [DevOps workbook's Kubernetes section](/prep/devops/kubernetes); this section goes one level deeper. Step-by-step beginner labs: [Kubernetes labs](/academies/devops/kubernetes/labs).",
  countLabel: "9 tasks, 6 questions",
  items: [
    onceTask("c01", {
      level: "Basic", title: "Follow the owner chain from Pod to Deployment", tags: ["deployment", "replicaset", "ownerreferences"],
      sources: [S.deploy, S.gc], reviewedAgainst: "the Kubernetes Deployments page",
      why: "Interviewers ask \"who restarts a deleted pod?\". The answer is in `ownerReferences`: the ReplicaSet owns the pod, the Deployment owns the ReplicaSet.",
      mistake: ["Saying the Deployment creates pods directly.", "The Deployment manages ReplicaSets (one per pod-template version); the ReplicaSet creates the pods."],
      task: "Create a Deployment, then print the owner of one pod and the owner of that owner.",
    }),
    onceTask("c02", {
      level: "Intermediate", title: "Roll out a bad image, then roll back", tags: ["rollout", "rollback"],
      sources: [S.deploy, S.rollout], reviewedAgainst: "the Kubernetes Deployments page",
      why: "A rolling update keeps old pods until new ones are ready, so a bad image stalls instead of taking the app down. `rollout undo` goes back one revision.",
      mistake: ["Deleting the Deployment and re-applying old YAML during an incident.", "`kubectl rollout undo deployment/<name>` is one command and keeps the history."],
      task: "Update a Deployment to an image tag that does not exist. Show that the old pods keep serving, then roll back.",
    }),
    onceTask("c03", {
      level: "Intermediate", title: "StatefulSet: stable names and one DNS name per pod", tags: ["statefulset", "headless-service", "dns"],
      sources: [S.sts, S.dns], reviewedAgainst: "the Kubernetes StatefulSets page",
      why: "A database member needs to know \"I am member 1\". A StatefulSet gives each pod a fixed name and, through a headless Service, its own DNS name.",
      mistake: ["Using a Deployment for a clustered database.", "Deployment pods get random names and share one claim; a StatefulSet gives each replica its own name and its own claim."],
      task: "Run a 3-replica StatefulSet behind a headless Service. Show the pod names, then resolve one pod's own DNS name.",
    }),
    onceTask("c04", {
      level: "Intermediate", title: "A Job that runs 3 times, and a CronJob run by hand", tags: ["job", "cronjob"],
      sources: [S.job, S.cron], reviewedAgainst: "the Kubernetes Jobs and CronJob pages",
      why: "Batch work comes up often: completions, parallelism, backoffLimit, and how to test a CronJob without waiting for its schedule.",
      mistake: ["Changing a CronJob's schedule to every minute to test it.", "Run it now: `kubectl create job <name> --from=cronjob/<cronjob>`."],
      task: "Run a Job that must complete 3 times, 2 at a time. Then create a CronJob and trigger one run by hand.",
    }),
    onceTask("c05", {
      level: "Intermediate", title: "A ConfigMap volume updates; an environment variable does not", tags: ["configmap", "volumes"],
      sources: [S.cm], reviewedAgainst: "the Kubernetes ConfigMaps page",
      why: "\"I changed the ConfigMap and nothing happened\" is a classic. Mounted files are refreshed by the kubelet after a short delay; env values are read once, at container start.",
      mistake: ["Expecting a running pod to see a new env value.", "Restart it (`kubectl rollout restart deployment/<name>`), or mount the ConfigMap as files (not with `subPath`, which never updates)."],
      task: "Give a pod the same ConfigMap key as a file and as an env variable. Change the ConfigMap and compare both.",
    }),
    onceTask("c06", {
      level: "Basic", title: "Select pods with set-based labels", tags: ["labels", "selectors"],
      sources: [S.labels], reviewedAgainst: "the Kubernetes labels and selectors page",
      why: "Services, Deployments, NetworkPolicies and `kubectl` all find pods by label. Set-based selectors (`in`, `notin`, `!=`) answer \"show me everything except…\".",
      mistake: ["Putting a value that changes (a version) in a Service selector.", "Select on a stable label like `app`; keep other labels for reporting."],
      task: "Label four pods with tiers and environments. List the web and api pods outside production.",
    }),
    onceTask("c07", {
      level: "Advanced", title: "A native sidecar starts first and stops last", tags: ["sidecar", "init-containers"],
      sources: [S.sidecar, S.init], reviewedAgainst: "the Kubernetes sidecar containers page", volatile: true,
      why: "Native sidecars are stable since Kubernetes v1.33: an init container with `restartPolicy: Always` keeps running beside the app instead of blocking it.",
      mistake: ["Adding a log shipper as a second normal container in a Job.", "The Job never finishes, because the second container never exits. A native sidecar is stopped when the main container is done."],
      task: "Run a Job whose pod has a native sidecar. Show that the Job completes even though the sidecar loops forever.",
    }),
    onceTask("c08", {
      level: "Advanced", title: "Delete a Deployment but keep its pods (orphan)", tags: ["garbage-collection", "ownerreferences"],
      sources: [S.gc], reviewedAgainst: "the Kubernetes garbage collection page",
      why: "Cascading deletion is how Kubernetes cleans up children. `--cascade=orphan` is the escape hatch when you must replace a controller without restarting its pods.",
      mistake: ["Thinking `kubectl delete deployment` removes only the Deployment object.", "By default it deletes the ReplicaSets and pods too."],
      task: "Delete a Deployment with `--cascade=orphan` and show that its ReplicaSet and pods are still there.",
    }),
    onceTask("c09", {
      level: "Basic", title: "Ask the cluster which API version to use", tags: ["kubectl", "api-versions"],
      sources: [S.explain, S.deprecations], reviewedAgainst: "the Kubernetes deprecated API migration guide",
      why: "Old blog posts use API versions that were removed long ago. The cluster itself tells you what it serves.",
      mistake: ["Copying an `extensions/v1beta1` Deployment from an old example.", "It stopped being served in v1.16 (Deployment) and v1.22 (Ingress). Ask the cluster with `kubectl api-resources` or `kubectl explain <kind>`."],
      task: "Ask the cluster which group/version serves Deployment, CronJob, HorizontalPodAutoscaler and Ingress.",
    }),
    qa("c10", {
      level: "Basic", title: "What does a controller actually do?", tags: ["controller", "reconcile"],
      sources: [S.controller],
      answer: "A controller is a loop. It reads the **desired state** (the object's `spec`), looks at the **current state**, makes a change to bring them closer, and repeats. The ReplicaSet controller counts pods with matching labels and creates or deletes pods until the count matches `replicas`. Nothing is \"run once\": delete a pod by hand and the next pass sees one missing and creates it again.",
      v: checked("Read against the Kubernetes controllers page on 2026-12-22."),
    }),
    qa("c11", {
      level: "Intermediate", title: "Pod phase versus container state: where does CrashLoopBackOff live?", tags: ["pod-lifecycle"],
      sources: [S.podLife],
      why: "Calling CrashLoopBackOff \"the pod phase\" is a small mistake interviewers notice.",
      answer: "A pod has one **phase**: Pending, Running, Succeeded, Failed or Unknown. Each container has a **state**: Waiting, Running or Terminated, with a **reason**. `CrashLoopBackOff`, `ImagePullBackOff` and `CreateContainerConfigError` are reasons of a Waiting container; `OOMKilled` and `Error` are reasons of a Terminated one. `kubectl get pods` shows the most telling reason in its STATUS column, which is why it looks like a phase.",
      v: checked("Read against the Kubernetes Pod lifecycle page on 2026-12-22."),
    }),
    qa("c12", {
      level: "Intermediate", title: "Recreate versus RollingUpdate, and the defaults", tags: ["deployment", "strategy"],
      sources: [S.deploy],
      answer: "**RollingUpdate** (the default) replaces pods gradually. `maxSurge` is how many extra pods may exist during the update; `maxUnavailable` is how many may be missing. Both default to **25%**. **Recreate** stops every old pod first, then starts the new ones: a short outage, but never two versions at once. Use Recreate only when two versions must not run together.",
      mistake: ["Saying the defaults are maxSurge 1 and maxUnavailable 1.", "They are 25% and 25% (surge rounds up, unavailable rounds down)."],
      v: checked("Read against the Kubernetes Deployments page on 2026-12-22."),
    }),
    qa("c13", {
      level: "Intermediate", title: "DaemonSet versus Deployment", tags: ["daemonset"],
      sources: [S.ds],
      answer: "A **Deployment** runs N copies wherever the scheduler finds room. A **DaemonSet** runs one copy on every node that matches, and adds one when a node joins. Use it for per-node agents: log shippers, metrics exporters, the network plugin, kube-proxy. To run on a tainted node (a control-plane node, for example) the DaemonSet's pods need a matching toleration.",
      v: checked("Read against the Kubernetes DaemonSet page on 2026-12-22."),
    }),
    qa("c14", {
      level: "Advanced", title: "Why is a Secret not secret by default?", tags: ["secret", "security"],
      sources: [S.secret, S.encrypt],
      answer: "A Secret's values are **base64-encoded**, which only changes how they look. By default the API server stores them in etcd without encryption (the `identity` provider). Protection comes from what you add: RBAC that limits who can read Secrets (and who can create pods, since a pod can mount any Secret in its namespace), **encryption at rest** with an `EncryptionConfiguration` (a KMS v2 provider is stable since v1.29), and keeping the real value in a vault synced in by a tool such as External Secrets.",
      v: checked("Read against the Kubernetes Secrets and encryption-at-rest pages on 2026-12-22."),
    }),
    glossary("c15", {
      level: "Basic", title: "Core object words", tags: ["glossary"],
      sources: [S.pods, S.deploy, S.sts],
      terms: [
        { term: "Pod", meaning: "One or more containers that share a network address and volumes, scheduled together on one node." },
        { term: "ReplicaSet", meaning: "Keeps N pods with matching labels alive. You rarely create one directly." },
        { term: "Deployment", meaning: "Manages ReplicaSets to roll out a new pod template gradually, and to roll back." },
        { term: "StatefulSet", meaning: "Like a Deployment, but each pod keeps a fixed name, order and its own volume claim." },
        { term: "DaemonSet", meaning: "One pod per matching node." },
        { term: "Job / CronJob", meaning: "Run pods to completion; a CronJob creates Jobs on a schedule." },
        { term: "ownerReferences", meaning: "The link from a child object to its owner. Deleting the owner deletes the children (cascading deletion)." },
        { term: "Namespace", meaning: "A name scope for objects, and the unit that RBAC, quotas and policies usually apply to." },
      ],
    }),
  ],
};
