# CC TASK — PREP15: Agentic & Applied AI Engineer Interview Prep workbook

Branch `feat/prep15-ai-engineer` from main (`84f9e5f` or newer). Follow `docs/PREP-WORKBOOK-METHOD.md` and the PREP9–PREP14 pattern, including the run-record rule: no "Run by the SynfraCore team" label without a stored run record, and definitions are never run-verified. Save this file as `docs/tasks/CC-TASK-PREP15-agentic-ai-engineer-workbook.md` in the first commit. The owner deploys; STOP for tech-lead review before merge.

**Why:** in the owner-approved market review (`claude/synfracore-market-review-workbooks-2027.md`):
- demand for agentic AI engineers in India is up 260% year on year (CIEL HR, Sep 2026);
- Agentic AI Engineer and Applied AI Engineer are the top two AI/data positions in Michael Page's UAE 2027 guide;
- AI/ML hiring in India is up 29% in 2026 (Naukri JobSpeak).

**Scope vs the AI-DevOps workbook:** AI-DevOps (PREP12) covers *running* AI in production (serving, GPUs, MLOps/LLMOps, observability). This workbook covers *building* AI applications: RAG, agents, tool use, MCP, evaluation, guardrails and cost. Link to PREP12 for serving and infrastructure; don't repeat it.

## Rules
- **Source:** SynfraCore's own AI content first: the `public/content/ai/**` lessons (llm-engineering, ai-agents, mcp, ai-evals, ai-security, rag, prompt engineering) and the AI-DevOps workbook. Link instead of repeating. Rewrite, never copy.
- **Facts that change:** check every one against official docs, with the date you read it:
  - model ids, prices and context limits: the Anthropic, OpenAI and Google docs; open-weight model cards;
  - SDKs: the Claude Agent SDK, the OpenAI Agents SDK, Google ADK;
  - frameworks: LangGraph, LlamaIndex, DSPy;
  - the MCP spec (current version and date);
  - OWASP Top 10 for LLM Applications (current edition);
  - NIST AI RMF and SI RMF 2.0 (the draft, comments due 8 Feb 2027);
  - the EU AI Act timeline;
  - India's IT Rules and MeitY AI advisories, and Gulf AI guidance (UAE, Saudi SDAIA), as information only;
  - cert pages: AWS (AIF-C01, MLA-C01 status), Google, Microsoft (AI-901 / AI-102 status), plus any vendor agent certifications. Give each exam's current code and its retirement date, if any.

  Anything unchecked is labelled "needs verification". No salary or job-market numbers without a named, dated source.
- **Data:** synthetic data only: the fictional SynfraCore helpdesk (policy docs, FAQs, tickets) for RAG and agent tasks. No real customer data.
- **Safety:**
  - prompt-injection and jailbreak items are **defensive**: how to detect, contain and test against them. No working jailbreak prompts and no instructions to bypass a provider's safeguards;
  - keep `check:security-safety` passing;
  - "AI personas giving health, finance or legal advice" is not a pattern to teach.
- **No Docker. No paid API calls.**
  - Code that calls a hosted model is "Reviewed against <SDK docs, date>, not executed".
  - Anything that runs uses local, offline pieces only (see Verification).

## Sections (about 185 items + 40-Q mock, about 24 h, Intermediate)
| # | Section | Items |
|---|---|---|
| 1 | One-hour plan + doubts (AI engineer vs ML engineer vs MLOps vs AI-DevOps; do I need maths; which framework; certs vs projects) | 1 + 8 |
| 2 | LLM foundations for builders: tokens, context windows, sampling vs reasoning effort, structured output, tool calling, streaming, caching, cost per request | 14 |
| 3 | Prompt and context engineering: system prompts, few-shot, output schemas, context budgets, long-context vs RAG | 12 |
| 4 | RAG: chunking, embeddings, vector stores, hybrid search, reranking, citations, freshness, evaluation of retrieval | 18 |
| 5 | Agents: tool loops, planning, memory, multi-agent patterns, human-in-the-loop, stopping conditions, failure modes | 16 |
| 6 | MCP: servers, clients, tools/resources/prompts, transports, auth, security boundaries | 12 |
| 7 | Frameworks: Claude Agent SDK, OpenAI Agents SDK, LangGraph, LlamaIndex, DSPy: when to use which, and when to use none | 10 |
| 8 | Evaluation: golden sets, LLM-as-judge (and its biases), regression tests in CI, online metrics, red-teaming plans | 14 |
| 9 | Guardrails and security: OWASP LLM Top 10, prompt-injection defence, data leakage, PII handling, output validation, least-privilege tools | 14 |
| 10 | Cost, latency and reliability: model routing, caching, batching, retries and fallbacks, rate limits, budgets | 10 |
| 11 | Shipping AI features: API design, streaming UX, feedback loops, observability (traces, OpenTelemetry GenAI conventions; link to PREP12), versioning prompts | 10 |
| 12 | Troubleshooting scenarios: "answers cite the wrong document", "the agent loops forever", "costs tripled overnight", "the eval passes but users complain", "a tool was called with someone else's data" | 15 |
| 13 | Interview Q&A, answered the practical way ("in our project we…") | 35 |
| 14 | System design rounds: a helpdesk RAG bot, a ticket-triage agent with tools, a document-processing pipeline with human review | 5 |
| 15 | HR / manager round | 8 |
| 16 | Mock `/practice/prep-ai-engineer-mock`: 40 MCQ, balanced answer positions, premium label (free during launch) | 40 |
| 17 | 4-week study plan | 4 |

