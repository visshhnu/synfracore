// Kubernetes & OpenShift workbook (Phase 10, 2026-12-22): sources,
// verification helpers and stored outputs.
//
// Honesty rule (owner, 2026-12-22): runs come first. Every kubectl/helm
// task script in runs/kind/ and every snapshot script in runs/build/ is run by
// scripts/prep/k8s-openshift-runs.mjs, which stores a RUN RECORD
// { sha, command, output, exit, engine, date } in runs/*-records.json. The
// "Run by the SynfraCore team on … (date)" label below is generated ONLY from
// such a record: the code shown is the record's command and the output is the
// record's output. A task without a record (or with a failed run) is shown as
// reviewed, not executed. Definitions, glossary items and concepts are never
// marked as run. check:prep enforces all of this (RUN_RECORDS).
//
// OpenShift: no OpenShift cluster was available. OpenShift items were read
// against Red Hat's OpenShift Container Platform 4.22 documentation in its
// source repository (github.com/openshift/openshift-docs, branch
// enterprise-4.22; docs.redhat.com builds from it and refused automated
// fetches on the check date). Every cited module was also fetched from the
// enterprise-5.0 branch on 2026-12-22: 27 of the 28 doc module pages are
// byte-identical; must-gather differs only in the output folder name (5.0 adds
// a cluster id and timestamp after "must-gather.local"), and the items say
// "a folder starting with must-gather.local". The two release-note pages
// differ, as expected; their facts are cited per version
// (deprecated DeploymentConfig: in both the 4.22 and 5.0 tables). oc commands are
// "reviewed, not executed".
import type { CodeBlock, GlossaryItem, Level, NoteItem, QaItem, Source, TaskItem, Verification } from "../types";
import buildRecords from "./runs/build-records.json";
import kindRecords from "./runs/kind-records.json";

export const CHECKED = "2026-12-22";
export const V = { lastChecked: CHECKED };
/** The OpenShift docs version the OpenShift items were read against. */
export const OCP = "OCP 4.22";
/** The wording the owner asked for (2026-12-22): both versions' doc sources. */
export const OCP_SRC = "OCP 4.22 / OpenShift 5.0 source";

export type RunRecord = { sha: string; command: string; output: string; exit: number; engine: string; date: string };
const BUILD = buildRecords as Record<string, RunRecord>;
const KIND = kindRecords as Record<string, RunRecord>;
/** A usable record: present and exited 0. */
const ok = (r: RunRecord | undefined): r is RunRecord => Boolean(r && r.exit === 0 && r.output.trim());

const s = (label: string, url: string): Source => ({ label, url });
const k = (path: string) => `https://kubernetes.io/docs/${path}`;
/** Red Hat docs source, OCP 4.22 branch (what docs.redhat.com is built from). */
const rh = (label: string, path: string): Source => s(`Red Hat OpenShift docs (${OCP}): ${label}`, `https://github.com/openshift/openshift-docs/blob/enterprise-4.22/${path}`);

