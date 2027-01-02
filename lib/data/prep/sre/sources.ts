// SRE Interview Prep workbook (PREP18, 2027-01-02): sources, verification
// helpers and stored outputs.
//
// Honesty rule (owner, Phase 10, carried forward): every "Run by the
// SynfraCore team on <engine> (<date>)" label, the code and the output on the
// page come from a stored RUN RECORD (runs/*-records.json, written by
// scripts/prep/sre-runs.mjs). Five kinds:
// - build: node:test files (SLO maths from practice-service/slo-math.mjs, and
//   two tasks against the practice service). Re-run on every predeploy.
// - tool: promtool / amtool / Alertmanager scripts. Re-run when
//   PREP_SRE_TOOLS has the recorded versions; otherwise SHA-256 compared.
// - py: coding-round files (solution + pytest). Re-run when PREP_SRE_PYTHON
//   has the recorded pytest; otherwise SHA-256 compared.
// - chaos: standard-library scripts against the fault proxy. Same rule.
// - once: the OpenTelemetry SDK -> Collector run, and k6. Run once.
// Kubernetes/OpenShift YAML, Litmus, Chaos Mesh, PagerDuty/Opsgenie and
// vendor APMs are "Reviewed against <docs>, read <date>, not executed".
// Definitions are never run-verified.
//
// All data is synthetic: "the practice service", a fictional payments API and
// a fictional telecom alarm pipeline, on 127.0.0.1 only.
import type { CodeBlock, GlossaryItem, Level, NoteItem, QaItem, Source, TaskItem, Verification } from "../types";
import buildRecords from "./runs/build-records.json";
import toolRecords from "./runs/tool-records.json";
import pyRecords from "./runs/py-records.json";
import chaosRecords from "./runs/chaos-records.json";
import onceRecords from "./runs/once-records.json";

export const CHECKED = "2027-01-02";
export const V = { lastChecked: CHECKED };
export const B = "/prep/sre";
export const DL = "/downloads/prep/sre";

export type RunRecord = { sha: string; command: string; output: string; exit: number; engine: string; date: string; check?: string };
const REC = {
  build: buildRecords as Record<string, RunRecord>, tool: toolRecords as Record<string, RunRecord>,
  py: pyRecords as Record<string, RunRecord>, chaos: chaosRecords as Record<string, RunRecord>, once: onceRecords as Record<string, RunRecord>,
};
const ok = (r: RunRecord | undefined): r is RunRecord => Boolean(r && r.exit === 0 && r.output.trim());

const s = (label: string, url: string): Source => ({ label, url });
const sreBook = (label: string, path: string) => s(`Google SRE book: ${label}`, `https://sre.google/sre-book/${path}/`);
const wb = (label: string, path: string) => s(`Google SRE workbook: ${label}`, `https://sre.google/workbook/${path}/`);
const prom = (label: string, path: string) => s(`Prometheus docs: ${label}`, `https://prometheus.io/docs/${path}/`);
const otel = (label: string, path: string) => s(`OpenTelemetry docs: ${label}`, `https://opentelemetry.io/docs/${path}/`);
const k8s = (label: string, path: string) => s(`Kubernetes docs: ${label}`, `https://kubernetes.io/docs/${path}/`);