## Verification (offline, no Docker, no paid APIs)
- **RAG pipeline on the synthetic helpdesk docs:** chunking, embeddings and retrieval run with a small local embedding model (sentence-transformers or fastembed, pinned version and model card) plus a local vector store (FAISS, Chroma or LanceDB). Store the retrieval results as run records and re-check them on predeploy. If the model download is blocked, use BM25 (`rank-bm25`) for the runs and label the embedding items "reviewed".
- **Local LLM** (optional): Ollama native install (not Docker) with the same pinned small Apache-2.0 models as PREP12 (`granite4.2:3b`, `qwen3.5:0.8b`). If it can't run, label the items "reviewed". Note wrong model answers honestly, as PREP12 did.
- **MCP:** build a tiny MCP server (one or two tools over the synthetic data) and a client with the official Python SDK (pinned version), run them locally over stdio, and store the transcript as the run record.
- **Agent loop:** a small tool-calling loop with a **scripted fake model** (deterministic responses), to show stopping conditions, retries and tool-error handling. Label it "Run with a scripted model, not a real LLM".
- **Evals:** a small golden set plus a scoring script (exact match, citation present, refusal correct); run it and store the records. LLM-as-judge items are "reviewed".
- **Guardrails:** run regex/schema output validators and a PII redaction function on synthetic text. Injection-defence tests use harmless test strings only.
- **Hosted SDK code** (Claude, OpenAI, Google, LangGraph and others): "Reviewed against <docs page, date>, not executed". Use current model ids only. Read text blocks by type, never `content[0].text`. Use no sampling params where the docs say they're unsupported; the existing `check:lesson-facts` AI rules must pass.

## Also
- **Register the workbook:** domain Tech; roles AI Engineer / Applied AI Engineer / Agentic AI Engineer; level Intermediate.
- **Entry points:**
  - `/roadmaps/ai-engineer`, and the AI lessons (llm-engineering, ai-agents, mcp, ai-evals, ai-security, rag);
  - `/interview` and `/prep`;
  - the AI-DevOps workbook ("build side: this workbook");
  - a new learning path, "AI Engineer (Applied & Agentic)", at `/paths/ai-engineer`.
- **Deprecation scan first:** scan the AI lessons for old model ids, retired SDK APIs (for example the old Assistants API status, or LangChain agent classes replaced by LangGraph), the MCP spec version, OWASP LLM Top 10 edition and old certs. **Report the list first.** Fix it in `fix/lesson12-ai` after the workbook, with `check:lesson-facts` rules.
- **Guard:** add `test:prep-ai-engineer` to predeploy.
- **Pages:** print in parts; every page under the homepage weight; budgets for the new pages only. The `/prep` and `/paths` hub budgets may grow by one card, as decided for PREP14; log it in OPS-GUIDE §9.
- **Docs:** update OPS-GUIDE and `docs/PREP-WORKBOOK-METHOD.md`.
- **Off-limits:** never read, export or change the question-bank tables.
- **Before running predeploy, stage new files.**

## Report, then STOP
1. Counts per section, plus verification counts (run / scripted / validated / reviewed / source-checked / needs verification).
2. Tool and model versions that actually ran.
3. Every source with the date you read it, plus the cert codes with their dates.
4. The safety-guard result.
5. Page sizes.
6. The deprecation-scan list.
7. Screenshots (390/1280, dark/light).

Run predeploy, push, and STOP before merge. No deploy.
