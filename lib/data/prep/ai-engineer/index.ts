// Agentic & Applied AI Engineer Interview Prep workbook (PREP15, 2026-12-28):
// written from this site's AI lessons (LLM engineering, RAG, AI agents, MCP,
// AI evals, AI security), the AI-DevOps workbook for the serving side, and
// official docs (dates in sources.ts). Retrieval, validation, eval,
// guardrail and MCP-over-stdio tasks re-run on every predeploy against the
// synthetic SynfraCore Helpdesk files (scripts/test-prep-ai-engineer.mjs);
// the local embedding and reranking runs were done once and are stored;
// agent loops and bot answers are scripted (no model ran); code for hosted
// models and agent SDKs is reviewed against their docs, not executed (no
// paid API calls).
// Section and item ids are stored in lesson_progress: never rename them.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { foundations } from "./foundations";
import { prompting } from "./prompting";
import { rag } from "./rag";
import { agents } from "./agents";
import { mcp } from "./mcp";
import { frameworks } from "./frameworks";
import { evaluation } from "./evaluation";
import { guardrails } from "./guardrails";
import { costLatency } from "./cost-latency";
import { shipping } from "./shipping";
import { troubleshooting } from "./troubleshooting";
import { interviewQuestions } from "./interview-questions";
import { systemDesign } from "./system-design";
import { hrRound } from "./hr-round";
import { studyPlan } from "./study-plan";

export const aiEngineer: PrepWorkbook = {
  slug: "ai-engineer",
  title: "Agentic & Applied AI Engineer Interview Prep",
  tagline: "RAG, agents, tool use, MCP, evals and guardrails on one synthetic helpdesk.",
  summary: "Intermediate AI engineering, the build side: LLM foundations (tokens, structured output, tool calling, streaming, caching), prompting and context engineering, RAG with BM25, local embeddings, hybrid search and reranking, agents and their stopping rules, MCP servers and clients over stdio, the agent frameworks, evaluation with golden sets and regression gates, guardrails against prompt injection and data leakage, cost and latency, and shipping, as tasks on the SynfraCore helpdesk files, then 15 troubleshooting scenarios, 35 interview questions, 5 system designs, an HR round, a 4-week plan and a 40-question mock test.",
  banner: "SynfraNotes and its helpdesk are fictional: organisations are ids, users are ids with example.com addresses, and every document and ticket is synthetic. Retrieval, validation, eval, guardrail and MCP tasks re-run on every build; the embedding and reranking tasks ran once with small local models on CPU; agent loops and bot answers are scripted, not produced by a model; code that calls Claude, OpenAI, Gemini or an agent SDK is reviewed against their docs, not executed. No API key, no paid call, no Docker. For serving, GPUs and infrastructure, see the AI-DevOps workbook.",
  color: "#D946EF",
  domains: ["Tech"],
  roles: ["AI Engineer", "Applied AI Engineer", "Agentic AI Engineer"],
  level: "Intermediate", // the level to START at (hub filter)
  links: [
    { label: "LLM engineering lessons", href: "/academies/ai/llm-engineering" },
    { label: "RAG lessons", href: "/academies/ai/rag" },
    { label: "AI agents lessons", href: "/academies/ai/ai-agents" },
    { label: "MCP lessons", href: "/academies/ai/mcp" },
    { label: "AI evals lessons", href: "/academies/ai/ai-evals" },
    { label: "AI security lessons", href: "/academies/security/ai-security" },
    { label: "AI Engineer roadmap", href: "/roadmaps/ai-engineer" },
    { label: "AI Engineer path", href: "/paths/ai-engineer" },
    { label: "AI-DevOps workbook (serving and infrastructure)", href: "/prep/ai-devops" },
  ],
  mockTest: { setSlug: "prep-ai-engineer-mock", title: "Mock test: 40 questions across RAG, agents, MCP, evals and guardrails" },
  downloads: [
    { file: "helpdesk_docs.jsonl", bytes: 12271, use: "25 help-centre documents with status, audience and plan metadata (pc07, the RAG tasks, mc05)" },
    { file: "tickets.jsonl", bytes: 18601, use: "60 support tickets with true labels, some with fake personal data (gr04; read by the MCP server in mc09)" },
    { file: "golden_set.jsonl", bytes: 2917, use: "20 questions with the expected document and answer checks (rg08, rg15, ev04, ev07)" },
    { file: "bot_answers_v1.jsonl", bytes: 2138, use: "Scripted answers from bot version 1 (ev04, ev07)" },
    { file: "bot_answers_v2.jsonl", bytes: 2207, use: "Scripted answers from bot version 2 (ev04, ev07)" },
    { file: "canary_cases.jsonl", bytes: 874, use: "Defensive prompt-injection test cases with a harmless marker word (gr08)" },
    { file: "helpdesk_mcp_server.py", bytes: 2592, use: "A tiny MCP server over the files, for the official Python SDK (mc05, mc06, mc09)" },
    { file: "README.md", bytes: 1173, use: "What each file is" },
  ],
  // Parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "foundations", title: "Part 1: Plan, doubts and foundations", sections: ["one-hour-plan", "doubts", "foundations"] },
    { slug: "prompting-rag", title: "Part 2: Prompting and RAG", sections: ["prompting", "rag"] },
    { slug: "agents-mcp", title: "Part 3: Agents and MCP", sections: ["agents", "mcp"] },
    { slug: "frameworks-evals", title: "Part 4: Frameworks and evaluation", sections: ["frameworks", "evaluation"] },
    { slug: "guardrails-ops", title: "Part 5: Guardrails, cost and shipping", sections: ["guardrails", "cost-latency", "shipping"] },
    { slug: "interview", title: "Part 6: Troubleshooting and interview questions", sections: ["troubleshooting", "interview-questions"] },
    { slug: "design-plan", title: "Part 7: System design, HR round and study plan", sections: ["system-design", "hr-round", "study-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, foundations, prompting, rag, agents, mcp, frameworks, evaluation, guardrails,
    costLatency, shipping, troubleshooting, interviewQuestions, systemDesign, hrRound, studyPlan,
  ],
};
