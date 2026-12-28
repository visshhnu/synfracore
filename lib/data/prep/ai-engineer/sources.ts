// Agentic & Applied AI Engineer workbook (PREP15, 2026-12-28): sources,
// verification helpers and stored outputs.
//
// Honesty rule (owner, Phase 10, carried forward): every "Run by the
// SynfraCore team on <engine> (<date>)" label, the code and the output on the
// page come from a stored RUN RECORD (runs/*.json, written by
// scripts/prep/aie-runs.mjs). Build tasks (standard library, rank-bm25,
// jsonschema, the MCP Python SDK over stdio) are re-run by
// scripts/test-prep-ai-engineer.mjs and compared byte for byte whenever the
// recorded versions are installed; the embedding and reranking runs
// (fastembed + FAISS, local models on CPU) were done once, and the test
// compares each script's SHA-256 and the practice files' hashes instead.
// Agent loops, streams and bot answers are SCRIPTED: the "model" replies are
// fixed in the script, and the label says "Run with a scripted model, not a
// real LLM". No hosted model was called and no local LLM ran (no native
// Ollama on the build machine; Docker is out of scope): code that calls a
// hosted model or SDK is "Reviewed against <docs page>, read <date>, not
// executed". Definitions are never run-verified.
//
// All data is synthetic: the SynfraCore Helpdesk of SynfraNotes, a fictional
// note-taking app. Organisations are ids, users are ids with example.com
// addresses.
import type { CodeBlock, GlossaryItem, Level, NoteItem, QaItem, Source, TaskItem, Verification } from "../types";
import buildRecords from "./runs/build-records.json";
import onceRecords from "./runs/once-records.json";

export const CHECKED = "2026-12-28";
export const V = { lastChecked: CHECKED };

export type RunRecord = { sha: string; command: string; output: string; exit: number; engine: string; date: string; check?: string };
const REC = { build: buildRecords as Record<string, RunRecord>, once: onceRecords as Record<string, RunRecord> };
/** Tasks whose "model" is scripted (fixed replies or fixed answer files). */
export const SCRIPTED = ["f08", "f11", "ag03", "ag06", "ag08", "ev04", "ev07", "gr06", "gr08"];
export const SCRIPTED_LABEL = "Run with a scripted model, not a real LLM: the model's replies are fixed in the script or the practice files.";
const ok = (r: RunRecord | undefined): r is RunRecord => Boolean(r && r.exit === 0 && r.output.trim());

const s = (label: string, url: string): Source => ({ label, url });
const cl = (label: string, path: string) => s(`Claude docs: ${label}`, `https://platform.claude.com/docs/en/${path}`);
const oa = (label: string, path: string) => s(`OpenAI docs: ${label}`, `https://developers.openai.com/api/docs/${path}`);
const mcp = (label: string, path: string) => s(`MCP specification 2026-07-28: ${label}`, `https://modelcontextprotocol.io/specification/2026-07-28/${path}`);