export const S = {
  // Google SRE books (free online): concepts, in our own words.
  bookSlo: sreBook("service level objectives", "service-level-objectives"),
  bookMonitoring: sreBook("monitoring distributed systems", "monitoring-distributed-systems"),
  bookToil: sreBook("eliminating toil", "eliminating-toil"),
  bookOnCall: sreBook("being on-call", "being-on-call"),
  bookIncidents: sreBook("managing incidents", "managing-incidents"),
  bookPostmortem: sreBook("postmortem culture", "postmortem-culture"),
  bookOverload: sreBook("handling overload", "handling-overload"),
  bookCascading: sreBook("addressing cascading failures", "addressing-cascading-failures"),
  wbImplementing: wb("implementing SLOs", "implementing-slos"),
  wbAlerting: wb("alerting on SLOs", "alerting-on-slos"),
  wbPolicy: wb("example error budget policy", "error-budget-policy"),
  wbIncident: wb("incident response", "incident-response"),
  wbOnCall: wb("on-call", "on-call"),
  wbPostmortem: wb("postmortem culture", "postmortem-culture"),
  // Prometheus and Alertmanager (Prometheus 3.17.0, Alertmanager 0.35.1).
  promUnitTest: prom("unit testing for rules", "prometheus/latest/configuration/unit_testing_rules"),
  promRecording: prom("recording rules (practices)", "practices/rules"),
  promAlertingPractice: prom("alerting (practices)", "practices/alerting"),
  promHistograms: prom("histograms and summaries", "practices/histograms"),
  promNaming: prom("metric and label naming", "practices/naming"),
  promFeatureFlags: prom("feature flags", "prometheus/latest/feature_flags"),
  promAlertRules: prom("alerting rules", "prometheus/latest/configuration/alerting_rules"),
  amConfig: prom("Alertmanager configuration", "alerting/latest/configuration"),
  promRelease: s("GitHub: prometheus/prometheus v3.17.0", "https://github.com/prometheus/prometheus/releases/tag/v3.17.0"),
  amRelease: s("GitHub: prometheus/alertmanager v0.35.1", "https://github.com/prometheus/alertmanager/releases/tag/v0.35.1"),
  // OpenTelemetry (SDK 1.46.2, Collector contrib 0.167.0).
  otelTraces: otel("traces", "concepts/signals/traces"),
  otelPython: otel("Python getting started", "languages/python/getting-started"),
  otelCollectorConfig: otel("Collector configuration", "collector/configuration"),
  otelHttpSpans: s("OpenTelemetry semantic conventions: HTTP spans", "https://opentelemetry.io/docs/specs/semconv/http/http-spans/"),
  otelFilter: s("GitHub: filterprocessor README (v0.167.0)", "https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.167.0/processor/filterprocessor/README.md"),
  otelFile: s("GitHub: fileexporter README (v0.167.0)", "https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.167.0/exporter/fileexporter/README.md"),
  otelcolRelease: s("GitHub: opentelemetry-collector-releases v0.167.0", "https://github.com/open-telemetry/opentelemetry-collector-releases/releases/tag/v0.167.0"),
  // k6 (v2.4.0).
  k6Thresholds: s("Grafana k6 docs: thresholds", "https://grafana.com/docs/k6/latest/using-k6/thresholds/"),
  k6Arrival: s("Grafana k6 docs: constant arrival rate", "https://grafana.com/docs/k6/latest/using-k6/scenarios/executors/constant-arrival-rate/"),
  k6Release: s("GitHub: grafana/k6 releases", "https://github.com/grafana/k6/releases"),
  // Kubernetes (1.38.0 latest, 2026-12-16) and OpenShift.
  k8sReleases: s("Kubernetes: releases", "https://kubernetes.io/releases/"),
  k8sProbes: k8s("liveness, readiness and startup probes", "tasks/configure-pod-container/configure-liveness-readiness-startup-probes"),
  k8sPdb: k8s("specifying a disruption budget", "tasks/run-application/configure-pdb"),
  k8sSpread: k8s("topology spread constraints", "concepts/scheduling-eviction/topology-spread-constraints"),
  k8sHpa: k8s("horizontal pod autoscaling", "concepts/workloads/autoscaling/horizontal-pod-autoscale"),
  k8sEtcd: k8s("operating etcd clusters", "tasks/administer-cluster/configure-upgrade-etcd"),
  ocpBackup: s("Red Hat OpenShift 4.18 docs: backup and restore (control plane)", "https://docs.redhat.com/en/documentation/openshift_container_platform/4.18/html/backup_and_restore/control-plane-backup-and-restore"),
  ex280: s("Red Hat: EX280 exam page", "https://www.redhat.com/en/services/training/ex280-red-hat-certified-specialist-openshift-administration-exam"),
  // Chaos tools (reviewed, not executed).
  litmus: s("LitmusChaos docs: installation (3.33.0 docs)", "https://docs.litmuschaos.io/docs/getting-started/installation"),
  chaosMesh: s("Chaos Mesh docs (2.8.11)", "https://chaos-mesh.org/docs/"),
  awsFis: s("AWS Fault Injection Service: document history", "https://docs.aws.amazon.com/fis/latest/userguide/doc-history.html"),
  // Paging tools (reviewed, not executed).
  opsgenieEol: s("Atlassian: Opsgenie licensing (end of sale and support)", "https://www.atlassian.com/licensing/opsgenie"),
  opsgenieMigration: s("Atlassian: moving from Opsgenie to Jira Service Management", "https://www.atlassian.com/software/opsgenie/migration"),
  pagerDutyEvents: s("PagerDuty developer docs: Events API v2", "https://developer.pagerduty.com/docs/events-api-v2-overview"),
  // Pay (approximate label only).
  sreSalaryGuide: s("Futurense: site reliability engineer salary in India", "https://futurense.com/blog/site-reliability-engineer-salary-in-india"),
};

/** Read against the cited source on CHECKED, or on the date given. */
export const checked = (method: string, on: string = CHECKED): Verification => ({ status: "source-checked", method, checkedOn: on });
/** Plain teaching content with no changing facts. */
export const plain: Verification = { status: "author-reviewed", method: "Teaching content with no changing facts.", checkedOn: CHECKED };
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
type TaskArgs = Base & { task: string; tryIn?: string; codeLabel?: string; after?: TaskItem["after"]; extra?: CodeBlock[] };

const LANG: Record<string, [string, string]> = {
  build: ["javascript", "Test (Node.js, node:test)"],
  tool: ["bash", "Script (bash, promtool / amtool)"],
  py: ["python", "Solution and tests (Python, pytest)"],
  chaos: ["python", "Chaos script (Python, standard library)"],
  ".otel.py": ["python", "App (Python, OpenTelemetry SDK)"],
  ".k6.js": ["javascript", "Load test (k6)"],
};
const onceKind = (r: RunRecord) => (r.engine.startsWith("OpenTelemetry") ? ".otel.py" : ".k6.js");