export const S = {
  releases: s("Kubernetes: releases", "https://kubernetes.io/releases/"),
  skew: s("Kubernetes: version skew policy", "https://kubernetes.io/releases/version-skew-policy/"),
  deprecations: s("Kubernetes: deprecated API migration guide", k("reference/using-api/deprecation-guide/")),
  pods: s("Kubernetes: Pods", k("concepts/workloads/pods/")),
  podLife: s("Kubernetes: Pod lifecycle", k("concepts/workloads/pods/pod-lifecycle/")),
  deploy: s("Kubernetes: Deployments", k("concepts/workloads/controllers/deployment/")),
  sts: s("Kubernetes: StatefulSets", k("concepts/workloads/controllers/statefulset/")),
  ds: s("Kubernetes: DaemonSet", k("concepts/workloads/controllers/daemonset/")),
  job: s("Kubernetes: Jobs", k("concepts/workloads/controllers/job/")),
  cron: s("Kubernetes: CronJob", k("concepts/workloads/controllers/cron-jobs/")),
  sidecar: s("Kubernetes: sidecar containers", k("concepts/workloads/pods/sidecar-containers/")),
  init: s("Kubernetes: init containers", k("concepts/workloads/pods/init-containers/")),
  gc: s("Kubernetes: garbage collection", k("concepts/architecture/garbage-collection/")),
  labels: s("Kubernetes: labels and selectors", k("concepts/overview/working-with-objects/labels/")),
  cm: s("Kubernetes: ConfigMaps", k("concepts/configuration/configmap/")),
  secret: s("Kubernetes: Secrets", k("concepts/configuration/secret/")),
  controller: s("Kubernetes: controllers", k("concepts/architecture/controller/")),
  explain: s("kubectl: explain", k("reference/kubectl/generated/kubectl_explain/")),
  res: s("Kubernetes: resource management for Pods and containers", k("concepts/configuration/manage-resources-containers/")),
  qos: s("Kubernetes: Pod Quality of Service classes", k("concepts/workloads/pods/pod-qos/")),
  resize: s("Kubernetes: resize CPU and memory resources assigned to containers", k("tasks/configure-pod-container/resize-container-resources/")),
  taints: s("Kubernetes: taints and tolerations", k("concepts/scheduling-eviction/taint-and-toleration/")),
  affinity: s("Kubernetes: assigning Pods to nodes", k("concepts/scheduling-eviction/assign-pod-node/")),
  spread: s("Kubernetes: Pod topology spread constraints", k("concepts/scheduling-eviction/topology-spread-constraints/")),
  priority: s("Kubernetes: Pod priority and preemption", k("concepts/scheduling-eviction/pod-priority-preemption/")),
  quota: s("Kubernetes: resource quotas", k("concepts/policy/resource-quotas/")),
  limitrange: s("Kubernetes: limit ranges", k("concepts/policy/limit-range/")),
  hpa: s("Kubernetes: Horizontal Pod Autoscaling", k("tasks/run-application/horizontal-pod-autoscale/")),
  eviction: s("Kubernetes: node-pressure eviction", k("concepts/scheduling-eviction/node-pressure-eviction/")),
  svc: s("Kubernetes: Service", k("concepts/services-networking/service/")),
  eps: s("Kubernetes: EndpointSlices", k("concepts/services-networking/endpoint-slices/")),
  dns: s("Kubernetes: DNS for Services and Pods", k("concepts/services-networking/dns-pod-service/")),
  netpol: s("Kubernetes: network policies", k("concepts/services-networking/network-policies/")),
  vips: s("Kubernetes: virtual IPs and service proxies", k("reference/networking/virtual-ips/")),
  netmodel: s("Kubernetes: cluster networking", k("concepts/cluster-administration/networking/")),
  gateway: s("Kubernetes: Gateway API", k("concepts/services-networking/gateway/")),
  ingress: s("Kubernetes: Ingress", k("concepts/services-networking/ingress/")),
  gwapi: s("Gateway API: HTTPRoute", "https://gateway-api.sigs.k8s.io/api-types/httproute/"),
  gwSplit: s("Gateway API: traffic splitting", "https://gateway-api.sigs.k8s.io/guides/traffic-splitting/"),
  gwRelease: s("Gateway API: releases", "https://github.com/kubernetes-sigs/gateway-api/releases"),
  envoyGw: s("Envoy Gateway: quickstart", "https://gateway.envoyproxy.io/docs/tasks/quickstart/"),
  ingressNginx: s("Kubernetes blog (2025-11-11): ingress-nginx retired in March 2026", "https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/"),
  portForward: s("kubectl: port-forward", k("reference/kubectl/generated/kubectl_port-forward/")),
  pv: s("Kubernetes: persistent volumes", k("concepts/storage/persistent-volumes/")),
  sc: s("Kubernetes: storage classes", k("concepts/storage/storage-classes/")),
  volumes: s("Kubernetes: volumes", k("concepts/storage/volumes/")),
  volTypes: s("Kubernetes: volume types (removed in-tree drivers)", k("reference/storage/volume-types/")),
  snapshots: s("Kubernetes: volume snapshots", k("concepts/storage/volume-snapshots/")),
  localPath: s("kind: local-path provisioner (default StorageClass)", "https://kind.sigs.k8s.io/docs/user/quick-start/"),
  rbac: s("Kubernetes: RBAC authorization", k("reference/access-authn-authz/rbac/")),
  sa: s("Kubernetes: service accounts", k("concepts/security/service-accounts/")),
  psa: s("Kubernetes: Pod Security Admission", k("concepts/security/pod-security-admission/")),
  pss: s("Kubernetes: Pod Security Standards", k("concepts/security/pod-security-standards/")),
  psp: s("Kubernetes: PodSecurityPolicy (removed in v1.25)", k("concepts/security/pod-security-policy/")),
  secCtx: s("Kubernetes: configure a security context", k("tasks/configure-pod-container/security-context/")),
  vap: s("Kubernetes: ValidatingAdmissionPolicy", k("reference/access-authn-authz/validating-admission-policy/")),
  encrypt: s("Kubernetes: encrypting confidential data at rest", k("tasks/administer-cluster/encrypt-data/")),
  images: s("Kubernetes: images", k("concepts/containers/images/")),
  eso: s("External Secrets Operator: ExternalSecret (v1)", "https://external-secrets.io/latest/api/externalsecret/"),
  debugPod: s("Kubernetes: debug running Pods", k("tasks/debug/debug-application/debug-running-pod/")),
  debugApp: s("Kubernetes: debug Pods", k("tasks/debug/debug-application/debug-pods/")),
  debugSvc: s("Kubernetes: debug Services", k("tasks/debug/debug-application/debug-service/")),
  debugCluster: s("Kubernetes: troubleshooting clusters", k("tasks/debug/debug-cluster/")),
  events: s("kubectl: events", k("reference/kubectl/generated/kubectl_events/")),
  finalizers: s("Kubernetes: finalizers", k("concepts/overview/working-with-objects/finalizers/")),
  rollout: s("kubectl: rollout", k("reference/kubectl/generated/kubectl_rollout/")),
  health: s("Kubernetes: API health endpoints", k("reference/using-api/health-checks/")),
  drain: s("Kubernetes: safely drain a node", k("tasks/administer-cluster/safely-drain-node/")),
  pdb: s("Kubernetes: disruptions and PodDisruptionBudgets", k("concepts/workloads/pods/disruptions/")),
  etcd: s("Kubernetes: operating etcd clusters", k("tasks/administer-cluster/configure-upgrade-etcd/")),
  certs: s("Kubernetes: certificate management with kubeadm", k("tasks/administer-cluster/kubeadm/kubeadm-certs/")),
  kubeadmUpgrade: s("Kubernetes: upgrading kubeadm clusters", k("tasks/administer-cluster/kubeadm/kubeadm-upgrade/")),
  kubeconfig: s("Kubernetes: organizing cluster access using kubeconfig files", k("concepts/configuration/organize-cluster-access-kubeconfig/")),
  metrics: s("Kubernetes: metrics for Kubernetes system components", k("concepts/cluster-administration/system-metrics/")),
  kind: s("kind: quick start", "https://kind.sigs.k8s.io/docs/user/quick-start/"),
  kindRelease: s("kind: v0.33.0 release (node images)", "https://github.com/kubernetes-sigs/kind/releases/tag/v0.33.0"),
  helmIntro: s("Helm: using Helm", "https://helm.sh/docs/intro/using_helm/"),
  helmInstall: s("Helm: helm install", "https://helm.sh/docs/helm/helm_install/"),
  helmOverview: s("Helm: Helm 4 overview (renamed flags)", "https://helm.sh/docs/overview/"),
  helmUpgrade: s("Helm: helm upgrade", "https://helm.sh/docs/helm/helm_upgrade/"),
  helmRollback: s("Helm: helm rollback", "https://helm.sh/docs/helm/helm_rollback/"),
  helmValues: s("Helm: values files", "https://helm.sh/docs/chart_template_guide/values_files/"),
  helmHooks: s("Helm: chart hooks", "https://helm.sh/docs/topics/charts_hooks/"),
  helmOci: s("Helm: use OCI-based registries", "https://helm.sh/docs/topics/registries/"),
  argoApp: s("Argo CD: declarative setup (Application)", "https://argo-cd.readthedocs.io/en/stable/operator-manual/declarative-setup/"),
  argoSync: s("Argo CD: automated sync policy", "https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/"),
  argoWaves: s("Argo CD: sync phases and waves", "https://argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/"),
  argoAppSet: s("Argo CD: ApplicationSet", "https://argo-cd.readthedocs.io/en/stable/operator-manual/applicationset/"),
  argoHealth: s("Argo CD: resource health", "https://argo-cd.readthedocs.io/en/stable/operator-manual/health/"),
  gitopsOperator: s("Red Hat OpenShift GitOps operator: releases", "https://github.com/redhat-developer/gitops-operator/releases"),
  // OpenShift (OCP 4.22 docs source)
  ocpRelease: rh("about this release (Kubernetes 1.35, CRI-O)", "modules/rn-ocp-about-this-release.adoc"),
  ocpDeprecated: rh("deprecated and removed features", "modules/rn-ocp-release-notes-deprecated-removed-tables.adoc"),
  ocpLifecycle: s("Red Hat: OpenShift Container Platform life cycle policy", "https://access.redhat.com/support/policy/updates/openshift"),
  ocp411: s("Red Hat OpenShift docs: OCP 4.11 release notes (restricted-v2 default SCC)", "https://github.com/openshift/openshift-docs/blob/enterprise-4.11/release_notes/ocp-4-11-release-notes.adoc"),
  ocp414: s("Red Hat OpenShift docs: OCP 4.14 release notes (DeploymentConfig deprecated)", "https://github.com/openshift/openshift-docs/blob/enterprise-4.14/release_notes/ocp-4-14-release-notes.adoc"),
  ocp417: s("Red Hat OpenShift docs: OCP 4.17 release notes (OpenShift SDN removed)", "https://github.com/openshift/openshift-docs/blob/enterprise-4.17/release_notes/ocp-4-17-release-notes.adoc"),
  ocp419: s("Red Hat OpenShift docs: OCP 4.19 release notes (Gateway API GA)", "https://github.com/openshift/openshift-docs/blob/enterprise-4.19/release_notes/ocp-4-19-release-notes.adoc"),
  ocp50: s("Red Hat OpenShift docs: OpenShift 5.0 about this release (Kubernetes 1.36)", "https://github.com/openshift/openshift-docs/blob/enterprise-5.0/modules/rn-ocp-about-this-release.adoc"),
  routePassthrough: rh("creating a passthrough route", "modules/nw-ingress-creating-a-passthrough-route.adoc"),
  routeReencrypt: rh("creating a re-encrypt route with a custom certificate", "modules/nw-ingress-creating-a-reencrypt-route-with-a-custom-certificate.adoc"),
  sccExample: rh("example security context constraints (who-can use scc)", "modules/security-context-constraints-example.adoc"),
  sccPsa: rh("security context constraints and pod security admission", "modules/security-context-constraints-psa-coexistence.adoc"),
  sccRbac: rh("role-based access to security context constraints", "modules/security-context-constraints-rbac.adoc"),
  seccompDefault: rh("configuring the default seccomp profile (openshift.io/scc annotation)", "modules/configuring-default-seccomp-profile.adoc"),
  scc: rh("about security context constraints", "modules/security-context-constraints-about.adoc"),
  arbitraryUid: rh("guidelines for images (support arbitrary user ids)", "modules/images-create-guide-openshift.adoc"),
  routeEdge: rh("creating an edge route with a custom certificate", "modules/nw-ingress-creating-an-edge-route-with-a-custom-certificate.adoc"),
  routeIngress: rh("create a route through an Ingress object", "modules/nw-ingress-creating-a-route-via-an-ingress.adoc"),
  gatewayOcp: rh("Gateway API implementation specifics", "modules/gateway-api-implementation-specifics.adoc"),
  projectTemplate: rh("modifying the template for new projects", "modules/modifying-template-for-new-projects.adoc"),
  buildPipeline: rh("Pipeline build strategy (deprecated)", "modules/builds-strategy-pipeline-build.adoc"),
  buildDocker: rh("Docker build strategy", "modules/builds-strategy-docker-build.adoc"),
  buildS2i: rh("Source-to-image build strategy", "modules/builds-strategy-s2i-build.adoc"),
  imageTriggers: rh("triggering updates on image stream changes", "modules/images-triggering-updates-imagestream-changes-kubernetes-about.adoc"),
  etcdBackup: rh("backing up etcd data", "modules/backup-etcd.adoc"),
  mustGather: rh("about the must-gather tool", "modules/about-must-gather.adoc"),
  uwm: rh("enabling monitoring for user-defined projects", "modules/monitoring-enabling-monitoring-for-user-defined-projects.adoc"),
  kubeadmin: rh("removing the kubeadmin user", "modules/authentication-remove-kubeadmin.adoc"),
  registryRoute: rh("exposing the registry manually", "modules/registry-exposing-default-registry-manually.adoc"),
  channelsSwitch: rh("switching update channels (oc adm upgrade channel)", "modules/understanding-update-channels-switching.adoc"),
  htpasswdFile: rh("creating an htpasswd file", "modules/identity-provider-creating-htpasswd-file-linux.adoc"),
  htpasswdSecret: rh("creating the htpasswd secret", "modules/identity-provider-htpasswd-secret.adoc"),
  htpasswdCr: rh("sample htpasswd identity provider CR", "modules/identity-provider-htpasswd-cr.adoc"),
  clusterAdmin: rh("creating a cluster admin", "modules/rbac-creating-cluster-admin.adoc"),
  channels: rh("understanding update channels", "modules/understanding-update-channels.adoc"),
  cpOnly: rh("Control Plane Only update", "updating/updating_a_cluster/control-plane-only-update.adoc"),
};

