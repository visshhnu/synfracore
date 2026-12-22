// Kubernetes & OpenShift workbook: "OpenShift operations". Reviewed against
// the Red Hat OpenShift docs source (OCP 4.22 / OpenShift 5.0), not executed.
import type { PrepSection } from "../types";
import { S, ocpChecked, ocpTask, qa, unchecked } from "./sources";

export const openshiftOps: PrepSection = {
  slug: "openshift-ops",
  title: "OpenShift operations",
  intro: "Day-2 work on an OpenShift cluster: updates, etcd backup, support data, monitoring and access. Every command here was **reviewed against the Red Hat docs, not executed**. Try them only on a cluster you are allowed to practise on.",
  countLabel: "6 tasks, 4 questions",
  items: [
    qa("p01", {
      level: "Intermediate", title: "Update channels: stable, fast, candidate, eus", tags: ["updates", "channels"],
      sources: [S.channels, S.channelsSwitch, S.ocpLifecycle], volatile: true,
      answer: "A channel decides which update targets the cluster is offered. **candidate** gets releases first (for testing), **fast** once they are supported, **stable** after more time in the field, and **eus** exists for even-numbered minor versions (Extended Update Support, mainly for Control Plane Only updates). Channel names carry the version, such as `stable-4.22`. Newly installed clusters use a stable channel. Change it with `oc adm upgrade channel <channel>`, and run `oc adm upgrade` to see what is offered.",
      v: ocpChecked("the 'understanding update channels' and 'switching update channels' modules."),
    }),
    qa("p02", {
      level: "Advanced", title: "Control Plane Only update (formerly EUS-to-EUS)", tags: ["updates", "eus"],
      sources: [S.cpOnly], volatile: true,
      answer: "To go from one EUS release to the next (for example 4.y to 4.y+2) with fewer worker reboots: **pause** the worker machine config pools, update the control plane **4.y → 4.y+1 → 4.y+2**, then **unpause** so the workers update once. The control plane still passes through the middle version. Only the workers skip their reboot. The docs now call this a **Control Plane Only update**.",
      v: ocpChecked("the 'Control Plane Only update' assembly."),
    }),
    ocpTask("p03", {
      level: "Advanced", title: "Back up etcd on OpenShift", tags: ["etcd", "backup"],
      sources: [S.etcdBackup],
      task: "Take an etcd backup on one control-plane node with the script OpenShift provides.",
      code: `oc debug --as-root node/<control-plane-node>
chroot /host
/usr/local/bin/cluster-backup.sh /home/core/assets/backup`,
      expected: "Two files in `/home/core/assets/backup`: `snapshot_<timestamp>.db` (etcd) and `static_kuberesources_<timestamp>.tar.gz` (static pod resources). Copy both off the node; a backup on the node it protects is not a backup.",
      what: "the 'backing up etcd data' module.",
    }),
    ocpTask("p04", {
      level: "Intermediate", title: "Collect data for Red Hat support with must-gather", tags: ["must-gather", "support"],
      sources: [S.mustGather],
      task: "Collect the default cluster data for a support case, then the audit logs as a separate run.",
      code: `oc adm must-gather
oc adm must-gather -- /usr/bin/gather_audit_logs`,
      expected: "Each run starts a temporary pod in a new project and writes a folder starting with `must-gather.local` in the current directory (in 5.0 the name adds a cluster id and a timestamp). Compress it and attach it to the case.",
      what: "the 'about the must-gather tool' module (4.22 and 5.0 differ only in the folder name).",
    }),
    ocpTask("p05", {
      level: "Intermediate", title: "Turn on monitoring for your own projects", tags: ["monitoring", "prometheus"],
      sources: [S.uwm],
      task: "Let application teams scrape their own metrics with the platform's monitoring stack.",
      code: `oc -n openshift-monitoring edit configmap cluster-monitoring-config
# data:
#   config.yaml: |
#     enableUserWorkload: true
oc -n openshift-user-workload-monitoring get pods`,
      expected: "The `prometheus-operator`, `prometheus-user-workload` and `thanos-ruler-user-workload` pods start in `openshift-user-workload-monitoring`. Teams then add ServiceMonitor or PodMonitor objects in their own projects.",
      what: "the 'enabling monitoring for user-defined projects' module.",
    }),
    ocpTask("p06", {
      level: "Intermediate", title: "Remove the kubeadmin user after setup", tags: ["authentication", "kubeadmin"],
      sources: [S.kubeadmin],
      task: "After an identity provider is configured, remove the temporary `kubeadmin` login safely.",
      code: `# first: log in as a user from your identity provider who has cluster-admin
oc delete secrets kubeadmin -n kube-system`,
      expected: "`kubeadmin` can no longer log in. Do this **only after** another user has `cluster-admin`, or no one can administer the cluster through login.",
      what: "the 'removing the kubeadmin user' module.",
    }),
    ocpTask("p07", {
      level: "Intermediate", title: "Expose the internal image registry", tags: ["registry", "route"],
      sources: [S.registryRoute],
      task: "Let developers push images to the internal registry from outside the cluster.",
      code: `oc patch configs.imageregistry.operator.openshift.io/cluster --patch '{"spec":{"defaultRoute":true}}' --type=merge
oc get route default-route -n openshift-image-registry --template='{{ .spec.host }}'`,
      expected: "A Route named `default-route` in `openshift-image-registry` with the registry's public hostname.",
      what: "the 'exposing the registry manually' module.",
    }),
    ocpTask("p08", {
      level: "Advanced", title: "Add an htpasswd identity provider for a lab cluster", tags: ["authentication", "oauth"],
      sources: [S.htpasswdFile, S.htpasswdSecret, S.htpasswdCr, S.clusterAdmin],
      task: "Give a practice cluster two local users without an external directory.",
      code: `htpasswd -c -B -b users.htpasswd dev1 '<password>'
htpasswd -B -b users.htpasswd admin1 '<password>'
oc create secret generic htpass-secret --from-file=htpasswd=users.htpasswd -n openshift-config
oc apply -f - <<'YAML'
apiVersion: config.openshift.io/v1
kind: OAuth
metadata:
  name: cluster
spec:
  identityProviders:
  - name: lab_htpasswd
    mappingMethod: claim
    type: HTPasswd
    htpasswd:
      fileData:
        name: htpass-secret
YAML
oc adm policy add-cluster-role-to-user cluster-admin admin1`,
      expected: "Both users appear on the login page under `lab_htpasswd` once the authentication pods have restarted (a minute or two). `oc apply` replaces the cluster's identity provider list, so include any provider you already have.",
      what: "the htpasswd file, secret and identity provider CR modules and the cluster-admin module.",
    }),
    qa("p09", {
      level: "Advanced", title: "Why did a MachineConfig change reboot my nodes?", tags: ["machineconfig", "mco"],
      sources: [S.ocpRelease],
      answer: "On OpenShift you do not change node files by hand: the **Machine Config Operator** applies `MachineConfig` objects to each **machine config pool** (`master`, `worker`). Applying a change usually means drain → write → reboot, one node at a time (`maxUnavailable` on the pool). Some changes are applied without a reboot. Watch progress with `oc get mcp`. Pausing a pool stops the rollout (used during updates).",
      v: unchecked("Which MachineConfig changes avoid a drain or reboot depends on the release; not checked against the 4.22 or 5.0 docs (needs verification)."),
    }),
    qa("p10", {
      level: "Intermediate", title: "OpenShift GitOps and OpenShift Pipelines", tags: ["gitops", "pipelines", "operators"],
      sources: [S.gitopsOperator, S.buildPipeline], volatile: true,
      answer: "**OpenShift GitOps** is Red Hat's Operator for **Argo CD** (newest GitHub release on 2026-12-22: v1.20.0). **OpenShift Pipelines** is its Operator for **Tekton**. Both install from OperatorHub. In Tekton, use the `tekton.dev/v1` API; `v1beta1` is deprecated and ClusterTask is gone from current Tekton releases. The old Jenkins **Pipeline** build strategy is deprecated. The [Helm & GitOps](/prep/k8s-openshift/helm-gitops) section covers Argo CD itself.",
      v: unchecked("The Argo CD version inside OpenShift GitOps v1.20.0 was not checked (needs verification)."),
    }),
  ],
};
