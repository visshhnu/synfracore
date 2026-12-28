// AI Engineer workbook: the 4-week study plan.
import type { PrepSection } from "../types";
import { note } from "./sources";

const B = "/prep/ai-engineer";

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "4-week study plan",
  intro: "About 1 hour a day, six days a week: roughly 24 hours in all. The seventh day is for rest or catching up. Every day ends with you saying one answer aloud, as in an interview. Nothing here needs a paid API.",
  items: [
    note("plan-week-1", { level: "Basic", title: "Week 1: foundations and prompting", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[One-hour plan](${B}/one-hour-plan), [Common doubts](${B}/doubts); set up Python with rank-bm25, jsonschema and mcp; download the practice files`, "Explain what an AI engineer does, with one example"],
        ["2", `[Foundations](${B}/foundations) f01–f05 (run f05)`, "Explain tokens, context and what one answer costs"],
        ["3", "Foundations f06–f10 (run f08)", "Walk through a tool call step by step"],
        ["4", "Foundations f11–f14 (run f11)", "Explain prompt caching and stop reasons"],
        ["5", `[Prompting](${B}/prompting) pc01–pc06`, "Write the helpdesk system prompt from memory"],
        ["6", "Prompting pc07–pc12 (run pc07)", "Answer \"long context or RAG?\""],
      ] } }] }),
    note("plan-week-2", { level: "Intermediate", title: "Week 2: RAG", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[RAG](${B}/rag) rg01–rg05 (run rg03, rg05)`, "Draw the RAG pipeline and name where it fails"],
        ["2", "RAG rg06–rg10 (with fastembed and faiss-cpu installed, try rg06 and rg08)", "Explain hybrid search and RRF"],
        ["3", "RAG rg11–rg13 (run all three)", "Explain why access control belongs in the index"],
        ["4", "RAG rg14–rg18 (run rg15)", "Explain recall@3 and MRR on the practice set"],
        ["5", `[Troubleshooting](${B}/troubleshooting) t01, t06, t13`, "Answer \"answers cite the wrong document\""],
        ["6", "Review: redo two RAG tasks without looking", "Explain one of them aloud without notes"],
      ] } }] }),
    note("plan-week-3", { level: "Intermediate", title: "Week 3: agents, MCP and frameworks", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[Agents](${B}/agents) ag01–ag06 (run ag03, ag06)`, "Answer \"agent or workflow?\""],
        ["2", "Agents ag07–ag12 (run ag08, ag11)", "List your stopping conditions"],
        ["3", "Agents ag13–ag16", "Explain how you'd debug an agent run"],
        ["4", `[MCP](${B}/mcp) mc01–mc06 (run mc05)`, "Explain MCP and the 2026-07-28 changes"],
        ["5", "MCP mc07–mc12 (run mc09)", "Explain why the server, not the model, scopes the data"],
        ["6", `[Frameworks](${B}/frameworks) fw01–fw10`, "Say which framework you'd pick for the helpdesk, and why"],
      ] } }] }),
    note("plan-week-4", { level: "Intermediate", title: "Week 4: evals, guardrails, cost, shipping and mock", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[Evaluation](${B}/evaluation) ev01–ev14 (run ev04, ev07)`, "Explain why v2 was blocked"],
        ["2", `[Guardrails](${B}/guardrails) gr01–gr14 (run gr04, gr06, gr08, gr10)`, "Explain your layers against prompt injection"],
        ["3", `[Cost and latency](${B}/cost-latency) and [Shipping](${B}/shipping) (run cl03, cl05, sh07)`, "Answer \"costs tripled overnight\""],
        ["4", `[System design](${B}/system-design) sd01–sd03`, "Design the helpdesk bot aloud in 15 minutes"],
        ["5", `[Interview questions](${B}/interview-questions) and [HR round](${B}/hr-round)`, "Tell your project story in two minutes"],
        ["6", "Take the [mock test](/practice/prep-ai-engineer-mock); review every wrong answer", "Re-read the sections behind your mistakes"],
      ] } }] }),
  ],
};