const TRY: Record<string, string> = {
  build: `Node.js 22 or newer, nothing to install. Put the [practice service](${DL}/README.md) files in one folder, start it with \`node service.mjs\`, save this as \`task.test.mjs\` next to \`slo-math.mjs\`, and run \`node --test task.test.mjs\` in a second terminal.`,
  tool: `Download promtool (in the Prometheus release) and amtool (in the Alertmanager release) from their GitHub releases pages: single binaries, no install. Put \`slo-rules.yml\` and \`alertmanager.yml\` from the [practice files](${DL}/README.md) in one folder and run this script with bash there.`,
  py: "Python 3.10 or newer with `pip install pytest`. Save this as `test_task.py` and run `pytest -q -rA test_task.py`.",
  chaos: `Python 3.10 or newer, nothing to install. Start the practice service (\`node service.mjs\`), then the fault proxy: \`python fault_proxy.py --outage 0:10\`. Save this as \`task.py\` and run \`python task.py\`. Everything stays on 127.0.0.1.`,
  ".otel.py": `Python 3.10 or newer with \`pip install opentelemetry-sdk opentelemetry-exporter-otlp-proto-http\`, and the otelcol-contrib binary from the opentelemetry-collector-releases page. Start the practice service, then \`otelcol-contrib --config=otelcol.yml\` in the folder with the [practice files](${DL}/README.md), then \`python app.py\`. Spans land in \`spans.json\`.`,
  ".k6.js": "Install k6 from the official page (a single binary, no account). Start the practice service, save this as `script.js`, and run `k6 run script.js`. Point it only at 127.0.0.1.",
};

const notYet = (id: string, b: TaskArgs, r: RunRecord | undefined): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [{ label: b.codeLabel ?? "Code", lang: "text", code: r?.command ?? "(no stored script)" }], after: b.after,
  expected: "No stored run for this task yet.", verification: unchecked("No usable run record for this task."),
});

const HOW: Record<Kind, string> = {
  build: "Predeploy re-runs it and compares the output byte for byte.",
  tool: "Predeploy re-runs it when the same promtool and amtool versions are installed; otherwise it checks the script and the practice files are unchanged since the run.",
  py: "Predeploy re-runs it when the same pytest version is installed; otherwise it checks the file is unchanged since the run.",
  chaos: "Predeploy re-runs it when the same Python version is configured; otherwise it checks the script and the fault proxy are unchanged since the run.",
  once: "Run once, not on every build; the test checks the script and the practice files are unchanged since the run.",
};

function runTask(kind: Kind, id: string, b: TaskArgs): TaskItem {
  const r = REC[kind][id];
  if (!ok(r)) return notYet(id, b, r);
  const k = kind === "once" ? onceKind(r) : kind;
  const [lang, label] = LANG[k];
  const outLabel = kind === "once" ? "Output of the stored run (run once; numbers and timings differ on another machine)" : "Output of the stored run (timings removed)";
  return {
    ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? TRY[k],
    solution: [{ label: b.codeLabel ?? label, lang, code: r.command }, ...(b.extra ?? [])], after: b.after,
    output: { label: outLabel, text: r.output },
    verification: { status: "run-verified", method: `Run by the SynfraCore team on ${r.engine} (${r.date}): this exact file, against the downloadable practice files on 127.0.0.1. ${HOW[kind]}`, checkedOn: r.date },
  };
}
/** node:test, re-run on every predeploy. */
export const buildTask = (id: string, b: TaskArgs) => runTask("build", id, b);
/** promtool / amtool script, re-run when the recorded versions are installed. */
export const toolTask = (id: string, b: TaskArgs) => runTask("tool", id, b);
/** Coding-round file with pytest tests. */
export const pyTask = (id: string, b: TaskArgs) => runTask("py", id, b);
/** Chaos script against the fault proxy on 127.0.0.1. */
export const chaosTask = (id: string, b: TaskArgs) => runTask("chaos", id, b);
/** OpenTelemetry or k6 run, done once. */
export const onceTask = (id: string, b: TaskArgs) => runTask("once", id, b);

/** Code reviewed against the docs, never executed (Kubernetes/OpenShift YAML, Litmus, Chaos Mesh, paging tools). */
export const docTask = (id: string, b: Base & { task: string; code: string; lang: string; codeLabel: string; expected: string; needs: string; docs: string; tryIn?: string; after?: TaskItem["after"] }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn,
  solution: [{ label: b.codeLabel, lang: b.lang, code: b.code }], expected: b.expected, after: b.after,
  verification: { status: "code-reviewed", engine: b.needs, method: `Reviewed against ${b.docs}, read ${CHECKED}, not executed.`, checkedOn: CHECKED },
});

/** A markdown link: a workbook section ("alerting", "alerting#al04") or a site path ("/academies/..."). */
export const L = (path: string, text: string) => `[${text}](${path.startsWith("/") ? path : `${B}/${path}`})`;

/** Approximate-figures label (owner rule, LESSON18). */
export const APPROX = "(Approx. as of Jan 2027, from one published guide: real offers depend on the company, the city and your own experience.)";
