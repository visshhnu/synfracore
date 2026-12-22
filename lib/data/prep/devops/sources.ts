// DevOps workbook (Phase 9, 2026-12-20): sources, verification helpers and
// stored outputs.
//
// Outputs are never typed by hand. Two files hold them, both written by
// scripts/prep/devops-runs.mjs from each task's own solution code:
//   build-results.json  bash and git tasks: re-run on EVERY predeploy and
//                       compared byte for byte (npm run test:prep-devops)
//   once-results.json   Linux, Docker, Kubernetes, Terraform and PromQL tasks:
//                       run once on the engine named in the entry
// Each entry keeps the SHA-256 of the code that ran, so editing a solution
// without re-running it fails the check.
import type { CodeBlock, GlossaryItem, Level, NoteItem, QaItem, Source, TaskItem, Verification } from "../types";
import buildResults from "./build-results.json";
import onceResults from "./once-results.json";

export const CHECKED = "2026-12-20";
export const V = { lastChecked: CHECKED };

type Run = { sha: string; engine: string; text: string };
const BUILD = buildResults as Record<string, Run>;
const ONCE = onceResults as Record<string, Run>;

const s = (label: string, url: string): Source => ({ label, url });
export const S = {
  k8sPod: s("Kubernetes: Pod lifecycle", "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/"),
  k8sProbes: s("Kubernetes: liveness, readiness and startup probes", "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"),
  k8sDeploy: s("Kubernetes: Deployments", "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"),
  k8sSecret: s("Kubernetes: Secrets", "https://kubernetes.io/docs/concepts/configuration/secret/"),
  k8sRes: s("Kubernetes: resource management for Pods", "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/"),
  k8sHpa: s("Kubernetes: Horizontal Pod Autoscaling", "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/"),
  k8sIngress: s("Kubernetes: Ingress", "https://kubernetes.io/docs/concepts/services-networking/ingress/"),
  k8sImages: s("Kubernetes: Images", "https://kubernetes.io/docs/concepts/containers/images/"),
  k8sQos: s("Kubernetes: Pod Quality of Service classes", "https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/"),
  k8sSvc: s("Kubernetes: Service", "https://kubernetes.io/docs/concepts/services-networking/service/"),
  k8sCron: s("Kubernetes: CronJob", "https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/"),
  k8sReleases: s("Kubernetes: releases", "https://kubernetes.io/releases/"),
  dockerfile: s("Docker: Dockerfile reference", "https://docs.docker.com/reference/dockerfile/"),
  dockerRun: s("Docker: docker container run", "https://docs.docker.com/reference/cli/docker/container/run/"),
  dockerBridge: s("Docker: bridge network driver", "https://docs.docker.com/engine/network/drivers/bridge/"),
  dockerVolumes: s("Docker: volumes", "https://docs.docker.com/engine/storage/volumes/"),
  dockerMulti: s("Docker: multi-stage builds", "https://docs.docker.com/build/building/multi-stage/"),
  dockerSecrets: s("Docker: build secrets", "https://docs.docker.com/build/building/secrets/"),
  dockerPrune: s("Docker: docker system prune", "https://docs.docker.com/reference/cli/docker/system/prune/"),
  dockerCompose: s("Docker: Compose file version and name", "https://docs.docker.com/reference/compose-file/version-and-name/"),
  dockerBuildkit: s("Docker: BuildKit", "https://docs.docker.com/build/buildkit/"),
  tfPlan: s("Terraform: plan command", "https://developer.hashicorp.com/terraform/cli/commands/plan"),
  tfLock: s("Terraform: state locking", "https://developer.hashicorp.com/terraform/language/state/locking"),
  tfUnlock: s("Terraform: force-unlock command", "https://developer.hashicorp.com/terraform/cli/commands/force-unlock"),
  tfWorkspaces: s("Terraform: workspaces", "https://developer.hashicorp.com/terraform/language/state/workspaces"),
  tfLifecycle: s("Terraform: lifecycle meta-argument", "https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle"),
  tfImport: s("Terraform: import block", "https://developer.hashicorp.com/terraform/language/block/import"),
  tfMoved: s("Terraform: refactoring and moved blocks", "https://developer.hashicorp.com/terraform/language/modules/develop/refactoring"),
  tfRemoved: s("Terraform: removed block", "https://developer.hashicorp.com/terraform/language/block/removed"),
  tfFmt: s("Terraform: fmt command", "https://developer.hashicorp.com/terraform/cli/commands/fmt"),
  tfValidate: s("Terraform: validate command", "https://developer.hashicorp.com/terraform/cli/commands/validate"),
  tfRefresh: s("Terraform: refresh command", "https://developer.hashicorp.com/terraform/cli/commands/refresh"),
  tfLicence: s("HashiCorp: Business Source License announcement", "https://www.hashicorp.com/blog/hashicorp-adopts-business-source-license"),
  jSyntax: s("Jenkins: Pipeline syntax", "https://www.jenkins.io/doc/book/pipeline/syntax/"),
  jFile: s("Jenkins: using a Jenkinsfile", "https://www.jenkins.io/doc/book/pipeline/jenkinsfile/"),
  jDocker: s("Jenkins: using Docker with Pipeline", "https://www.jenkins.io/doc/book/pipeline/docker/"),
  jController: s("Jenkins: controller isolation", "https://www.jenkins.io/doc/book/security/controller-isolation/"),
  jJava: s("Jenkins: Java support policy", "https://www.jenkins.io/doc/book/platform-information/support-policy-java/"),
  ghSyntax: s("GitHub Docs: workflow syntax", "https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions"),
  ghEnv: s("GitHub Docs: deployments and environments", "https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments"),
  ghSecurity: s("GitHub Docs: security hardening for Actions", "https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions"),
  ghArtifacts: s("GitHub Docs: workflow artifacts", "https://docs.github.com/en/actions/using-workflows/storing-workflow-data-as-artifacts"),
  ghCache: s("GitHub Docs: dependency caching", "https://docs.github.com/en/actions/using-workflows/caching-dependencies-to-speed-up-workflows"),
  ghPush: s("GitHub Docs: push protection", "https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection"),
  ghRules: s("GitHub Docs: rulesets", "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets"),
  acdWaves: s("Argo CD: sync phases and waves", "https://argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/"),
  acdAuto: s("Argo CD: automated sync policy", "https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/"),
  acdHealth: s("Argo CD: resource health", "https://argo-cd.readthedocs.io/en/stable/operator-manual/health/"),
  acdFaq: s("Argo CD: FAQ", "https://argo-cd.readthedocs.io/en/stable/faq/"),
  acdSetup: s("Argo CD: declarative setup", "https://argo-cd.readthedocs.io/en/stable/operator-manual/declarative-setup/"),
  acdSecrets: s("Argo CD: secret management", "https://argo-cd.readthedocs.io/en/stable/operator-manual/secret-management/"),
  roCanary: s("Argo Rollouts: canary", "https://argo-rollouts.readthedocs.io/en/stable/features/canary/"),
  roBlueGreen: s("Argo Rollouts: blue-green", "https://argo-rollouts.readthedocs.io/en/stable/features/bluegreen/"),
  promFn: s("Prometheus: query functions", "https://prometheus.io/docs/prometheus/latest/querying/functions/"),
  promHist: s("Prometheus: histograms and summaries", "https://prometheus.io/docs/practices/histograms/"),
  promAlert: s("Prometheus: alerting rules", "https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/"),
  promRules: s("Prometheus: recording rule naming", "https://prometheus.io/docs/practices/rules/"),
  promAm: s("Prometheus: Alertmanager configuration", "https://prometheus.io/docs/alerting/latest/configuration/"),
  promTypes: s("Prometheus: metric types", "https://prometheus.io/docs/concepts/metric_types/"),
  promJobs: s("Prometheus: jobs and instances", "https://prometheus.io/docs/concepts/jobs_instances/"),
  promPush: s("Prometheus: when to use the Pushgateway", "https://prometheus.io/docs/practices/pushing/"),
  sreAlerts: s("Google SRE Workbook: alerting on SLOs", "https://sre.google/workbook/alerting-on-slos/"),
  sreToil: s("Google SRE Book: eliminating toil", "https://sre.google/sre-book/eliminating-toil/"),
  dora: s("DORA: software delivery performance metrics", "https://dora.dev/guides/dora-metrics-four-keys/"),
  dockerDepends: s("Docker: Compose workload specification", "https://docs.docker.com/reference/compose-file/workload-spec/"),
  jLibrary: s("Jenkins: shared libraries", "https://www.jenkins.io/doc/book/pipeline/shared-libraries/"),
  kustomize: s("Kubernetes: Kustomize", "https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/"),
  sreGolden: s("Google SRE Book: monitoring distributed systems", "https://sre.google/sre-book/monitoring-distributed-systems/"),
  systemctl: s("systemd: systemctl", "https://www.freedesktop.org/software/systemd/man/latest/systemctl.html"),
  journalctl: s("systemd: journalctl", "https://www.freedesktop.org/software/systemd/man/latest/journalctl.html"),
  sdService: s("systemd: service units", "https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html"),
  ss: s("Linux man-pages: ss(8)", "https://man7.org/linux/man-pages/man8/ss.8.html"),
  lsof: s("Linux man-pages: lsof(8)", "https://man7.org/linux/man-pages/man8/lsof.8.html"),
  unlink: s("Linux man-pages: unlink(2)", "https://man7.org/linux/man-pages/man2/unlink.2.html"),
  crontab: s("Linux man-pages: crontab(5)", "https://man7.org/linux/man-pages/man5/crontab.5.html"),
  chmod: s("Linux man-pages: chmod(1)", "https://man7.org/linux/man-pages/man1/chmod.1.html"),
  dig: s("BIND 9: manual pages (dig)", "https://bind9.readthedocs.io/en/latest/manpages.html"),
  bash: s("GNU Bash manual", "https://www.gnu.org/software/bash/manual/bash.html"),
  gitRevert: s("Git: git-revert", "https://git-scm.com/docs/git-revert"),
  gitReset: s("Git: git-reset", "https://git-scm.com/docs/git-reset"),
  gitRebase: s("Pro Git: rebasing", "https://git-scm.com/book/en/v2/Git-Branching-Rebasing"),
  gitBisect: s("Git: git-bisect", "https://git-scm.com/docs/git-bisect"),
  gitTag: s("Git: git-tag", "https://git-scm.com/docs/git-tag"),
  gitDescribe: s("Git: git-describe", "https://git-scm.com/docs/git-describe"),
  gitMerge: s("Git: git-merge", "https://git-scm.com/docs/git-merge"),
  wsl: s("Microsoft Learn: install WSL", "https://learn.microsoft.com/en-us/windows/wsl/install"),
  kind: s("kind: quick start", "https://kind.sigs.k8s.io/docs/user/quick-start/"),
};

