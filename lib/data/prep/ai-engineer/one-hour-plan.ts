// AI Engineer workbook: the one-hour plan and the practice setup (offline:
// no Docker, no paid API, no hosted model; the SynfraCore Helpdesk files).
import type { PrepSection } from "../types";
import { note } from "./sources";

const B = "/prep/ai-engineer";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "One-hour plan",
  intro: `Interview tomorrow? Use this page. More time? Start with the [4-week plan](${B}/study-plan) and come back here the evening before.`,
  items: [
    note("plan-1h", {
      level: "Basic", title: "One hour before the interview, and the practice setup", tags: ["plan", "setup"],
      body: [
        { table: { columns: ["Minutes", "Do this", "Where"], rows: [
          ["0–10", "Say your introduction and one AI feature you built (problem, design, how you measured it), twice", `[HR round](${B}/hr-round): h01, h03`],
          ["10–20", "Tokens, context window, tool calling, why you read text blocks by type", `[LLM foundations](${B}/foundations): f01, f03, f09, f11`],
          ["20–30", "The RAG pipeline end to end, and how you test retrieval on its own", `[RAG](${B}/rag): rg01, rg05, rg15`],
          ["30–40", "An agent loop and its stopping conditions; what MCP is and who decides data access", `[Agents](${B}/agents): ag03; [MCP](${B}/mcp): mc01, mc09`],
          ["40–50", "Golden sets, regression gates, prompt-injection defence in layers", `[Evaluation](${B}/evaluation): ev04, ev07; [Guardrails](${B}/guardrails): gr07`],
          ["50–60", "Draw the helpdesk RAG bot, then one troubleshooting story", `[System design](${B}/system-design): sd01; [Troubleshooting](${B}/troubleshooting): t01`],
        ] } },
        { md: "**The practice setup.** Download the [practice files](/downloads/prep/ai-engineer/README.md) into one folder. They are the help centre and support queue of **SynfraNotes**, a fictional note-taking app: 25 help-centre documents (with one superseded policy, one staff-only runbook and one community post that carries a harmless test instruction), 60 tickets with true labels, a 20-question golden set, two bot versions' answers to it, defensive prompt-injection test cases and a tiny MCP server. Organisations are ids and users are ids with example.com addresses; no real customer or company appears." },
        { md: "**What you need:** Python 3.11 or newer and `pip install rank-bm25 jsonschema \"mcp[cli]\"` for most tasks; `pip install fastembed faiss-cpu numpy` for the embedding tasks (the first run downloads a small model, then works offline on CPU). No API key, no paid call, no Docker, no GPU. Code that calls a hosted model (Claude, OpenAI, Gemini) is shown and explained but was not run here: run it with your own key if you want to, and expect a small bill." },
        { md: "**How to read the labels.** \"Run by the SynfraCore team on … (date)\" means the output came from running that exact script on these files. \"Run with a scripted model, not a real LLM\" means the model's replies are fixed in the script, so the run shows the code's control flow, not a model's quality. \"Reviewed against … docs, not executed\" means the code was read against the official page on the date shown. Model ids, prices, specs, laws and certifications change: each one shows the date it was last checked." },
      ],
    }),
  ],
};
