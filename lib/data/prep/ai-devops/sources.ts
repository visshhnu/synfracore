// AI for DevOps (AIOps, MLOps & LLMOps) workbook (PREP12, 2026-12-23):
// sources, verification helpers and stored outputs.
//
// Honesty rule (owner, Phase 10, carried forward): runs come first. Every
// task in runs/ is run by scripts/prep/ai-devops-runs.mjs, which stores a
// RECORD { sha, command, output, exit, engine, date } in runs/*-records.json.
// The "Run by the SynfraCore team on … (date)" labels below are generated
// ONLY from such a record: the code shown is the record's command and the
// output is the record's output. A task without a usable record is shown as
// reviewed, not executed. GPU-only and paid-API items say "Reviewed against
// docs, not executed". Definitions, glossary items and concepts are never
// marked as run. check:prep (RUN_RECORDS) and test:prep-ai-devops enforce it.
//
// Engines (2026-12-23), CPU only, no GPU and no paid API:
// - runs/build: Python 3 standard library on the downloadable practice files
//   (public/downloads/prep/ai-devops), re-run on every predeploy.
// - runs/ollama: Ollama 0.40.25 (ollama/ollama:0.40.25) in Docker.
//   Local model: IBM Granite 4.2 3B, Ollama tag `granite4.2:3b` (Hugging Face
//   ibm-granite/granite-4.2-3b, revision 4e9c275e, licence apache-2.0 on the
//   model card and "Released under Apache 2.0 license." on ollama.com/library/
//   granite4.2, both read 2026-12-23). Fallback: Qwen 3.5 0.8B, Ollama tag
//   `qwen3.5:0.8b` (Hugging Face Qwen/Qwen3.5-0.8B, licence apache-2.0 on the
//   model card, read 2026-12-23). Pinned in data/fact-corrections.json too.
// - runs/kind: kind v0.33.0 (Kubernetes v1.37.0), Kueue v0.21.2.
// - runs/mlflow: MLflow 3.19.0 (ghcr.io/mlflow/mlflow:v3.19.0).
import type { CodeBlock, GlossaryItem, Level, NoteItem, QaItem, Source, TaskItem, Verification } from "../types";
import buildRecords from "./runs/build-records.json";
import ollamaRecords from "./runs/ollama-records.json";
import kindRecords from "./runs/kind-records.json";
import mlflowRecords from "./runs/mlflow-records.json";
import scripts from "./runs/scripts.json";

export const CHECKED = "2026-12-23";
export const V = { lastChecked: CHECKED };
export const GRANITE = "granite4.2:3b";
export const QWEN = "qwen3.5:0.8b";

export type RunRecord = { sha: string; command: string; output: string; exit: number; engine: string; date: string };
const REC = {
  build: buildRecords as Record<string, RunRecord>,
  ollama: ollamaRecords as Record<string, RunRecord>,
  kind: kindRecords as Record<string, RunRecord>,
  mlflow: mlflowRecords as Record<string, RunRecord>,
};
/** A usable record: present and exited 0. */
const ok = (r: RunRecord | undefined): r is RunRecord => Boolean(r && r.exit === 0 && r.output.trim());

const s = (label: string, url: string): Source => ({ label, url });
const k8s = (label: string, path: string) => s(`Kubernetes docs: ${label}`, `https://kubernetes.io/docs/${path}`);

