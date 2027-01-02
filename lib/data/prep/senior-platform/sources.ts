// Senior DevOps & Platform Engineer workbook (PREP19, 2027-01-02): sources,
// verification helpers and stored outputs.
//
// Honesty rule (owner, Phase 10, carried forward): every "Run by the
// SynfraCore team on <engine> (<date>)" label, the code and the output on the
// page come from a stored RUN RECORD (runs/*-records.json, written by
// scripts/prep/senior-platform-runs.mjs). Two kinds:
// - py: solution + pytest tests (coding tasks, the Python "read this code"
//   tasks, where the buggy version is a strict xfail, and the Mock B task).
//   Re-run when PREP_SP_PYTHON has the recorded pytest; otherwise SHA-256
//   compared.
// - sh: self-contained bash scripts, recorded on Linux. Re-run on Linux when
//   bash and jq are on PATH (CI runs predeploy on Linux); otherwise SHA-256.
// OpenShift/Kubernetes labs are "Reviewed against OpenShift 4.18 docs, read
// <date>, not executed" with "Example output". Design, resume and behavioural
// answers are teaching content; design numbers come from design-fixture.ts.
//
// Generic on purpose: no real employer, client or person. Companies are
// fictional ("a telecom operator", "a bank").
import type { CodeBlock, GlossaryItem, Level, NoteItem, QaItem, Source, TaskItem, Verification } from "../types";
import pyRecords from "./runs/py-records.json";
import shRecords from "./runs/sh-records.json";

export const CHECKED = "2027-01-02";
export const V = { lastChecked: CHECKED };
export const B = "/prep/senior-platform";
export const DL = "/downloads/prep/senior-platform";

export type RunRecord = { sha: string; command: string; output: string; exit: number; engine: string; date: string; check?: string };
const REC = { py: pyRecords as Record<string, RunRecord>, sh: shRecords as Record<string, RunRecord> };
const ok = (r: RunRecord | undefined): r is RunRecord => Boolean(r && r.exit === 0 && r.output.trim());

const s = (label: string, url: string): Source => ({ label, url });
const OCP = "https://docs.redhat.com/en/documentation/openshift_container_platform/4.18/html";
const ocp = (label: string, path: string) => s(`Red Hat OpenShift 4.18 docs: ${label}`, `${OCP}/${path}`);
const k8s = (label: string, path: string) => s(`Kubernetes docs: ${label}`, `https://kubernetes.io/docs/${path}/`);