/** Read against the cited source on CHECKED. */
export const checked = (method: string): Verification => ({ status: "source-checked", method, checkedOn: CHECKED });
/** Read against the OCP 4.22 docs source. */
export const ocpChecked = (what: string): Verification => checked(`Reviewed against Red Hat docs (${OCP_SRC}, ${CHECKED}), not executed: ${what}`);
/** Plain teaching content with no changing facts. */
export const plain: Verification = { status: "author-reviewed", method: "Teaching content with no changing facts.", checkedOn: CHECKED };
/** A fact not yet checked against a current source. */
export const unchecked = (what: string): Verification => ({ status: "needs-verification", method: what, checkedOn: CHECKED });
/** oc code for OpenShift: reviewed against the Red Hat docs, not executed. */
export const ocpReviewed = (what: string): Verification => ({ status: "code-reviewed", engine: "an OpenShift 4.22 or 5.0 cluster", method: `Reviewed against Red Hat docs (${OCP_SRC}, ${CHECKED}), not executed: ${what}`, checkedOn: CHECKED });
/** Code for another engine (Argo CD), reviewed, not run. */
export const reviewed = (engine: string, method: string): Verification => ({ status: "code-reviewed", engine, method, checkedOn: CHECKED });

export const sh = (code: string, label = "Solution (bash)"): CodeBlock => ({ label, lang: "bash", code });

