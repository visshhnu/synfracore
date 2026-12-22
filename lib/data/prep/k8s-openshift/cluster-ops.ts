// Kubernetes & OpenShift workbook: "Cluster operations". Task code and outputs
// come from the run records (runs/kind/<id>.sh, runs/kind-records.json).
import type { PrepSection } from "../types";
import { S, checked, onceTask, qa } from "./sources";

export const clusterOps: PrepSection = {
  slug: "cluster-ops",
  title: "Cluster operations",
  intro: "Draining nodes, backing up etcd, certificates and upgrades. kind builds its nodes with kubeadm, so the kubeadm and etcd tasks match a self-managed cluster. Managed clusters (EKS, AKS, GKE) and OpenShift do these jobs for you or in their own way; OpenShift's are in [OpenShift operations](/prep/k8s-openshift/openshift-ops).",
  countLabel: "4 tasks, 4 questions",
  items: [
    onceTask("o01", {
      level: "Intermediate", title: "Drain a node when a PodDisruptionBudget says no", tags: ["drain", "pdb"],
      sources: [S.drain, S.pdb], reviewedAgainst: "the Kubernetes safely drain a node page",
      why: "`kubectl drain` evicts pods through the eviction API, which respects PodDisruptionBudgets. A PDB that allows zero disruptions blocks every drain and so every node upgrade.",
      mistake: ["`minAvailable` equal to the replica count.", "Nothing can ever be evicted. Allow at least one disruption (for example `maxUnavailable: 1`)."],
      task: "Protect a 2-replica app with `minAvailable: 2`, try to drain its node, then lower it to 1 and drain again.",
    }),
    onceTask("o02", {
      level: "Advanced", title: "Take an etcd snapshot and check it", tags: ["etcd", "backup"],
      sources: [S.etcd], reviewedAgainst: "the Kubernetes operating etcd clusters page", volatile: true,
      why: "etcd holds every object in the cluster. A snapshot is the backup for a self-managed control plane. Checking it uses `etcdutl`; `etcdctl snapshot status` is deprecated.",
      task: "Inside the etcd pod on the control-plane node, save a snapshot and print its status table. The etcd image has no shell, so delete the practice file through a node debug pod.",
    }),
    onceTask("o03", {
      level: "Advanced", title: "When do the control-plane certificates expire?", tags: ["certificates", "kubeadm"],
      sources: [S.certs], reviewedAgainst: "the Kubernetes kubeadm certificate management page",
      why: "kubeadm's leaf certificates last one year and its CAs ten. They renew automatically on every control-plane upgrade, so a cluster upgraded at least once a year never expires. A forgotten one does, all at once.",
      task: "Run `kubeadm certs check-expiration` on the control-plane node through a node debug pod.",
    }),
    onceTask("o04", {
      level: "Advanced", title: "Find clients that still call deprecated APIs before an upgrade", tags: ["deprecated-apis", "upgrade", "metrics"],
      sources: [S.deprecations, S.metrics], reviewedAgainst: "the Kubernetes deprecated API migration guide",
      why: "The API server counts requests to deprecated versions in `apiserver_requested_deprecated_apis`. Before an upgrade that removes them, this shows what still needs changing.",
      task: "Make a call to a deprecated API, then read the metric from the API server.",
    }),
    qa("o05", {
      level: "Intermediate", title: "Upgrade order and version skew", tags: ["upgrade", "version-skew"],
      sources: [S.skew, S.kubeadmUpgrade, S.releases], volatile: true,
      answer: "Upgrade **one minor version at a time** (1.36 → 1.37 → 1.38), **control plane first**, then the nodes one by one (cordon, drain, upgrade the kubelet, uncordon). The skew policy allows a kubelet up to **three** minor versions older than the API server (never newer), and `kubectl` within one minor version of it. On 2026-12-22 the newest release is 1.38, and 1.36–1.38 are supported, with 1.35 supported until 2027-02-28.",
      v: checked("Read against the Kubernetes releases and version skew policy pages on 2026-12-22."),
    }),
    qa("o06", {
      level: "Advanced", title: "Restoring etcd: what actually happens?", tags: ["etcd", "restore"],
      sources: [S.etcd],
      answer: "A restore builds a **new** etcd data directory from the snapshot (`etcdutl snapshot restore <file> --data-dir <new-dir>`), then etcd is started on that directory. On a kubeadm cluster: stop the API server and etcd static pods (move their manifests out of `/etc/kubernetes/manifests`), restore, point etcd at the new directory, and move the manifests back. Every object goes back to the snapshot time, so anything created since then is gone, while real resources such as cloud disks remain. Practise it on kind, never for the first time in production.",
      v: checked("Read against the Kubernetes operating etcd clusters page on 2026-12-22."),
    }),
    qa("o07", {
      level: "Basic", title: "Several clusters, one kubectl: contexts", tags: ["kubeconfig", "contexts"],
      sources: [S.kubeconfig],
      answer: "A kubeconfig holds **clusters**, **users** and **contexts** (a cluster + user + default namespace). `kubectl config get-contexts` lists them, `kubectl config use-context <name>` switches, and `KUBECONFIG=a:b` merges files. The safest habit: put the context in your shell prompt, and run destructive commands with `--context` written out, never on \"whatever is current\".",
      v: checked("Read against the Kubernetes kubeconfig page on 2026-12-22."),
    }),
    qa("o08", {
      level: "Scenario", title: "Plan a node pool replacement with no downtime", tags: ["drain", "pdb", "capacity"],
      sources: [S.drain, S.pdb],
      answer: "1. Check **spare capacity**: the remaining nodes must fit the drained pods' **requests**.\n2. Check **PDBs** allow at least one disruption, and every app has 2+ replicas with anti-affinity or topology spread.\n3. Add the new nodes first, then **cordon** all old ones so nothing new lands there.\n4. **Drain** old nodes one at a time; watch that pods become Ready elsewhere before the next.\n5. Watch for pods without a controller (drain refuses them without `--force`, and they are lost) and for `emptyDir` data (`--delete-emptydir-data` deletes it).\n6. Remove the old nodes when they are empty.",
      v: checked("Read against the Kubernetes safely drain a node and disruptions pages on 2026-12-22."),
    }),
  ],
};