export const S = {
  // Local models and serving
  granite: s("IBM Granite 4.2 3B model card (Hugging Face)", "https://huggingface.co/ibm-granite/granite-4.2-3b"),
  graniteOllama: s("Ollama library: granite4.2", "https://ollama.com/library/granite4.2"),
  qwen: s("Qwen 3.5 0.8B model card (Hugging Face)", "https://huggingface.co/Qwen/Qwen3.5-0.8B"),
  qwenOllama: s("Ollama library: qwen3.5", "https://ollama.com/library/qwen3.5"),
  ollamaApi: s("Ollama docs: API (generate, chat, ps)", "https://docs.ollama.com/api/generate"),
  ollamaOpenai: s("Ollama docs: OpenAI compatibility", "https://docs.ollama.com/openai"),
  ollamaFaq: s("Ollama docs: FAQ (keep_alive, context length, parallel requests)", "https://docs.ollama.com/faq"),
  ollamaReleases: s("Ollama releases (GitHub)", "https://github.com/ollama/ollama/releases"),
  vllmServe: s("vLLM docs: online serving (OpenAI-compatible server)", "https://docs.vllm.ai/en/latest/serving/online_serving/"),
  vllmCpu: s("vLLM docs: CPU installation", "https://docs.vllm.ai/en/latest/getting_started/installation/cpu.html"),
  vllmMetrics: s("vLLM docs: production metrics", "https://docs.vllm.ai/en/latest/usage/metrics.html"),
  kserve: s("KServe documentation", "https://kserve.github.io/website/"),
  kserveQuick: s("KServe: quickstart guide", "https://kserve.github.io/website/docs/getting-started/quickstart-guide"),
  kservePredictive: s("KServe: first predictive InferenceService", "https://kserve.github.io/website/docs/getting-started/predictive-first-isvc"),
  kserveGenai: s("KServe: first GenAI InferenceService", "https://kserve.github.io/website/docs/getting-started/genai-first-isvc"),
  kserveAutoscale: s("KServe: autoscaling for generative inference", "https://kserve.github.io/website/docs/model-serving/generative-inference/autoscaling"),
  probes: k8s("liveness, readiness and startup probes", "tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"),
  resources: k8s("resource management for pods and containers", "concepts/configuration/manage-resources-containers/"),
  hpa: k8s("horizontal pod autoscaling", "tasks/run-application/horizontal-pod-autoscale/"),
  // GPUs and scheduling
  dra: k8s("dynamic resource allocation", "concepts/scheduling-eviction/dynamic-resource-allocation/"),
  draTask: k8s("allocate devices to workloads with DRA", "tasks/configure-pod-container/assign-resources/allocate-devices-dra/"),
  draExample: s("kubernetes-sigs/dra-example-driver (README)", "https://github.com/kubernetes-sigs/dra-example-driver"),
  gpuOperator: s("NVIDIA GPU Operator: overview", "https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/overview.html"),
  gpuSharing: s("NVIDIA GPU Operator: time-slicing GPUs", "https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/gpu-sharing.html"),
  gpuMig: s("NVIDIA GPU Operator: Multi-Instance GPU (MIG)", "https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/gpu-operator-mig.html"),
  dcgm: s("NVIDIA DCGM Exporter", "https://docs.nvidia.com/datacenter/cloud-native/gpu-telemetry/latest/dcgm-exporter.html"),
  kueueInstall: s("Kueue: installation", "https://kueue.sigs.k8s.io/docs/getting-started/installation/"),
  kueueConcepts: s("Kueue: concepts (ResourceFlavor, ClusterQueue, LocalQueue, Workload)", "https://kueue.sigs.k8s.io/docs/concepts/"),
  kueueJobs: s("Kueue: run a Kubernetes Job", "https://kueue.sigs.k8s.io/docs/tasks/run/jobs/"),
  k8sReleases: s("Kubernetes releases", "https://kubernetes.io/releases/"),
  kind: s("kind: quick start", "https://kind.sigs.k8s.io/docs/user/quick-start/"),
  // Pipelines, tracking, registry
  mlflow: s("MLflow documentation", "https://mlflow.org/docs/latest/"),
  mlflowReleases: s("MLflow releases (GitHub)", "https://github.com/mlflow/mlflow/releases/latest"),
  argo: s("Argo Workflows documentation", "https://argo-workflows.readthedocs.io/en/latest/"),
  argoQuick: s("Argo Workflows: quick start", "https://argo-workflows.readthedocs.io/en/latest/quick-start/"),
  kubeflow: s("Kubeflow: introduction", "https://www.kubeflow.org/docs/started/introduction/"),
  // Observability
  otelGenai: s("OpenTelemetry GenAI semantic conventions (repository)", "https://github.com/open-telemetry/semantic-conventions-genai"),
  ghaSyntax: s("GitHub docs: workflow syntax for GitHub Actions (permissions)", "https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax"),
  ghaHardening: s("GitHub docs: secure use reference (pull_request_target)", "https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions"),
  // Security and governance
  owaspLlm2026: s("OWASP Top 10 for LLM Applications 2026", "https://genai.owasp.org/top-10-for-llm-applications-2026/"),
  owaspLlm2025: s("OWASP Top 10 for LLM Applications 2025", "https://genai.owasp.org/llm-top-10/"),
  owaspAgentic: s("OWASP Top 10 for Agentic Applications 2026", "https://genai.owasp.org/top-10-for-agentic-applications-2026/"),
  euAiAct: s("European Commission: AI Act (regulatory framework)", "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai"),
  euTimeline: s("AI Act implementation timeline", "https://artificialintelligenceact.eu/implementation-timeline/"),
  nistRmf: s("NIST AI Risk Management Framework", "https://www.nist.gov/itl/ai-risk-management-framework"),
};

/** Read against the cited source on CHECKED, or on the date given (a later re-check). */
export const checked = (method: string, on: string = CHECKED): Verification => ({ status: "source-checked", method, checkedOn: on });
/** Plain teaching content with no changing facts. */
export const plain: Verification = { status: "author-reviewed", method: "Teaching content with no changing facts.", checkedOn: CHECKED };
/** A fact not yet checked against a current source. */
export const unchecked = (what: string): Verification => ({ status: "needs-verification", method: what, checkedOn: CHECKED });