type Base = { level: Level; title: string; tags: string[]; sources?: Source[]; why?: string; mistake?: [string, string]; volatile?: boolean };
const base = (id: string, b: Base) => ({
  id, level: b.level, title: b.title, tags: b.tags, sources: b.sources ?? [],
  ...(b.why ? { whyItMatters: b.why } : {}),
  ...(b.mistake ? { mistake: { mistake: b.mistake[0], fix: b.mistake[1] } } : {}),
  ...(b.volatile ? { volatile: V } : {}),
});

export const qa = (id: string, b: Base & { answer: string; v?: Verification }): QaItem => ({ ...base(id, b), type: "qa", answer: b.answer, verification: b.v ?? plain });
export const note = (id: string, b: Base & { body: NoteItem["body"]; v?: Verification }): NoteItem => ({ ...base(id, b), type: "note", body: b.body, verification: b.v ?? plain });
export const glossary = (id: string, b: Base & { terms: GlossaryItem["terms"]; v?: Verification }): GlossaryItem => ({ ...base(id, b), type: "glossary", terms: b.terms, verification: b.v ?? plain });

type TaskArgs = Base & { task: string; tryIn?: string; codeLabel?: string; after?: TaskItem["after"]; reviewedAgainst: string };
/** Fallback when no usable run record exists: shown as reviewed, not executed. */
const notRun = (id: string, b: TaskArgs, code: string): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [sh(code, b.codeLabel)], after: b.after,
  expected: "No stored run for this task yet.",
  verification: { status: "code-reviewed", engine: "a Kubernetes cluster", method: `Reviewed against ${b.reviewedAgainst}, not executed.`, checkedOn: CHECKED },
});
/** A bash/awk task on the downloadable snapshot: its record is re-made on every build. */
export const buildTask = (id: string, b: TaskArgs): TaskItem => {
  const r = BUILD[id];
  if (!ok(r)) return notRun(id, b, (r as RunRecord | undefined)?.command ?? "");
  return {
    ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? "Git Bash, WSL or any Linux/macOS shell, in the folder with the downloaded snapshot files. No cluster needed.",
    solution: [sh(r.command, b.codeLabel)], after: b.after,
    output: { label: "Output (re-run on every build)", text: r.output },
    verification: { status: "run-verified", method: "This exact script runs on every build of this site against the downloadable snapshot, and its output must match the one shown.", checkedOn: CHECKED },
  };
};
/** A kubectl/helm task: code, output, engine and date all come from its kind run record. */
export const onceTask = (id: string, b: TaskArgs): TaskItem => {
  const r = KIND[id];
  if (!ok(r)) return notRun(id, b, (r as RunRecord | undefined)?.command ?? "");
  return {
    ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? "Your own kind cluster (setup in the one-hour plan).",
    solution: [sh(r.command, b.codeLabel)], after: b.after,
    output: { label: "Output of a real run", text: r.output },
    verification: { status: "run-verified", method: `Run by the SynfraCore team on ${r.engine} (${r.date}): this exact script. Run once, not on every build.`, checkedOn: r.date },
  };
};
/** The setup script's record, for the one-hour plan. */
export const setupRun = (): RunRecord | undefined => (ok(KIND.setup) ? KIND.setup : undefined);
/** oc commands reviewed against the Red Hat docs, not run (no OpenShift cluster here). */
export const ocpTask = (id: string, b: Base & { task: string; code: string; expected: string; what: string; after?: TaskItem["after"] }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: "An OpenShift cluster you are allowed to practise on (OpenShift Local works for most of this).",
  solution: [sh(b.code, "Solution (oc)")], expected: b.expected, after: b.after, verification: ocpReviewed(b.what),
});
/** Code for another engine (Argo CD), reviewed, not run. */
export const reviewedTask = (id: string, b: Base & { task: string; tryIn?: string; solution: CodeBlock[]; expected: string; after?: TaskItem["after"]; v: Verification }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: b.solution, expected: b.expected, after: b.after, verification: b.v,
});