export const S = {
  // Model providers
  claudeModels: cl("models overview", "about-claude/models/overview"),
  claudePricing: cl("pricing", "about-claude/pricing"),
  claudeTools: cl("tool use overview", "agents-and-tools/tool-use/overview"),
  claudeDefineTools: cl("define tools", "agents-and-tools/tool-use/define-tools"),
  claudeHandleTools: cl("handle tool calls", "agents-and-tools/tool-use/handle-tool-calls"),
  claudeStructured: cl("structured outputs", "build-with-claude/structured-outputs"),
  claudeCaching: cl("prompt caching", "build-with-claude/prompt-caching"),
  claudeTokens: cl("token counting", "build-with-claude/token-counting"),
  claudeThinking: cl("adaptive thinking", "build-with-claude/adaptive-thinking"),
  openaiModels: oa("models", "models"),
  openaiDeprecations: oa("deprecations", "deprecations"),
  openaiText: oa("text generation (Responses API)", "guides/text"),
  openaiFunctions: oa("function calling", "guides/function-calling"),
  openaiEmbeddings: oa("embeddings", "guides/embeddings"),
  geminiModels: s("Google AI Studio docs: Gemini models", "https://aistudio.google.com/docs/models"),
  geminiLibraries: s("Google AI Studio docs: libraries (google-genai)", "https://aistudio.google.com/docs/libraries"),
  geminiStart: s("Google AI Studio docs: get started", "https://aistudio.google.com/docs/get-started"),
  // SDKs and frameworks
  agentSdk: s("Claude Agent SDK overview", "https://code.claude.com/docs/en/agent-sdk/overview"),
  agentSdkPy: s("Claude Agent SDK: Python reference", "https://code.claude.com/docs/en/agent-sdk/python"),
  openaiAgents: s("OpenAI Agents SDK (Python)", "https://openai.github.io/openai-agents-python/"),
  openaiAgentsPypi: s("PyPI: openai-agents", "https://pypi.org/project/openai-agents/"),
  adk: s("Agent Development Kit (ADK) docs", "https://adk.dev/"),
  adkPypi: s("PyPI: google-adk", "https://pypi.org/project/google-adk/"),
  langgraph: s("LangGraph overview", "https://docs.langchain.com/oss/python/langgraph/overview"),
  langgraphPypi: s("PyPI: langgraph", "https://pypi.org/project/langgraph/"),
  langchainChroma: s("LangChain docs: Chroma integration", "https://docs.langchain.com/oss/python/integrations/vectorstores/chroma"),
  llamaindex: s("LlamaIndex framework docs", "https://developers.llamaindex.ai/python/framework/"),
  llamaindexPypi: s("PyPI: llama-index", "https://pypi.org/project/llama-index/"),
  dspy: s("DSPy", "https://dspy.ai/"),
  dspyPypi: s("PyPI: dspy", "https://pypi.org/project/dspy/"),
  autogen: s("GitHub: microsoft/autogen (archived)", "https://github.com/microsoft/autogen"),
  agentFramework: s("PyPI: agent-framework (Microsoft Agent Framework)", "https://pypi.org/project/agent-framework/"),
  // MCP
  mcpVersioning: mcp("versioning", "basic/versioning"),
  mcpStdio: mcp("stdio transport", "basic/transports/stdio"),
  mcpHttp: mcp("Streamable HTTP transport", "basic/transports/streamable-http"),
  mcpAuth: mcp("authorization", "basic/authorization"),
  mcpSecurity: mcp("security best practices", "basic/security_best_practices"),
  mcpTools: mcp("tools", "server/tools"),
  mcpDeprecated: mcp("deprecated features", "deprecated"),
  mcpPySdk: s("MCP Python SDK docs (v2)", "https://py.sdk.modelcontextprotocol.io/"),
  // Retrieval and local models
  bm25: s("PyPI: rank-bm25", "https://pypi.org/project/rank-bm25/"),
  fastembed: s("fastembed docs", "https://qdrant.github.io/fastembed/"),
  bgeSmall: s("Model card: BAAI/bge-small-en-v1.5 (MIT)", "https://huggingface.co/BAAI/bge-small-en-v1.5"),
  msmarco: s("Model card: Xenova/ms-marco-MiniLM-L-6-v2", "https://huggingface.co/Xenova/ms-marco-MiniLM-L-6-v2"),
  faiss: s("FAISS docs", "https://faiss.ai/"),
  jsonschema: s("jsonschema docs", "https://python-jsonschema.readthedocs.io/"),
  // Security, observability, governance
  owaspLlm: s("OWASP Top 10 for LLM Applications 2026", "https://genai.owasp.org/top-10-for-llm-applications-2026/"),
  owaspAgentic: s("OWASP Top 10 for Agentic Applications 2026", "https://genai.owasp.org/top-10-for-agentic-applications-2026/"),
  otelGenai: s("OpenTelemetry GenAI semantic conventions (repository)", "https://github.com/open-telemetry/semantic-conventions-genai"),
  nist: s("NIST: SI Risk Management Framework (AI RMF page)", "https://www.nist.gov/itl/ai-risk-management-framework"),
  nistRmf1: s("NIST AI RMF 1.0 (NIST AI 100-1)", "https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf"),
  euAiAct: s("European Commission: AI Act", "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai"),
  euTimeline: s("AI Act implementation timeline", "https://artificialintelligenceact.eu/implementation-timeline/"),
  meity: s("MeitY (Government of India)", "https://www.meity.gov.in/"),
  indiaai: s("IndiaAI", "https://indiaai.gov.in/"),
  uaeAi: s("UAE government portal: artificial intelligence", "https://u.ae/en/about-the-uae/digital-uae/digital-technology/artificial-intelligence"),
  sdaia: s("SDAIA (Saudi Data and AI Authority)", "https://sdaia.gov.sa/"),
  // Certifications
  awsAif: s("AWS Certified AI Practitioner", "https://aws.amazon.com/certification/certified-ai-practitioner/"),
  awsMla: s("AWS Certified Machine Learning Engineer - Associate", "https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/"),
  awsCerts: s("AWS Certification", "https://aws.amazon.com/certification/"),
  gcpGenAiLeader: s("Google Cloud: Generative AI Leader", "https://cloud.google.com/learn/certification/generative-ai-leader"),
  gcpPmle: s("Google Cloud: Professional Machine Learning Engineer", "https://cloud.google.com/learn/certification/machine-learning-engineer"),
  gcpAgentic: s("Google Cloud: Professional Agentic Architect", "https://cloud.google.com/learn/certification/agentic-architect/"),
  msAi102: s("Microsoft Learn: Azure AI Engineer Associate (retired)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-engineer/"),
  msAi901: s("Microsoft Learn: exam AI-901", "https://learn.microsoft.com/en-us/credentials/certifications/exams/ai-901"),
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

type TaskArgs = Base & { task: string; tryIn?: string; codeLabel?: string; after?: TaskItem["after"] };
const PY_TRY = "Python 3.11 or newer with `pip install rank-bm25 jsonschema \"mcp[cli]\"`, in the folder with the downloaded practice files: save as `task.py` and run `python task.py`.";
const notYet = (id: string, b: TaskArgs, r: RunRecord | undefined): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [{ label: b.codeLabel ?? "Solution (Python)", lang: "python", code: r?.command ?? "" }], after: b.after,
  expected: "No stored run for this task yet.", verification: unchecked("No usable run record for this task."),
});