export const S = {
  // Free OpenShift lab and the two exams.
  sandbox: s("Red Hat Developer Sandbox", "https://developers.redhat.com/developer-sandbox"),
  sandboxFaq: s("Red Hat Developer Sandbox: FAQ", "https://developers.redhat.com/developer-sandbox/faq"),
  ex280: s("Red Hat: EX280 exam page (OpenShift administration)", "https://www.redhat.com/en/services/training/ex280-red-hat-certified-specialist-openshift-administration-exam"),
  cka: s("Linux Foundation: Certified Kubernetes Administrator (CKA)", "https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/"),
  cncfCurriculum: s("GitHub: cncf/curriculum (CKA curriculum)", "https://github.com/cncf/curriculum"),
  // OpenShift 4.18.
  ocpBuilding: ocp("building applications", "building_applications/index"),
  ocpQuotas: ocp("quotas", "building_applications/quotas"),
  ocpHealth: ocp("application health (probes)", "building_applications/application-health"),
  ocpAuth: ocp("authentication and authorization (RBAC, SCCs)", "authentication_and_authorization/index"),
  ocpRoutes: ocp("routes", "ingress_and_load_balancing/routes"),
  ocpNetSec: ocp("network security", "network_security/index"),
  ocpNetOverview: ocp("networking overview (DNS)", "networking_overview/index"),
  ocpStorage: ocp("storage", "storage/index"),
  ocpSupport: ocp("support and troubleshooting", "support/index"),
  ocpPods: ocp("working with pods", "nodes/working-with-pods"),
  ocpImages: ocp("images", "images/index"),
  ocpCli: ocp("CLI tools (oc)", "cli_tools/index"),
  // Kubernetes.
  k8sDebugPods: k8s("debug pods", "tasks/debug/debug-application/debug-pods"),
  k8sDebugRunning: k8s("debug running pods", "tasks/debug/debug-application/debug-running-pod"),
  k8sPodFailure: k8s("determine the reason for pod failure", "tasks/debug/debug-application/determine-reason-pod-failure"),
  k8sProbes: k8s("liveness, readiness and startup probes", "tasks/configure-pod-container/configure-liveness-readiness-startup-probes"),
  k8sQuota: k8s("resource quotas", "concepts/policy/resource-quotas"),
  k8sLimitRange: k8s("limit ranges", "concepts/policy/limit-range"),
  k8sRbac: k8s("RBAC authorization", "reference/access-authn-authz/rbac"),
  k8sPv: k8s("persistent volumes", "concepts/storage/persistent-volumes"),
  k8sDns: k8s("DNS for services and pods", "concepts/services-networking/dns-pod-service"),
  k8sPullSecret: k8s("pull an image from a private registry", "tasks/configure-pod-container/pull-image-private-registry"),
  k8sNetpol: k8s("network policies", "concepts/services-networking/network-policies"),
  k8sPss: k8s("pod security standards", "concepts/security/pod-security-standards"),
  k8sResources: k8s("resource management for pods and containers", "concepts/configuration/manage-resources-containers"),
  // Delivery and IaC.
  tfState: s("Terraform docs: state", "https://developer.hashicorp.com/terraform/language/state"),
  tfJson: s("Terraform docs: JSON output format", "https://developer.hashicorp.com/terraform/internals/json-format"),
  argoDeclarative: s("Argo CD docs: declarative setup", "https://argo-cd.readthedocs.io/en/stable/operator-manual/declarative-setup/"),
  ghaSyntax: s("GitHub docs: workflow syntax for GitHub Actions", "https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax"),
  jenkinsSyntax: s("Jenkins docs: pipeline syntax", "https://www.jenkins.io/doc/book/pipeline/syntax/"),
  // Clouds (mapping and free-tier-safe plans).
  awsOverview: s("AWS whitepaper: overview of Amazon Web Services", "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/introduction.html"),
  azureForAws: s("Microsoft Learn: Azure for AWS professionals", "https://learn.microsoft.com/en-us/azure/architecture/aws-professional/"),
  eks: s("AWS docs: what is Amazon EKS", "https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html"),
  aks: s("Microsoft Learn: what is Azure Kubernetes Service", "https://learn.microsoft.com/en-us/azure/aks/what-is-aks"),
  azureServices: s("Microsoft Learn: AWS to Azure services comparison", "https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services"),
  rosa: s("AWS: Red Hat OpenShift Service on AWS (ROSA)", "https://aws.amazon.com/rosa/"),
  aro: s("Microsoft Learn: Azure Red Hat OpenShift", "https://learn.microsoft.com/en-us/azure/openshift/"),
  eksPodIdentity: s("AWS docs: EKS Pod Identity", "https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html"),
  aksWorkloadIdentity: s("Microsoft Learn: AKS workload identity", "https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview"),
  ocpMonitoring: ocp("monitoring", "monitoring/index"),
  awsBillingAlarm: s("AWS docs: billing alarm on estimated charges (CloudWatch)", "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/monitor_estimated_charges_with_cloudwatch.html"),
  awsBudgets: s("AWS docs: creating a budget", "https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-create.html"),
  azureBudgets: s("Microsoft Learn: create and manage budgets", "https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets"),
  awsFree: s("AWS Free Tier", "https://aws.amazon.com/free/"),
  azureFree: s("Azure free services", "https://azure.microsoft.com/en-us/pricing/free-services"),
  // Languages and tools used by the coding tasks.
  pySubprocess: s("Python docs: subprocess", "https://docs.python.org/3/library/subprocess.html"),
  pySocket: s("Python docs: socket", "https://docs.python.org/3/library/socket.html"),
  pytestSkip: s("pytest docs: skip and xfail", "https://docs.pytest.org/en/stable/how-to/skipping.html"),
  jq: s("jq manual", "https://jqlang.org/manual/"),
  gawk: s("GNU Awk manual", "https://www.gnu.org/software/gawk/manual/gawk.html"),
  sed: s("GNU sed manual", "https://www.gnu.org/software/sed/manual/sed.html"),
  find: s("GNU findutils manual", "https://www.gnu.org/software/findutils/manual/find.html"),
  xargs: s("man7: xargs(1)", "https://man7.org/linux/man-pages/man1/xargs.1.html"),
  bash: s("GNU Bash manual", "https://www.gnu.org/software/bash/manual/bash.html"),
};

/** Read against the cited source on CHECKED, or on the date given. */
export const checked = (method: string, on: string = CHECKED): Verification => ({ status: "source-checked", method, checkedOn: on });
/** Plain teaching content with no changing facts. */
export const plain: Verification = { status: "author-reviewed", method: "Teaching content with no changing facts.", checkedOn: CHECKED };
/** Coaching written by the author against a scoring rubric (design, resume, behavioural). */
export const rubric: Verification = { status: "author-reviewed", method: "Author-reviewed against the scoring rubric on this page; no changing facts.", checkedOn: CHECKED };
/** A fact not yet checked against a current source. */
export const unchecked = (what: string): Verification => ({ status: "needs-verification", method: what, checkedOn: CHECKED });

export const code = (lang: string, label: string, text: string): CodeBlock => ({ label, lang, code: text });

type Base = { level: Level; title: string; tags: string[]; sources?: Source[]; why?: string; mistake?: [string, string]; volatile?: boolean };
const base = (id: string, b: Base) => ({
  id, level: b.level, title: b.title, tags: b.tags, sources: b.sources ?? [],
  ...(b.why ? { whyItMatters: b.why } : {}),
  ...(b.mistake ? { mistake: { mistake: b.mistake[0], fix: b.mistake[1] } } : {}),
  ...(b.volatile ? { volatile: V } : {}),
});