/** Read against the cited source on CHECKED. */
export const checked = (method: string): Verification => ({ status: "source-checked", method, checkedOn: CHECKED });
/** Plain teaching content with no changing facts. */
export const plain: Verification = { status: "author-reviewed", method: "Teaching content with no changing facts.", checkedOn: CHECKED };
/** A fact not yet checked against a current source. */
export const unchecked = (what: string): Verification => ({ status: "needs-verification", method: what, checkedOn: CHECKED });
/** Code that cannot run here; `engine` is what it needs. */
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

type TaskArgs = Base & { task: string; tryIn?: string; code: string; codeLabel?: string; after?: TaskItem["after"] };
/** A task whose solution is re-run on every build. */
export const buildTask = (id: string, b: TaskArgs): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [sh(b.code, b.codeLabel)], after: b.after,
  output: { label: "Output (re-run on every build)", text: BUILD[id]?.text ?? "" },
  verification: { status: "run-verified", method: "This exact script runs on every build of this site, and its output must match the one shown.", checkedOn: CHECKED },
});
/** A task whose solution was run once on a real engine. */
export const onceTask = (id: string, b: TaskArgs): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [sh(b.code, b.codeLabel)], after: b.after,
  output: { label: "Output of a real run", text: ONCE[id]?.text ?? "" },
  verification: { status: "run-verified", method: `Run by the SynfraCore team on ${ONCE[id]?.engine ?? "?"} (${CHECKED}): this exact script. Run once, not on every build.`, checkedOn: CHECKED },
});
/** A task reviewed against the docs, not run. */
export const reviewedTask = (id: string, b: Base & { task: string; tryIn?: string; solution: CodeBlock[]; expected: string; after?: TaskItem["after"]; v: Verification }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: b.solution, expected: b.expected, after: b.after, verification: b.v,
});