/** A task on the practice files, re-checked on every predeploy when the recorded versions are installed. */
export const buildTask = (id: string, b: TaskArgs): TaskItem => {
  const r = REC.build[id];
  if (!ok(r)) return notYet(id, b, r);
  const scripted = SCRIPTED.includes(id) ? ` ${SCRIPTED_LABEL}` : "";
  return {
    ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? PY_TRY,
    solution: [{ label: b.codeLabel ?? "Solution (Python)", lang: "python", code: r.command }], after: b.after,
    output: { label: "Output of the stored run", text: r.output },
    verification: { status: "run-verified", method: `Run by the SynfraCore team on ${r.engine} (${r.date}): this exact script, on the downloadable practice files, offline.${scripted} Predeploy re-runs it and compares the output byte for byte when the same versions are installed.`, checkedOn: r.date },
  };
};

/** A task with a local embedding or reranking model, run once (the model files are a download). */
export const onceTask = (id: string, b: TaskArgs): TaskItem => {
  const r = REC.once[id];
  if (!ok(r)) return notYet(id, b, r);
  return {
    ...base(id, b), type: "task", task: b.task,
    tryIn: b.tryIn ?? "Python 3.11 or newer with `pip install fastembed faiss-cpu rank-bm25 numpy`, in the practice-files folder. The first run downloads the small model (tens of MB) from Hugging Face; after that it runs offline on CPU.",
    solution: [{ label: b.codeLabel ?? "Solution (Python)", lang: "python", code: r.command }], after: b.after,
    output: { label: "Output of the stored run (run once; scores may differ slightly on another CPU or version)", text: r.output },
    verification: { status: "run-verified", method: `Run by the SynfraCore team on ${r.engine} (${r.date}): this exact script, once, on the practice files, with the model named in the code. Not re-run on every build; the test checks the script and the practice files are unchanged since the run.`, checkedOn: r.date },
  };
};

/** Code that calls a hosted model or SDK: reviewed against the docs, never executed (no paid API calls). */
export const docTask = (id: string, b: Base & { task: string; code: string; lang?: string; codeLabel?: string; expected: string; needs: string; docs: string; tryIn?: string; after?: TaskItem["after"] }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn,
  solution: [{ label: b.codeLabel ?? "Code (Python)", lang: b.lang ?? "python", code: b.code }], expected: b.expected, after: b.after,
  verification: { status: "code-reviewed", engine: b.needs, method: `Reviewed against ${b.docs}, read ${CHECKED}, not executed: no paid API calls for this workbook.`, checkedOn: CHECKED },
});