export const qa = (id: string, b: Base & { answer: string; v?: Verification }): QaItem => ({
  ...base(id, b), ...(b.volatile && b.v ? { volatile: { lastChecked: b.v.checkedOn } } : {}), type: "qa", answer: b.answer, verification: b.v ?? plain,
});
export const note = (id: string, b: Base & { body: NoteItem["body"]; v?: Verification }): NoteItem => ({
  ...base(id, b), ...(b.volatile && b.v ? { volatile: { lastChecked: b.v.checkedOn } } : {}), type: "note", body: b.body, verification: b.v ?? plain,
});
export const glossary = (id: string, b: Base & { terms: GlossaryItem["terms"]; v?: Verification }): GlossaryItem => ({ ...base(id, b), type: "glossary", terms: b.terms, verification: b.v ?? plain });

type Kind = keyof typeof REC;
type TaskArgs = Base & { task: string; tryIn?: string; hints?: string[]; codeLabel?: string; after?: TaskItem["after"]; extra?: CodeBlock[] };

const LANG: Record<Kind, [string, string]> = {
  py: ["python", "Solution and tests (Python, pytest)"],
  sh: ["bash", "Script with its data and the answer (bash)"],
};
/** The task's own starter in public/downloads, plus the README listing all files. */
const TRY: Record<Kind, (id: string) => string> = {
  py: (id) => `Python 3.10 or newer with \`pip install pytest\`. Download the [starter file](${DL}/py/${id}.py) (same tests, empty function bodies; [all files](${DL}/README.md)), set a timer, make the tests pass, then compare: \`pytest -q -rA <file>.py\`.`,
  sh: (id) => `Any Linux shell with bash, awk, sed, grep and jq (WSL on Windows works). Download the [starter script](${DL}/sh/${id}.sh) ([all files](${DL}/README.md)): the data is in the script; write your answer between the \`# >>> answer\` and \`# <<< answer\` lines and run \`bash <file>.sh\`.`,
};
const HOW: Record<Kind, string> = {
  py: "Predeploy re-runs it when the same pytest version is configured; otherwise it checks the file is unchanged since the run.",
  sh: "Predeploy re-runs it on Linux when bash and jq are installed (the CI build does) and compares the output byte for byte; otherwise it checks the script is unchanged since the run.",
};

const notYet = (id: string, b: TaskArgs, r: RunRecord | undefined): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [{ label: b.codeLabel ?? "Code", lang: "text", code: r?.command ?? "(no stored script)" }], after: b.after,
  expected: "No stored run for this task yet.", verification: unchecked("No usable run record for this task."),
});

function runTask(kind: Kind, id: string, b: TaskArgs): TaskItem {
  const r = REC[kind][id];
  if (!ok(r)) return notYet(id, b, r);
  const [lang, label] = LANG[kind];
  return {
    ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? TRY[kind](id), ...(b.hints ? { hints: b.hints } : {}),
    solution: [{ label: b.codeLabel ?? label, lang, code: r.command }, ...(b.extra ?? [])], after: b.after,
    output: { label: kind === "py" ? "Output of the stored run (pytest -rA, timings removed)" : "Output of the stored run", text: r.output },
    verification: { status: "run-verified", method: `Run by the SynfraCore team on ${r.engine} (${r.date}): this exact file, offline. ${HOW[kind]}`, checkedOn: r.date },
  };
}
/** Python file with pytest tests. */
export const pyTask = (id: string, b: TaskArgs) => runTask("py", id, b);
/** Self-contained bash script, recorded on Linux. */
export const shTask = (id: string, b: TaskArgs) => runTask("sh", id, b);

/** OpenShift/Kubernetes lab reviewed against the 4.18 docs, never executed here. */
export const labTask = (id: string, b: Base & { task: string; code: string; expected: string; docs: string; after?: TaskItem["after"] }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task,
  tryIn: `Your [Developer Sandbox](${B}/openshift-labs#ol01) project, with \`oc\` logged in. Everything stays inside your own project.`,
  solution: [{ label: "Break it, see it, fix it (oc)", lang: "bash", code: b.code }], expected: b.expected, after: b.after,
  verification: { status: "code-reviewed", engine: "a Red Hat Developer Sandbox project (OpenShift) and the oc CLI", method: `Reviewed against ${b.docs}, read ${CHECKED}, not executed. The output shown is labelled "Example output": yours will differ in names and times.`, checkedOn: CHECKED },
});

/** A markdown link: a workbook section ("design", "design#ds04") or a site path ("/academies/..."). */
export const L = (path: string, text: string) => `[${text}](${path.startsWith("/") ? path : `${B}/${path}`})`;

/** Approximate-figures label (owner rule, LESSON18). */
export const APPROX_RULE = "Any pay figure you quote must carry its own label: \"Approx. as of <month year>, from <named source>\". This workbook gives no figures, because none was checked against a dated source for this role.";