export const sh = (code: string, label = "Solution (bash)"): CodeBlock => ({ label, lang: "bash", code });
export const yaml = (code: string, label = "Solution (YAML)"): CodeBlock => ({ label, lang: "yaml", code });
export const py = (code: string, label = "Solution (Python 3)"): CodeBlock => ({ label, lang: "python", code });

type Base = { level: Level; title: string; tags: string[]; sources?: Source[]; why?: string; mistake?: [string, string]; volatile?: boolean };
const base = (id: string, b: Base) => ({
  id, level: b.level, title: b.title, tags: b.tags, sources: b.sources ?? [],
  ...(b.why ? { whyItMatters: b.why } : {}),
  ...(b.mistake ? { mistake: { mistake: b.mistake[0], fix: b.mistake[1] } } : {}),
  ...(b.volatile ? { volatile: V } : {}),
});

// A volatile Q&A shows the date its verification was read, so a later re-check updates "Last checked" too.
export const qa = (id: string, b: Base & { answer: string; v?: Verification }): QaItem => ({
  ...base(id, b), ...(b.volatile && b.v ? { volatile: { lastChecked: b.v.checkedOn } } : {}), type: "qa", answer: b.answer, verification: b.v ?? plain,
});
export const note = (id: string, b: Base & { body: NoteItem["body"]; v?: Verification }): NoteItem => ({ ...base(id, b), type: "note", body: b.body, verification: b.v ?? plain });
export const glossary = (id: string, b: Base & { terms: GlossaryItem["terms"]; v?: Verification }): GlossaryItem => ({ ...base(id, b), type: "glossary", terms: b.terms, verification: b.v ?? plain });

type TaskArgs = Base & { task: string; tryIn?: string; codeLabel?: string; after?: TaskItem["after"]; reviewedAgainst: string };
/** Fallback when no usable record exists: shown as reviewed, not executed. */
const notRun = (id: string, b: TaskArgs, code: string, lang: string, engine: string): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [{ label: b.codeLabel ?? "Solution", lang, code }], after: b.after,
  expected: "No stored run for this task yet.",
  verification: { status: "code-reviewed", engine, method: `Reviewed against ${b.reviewedAgainst}, not executed.`, checkedOn: CHECKED },
});

/** A Python task on the downloadable practice files: re-run on every build. */
export const buildTask = (id: string, b: TaskArgs): TaskItem => {
  const r = REC.build[id];
  if (!ok(r)) return notRun(id, b, (r as RunRecord | undefined)?.command ?? "", "python", "Python 3");
  return {
    ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? "Python 3 (standard library only) in the folder with the downloaded practice files.",
    solution: [py(r.command, b.codeLabel)], after: b.after,
    output: { label: "Output (re-run on every build)", text: r.output },
    verification: { status: "run-verified", method: "This exact script runs on every build of this site against the downloadable practice files, and its output must match the one shown.", checkedOn: CHECKED },
  };
};

const ONCE = {
  ollama: { label: "Output of a real run (Ollama, CPU)", engine: "Ollama", tryIn: `Ollama on your laptop (setup in the one-hour plan), with \`${GRANITE}\` pulled. No GPU or API key needed.` },
  kind: { label: "Output of a real run (kind)", engine: "a Kubernetes cluster", tryIn: "A throwaway kind cluster on your laptop (setup in the one-hour plan). No GPU needed." },
  mlflow: { label: "Output of a real run (MLflow)", engine: "an MLflow tracking server", tryIn: "An MLflow tracking server in Docker (setup in the one-hour plan)." },
} as const;
/** A task run once on a local engine: code, output, engine and date all come from its record. */
export const onceTask = (kind: keyof typeof ONCE, id: string, b: TaskArgs): TaskItem => {
  const r = REC[kind][id];
  if (!ok(r)) return notRun(id, b, (scripts as Record<string, Record<string, string>>)[kind]?.[id] ?? "", "bash", ONCE[kind].engine);
  return {
    ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? ONCE[kind].tryIn,
    solution: [sh(r.command, b.codeLabel)], after: b.after,
    output: { label: ONCE[kind].label, text: r.output },
    verification: { status: "run-verified", method: `Run by the SynfraCore team on ${r.engine} (${r.date}): this exact script. Run once, not on every build; model answers and timings differ from run to run and machine to machine.`, checkedOn: r.date },
  };
};

/** GPU-only or paid-API code: "Reviewed against docs, not executed". */
export const docTask = (id: string, b: Base & { task: string; code: string; lang?: string; codeLabel?: string; expected: string; needs: string; docs: string; tryIn?: string; after?: TaskItem["after"] }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn,
  solution: [{ label: b.codeLabel ?? (b.lang === "yaml" ? "Solution (YAML)" : "Solution (bash)"), lang: b.lang ?? "bash", code: b.code }], expected: b.expected, after: b.after,
  verification: { status: "code-reviewed", engine: b.needs, method: `Reviewed against docs, not executed: ${b.docs}, read ${CHECKED}.`, checkedOn: CHECKED },
});
