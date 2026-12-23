// AI-DevOps workbook: the 3-week study plan.
import type { PrepSection } from "../types";
import { note } from "./sources";

const B = "/prep/ai-devops";

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "3-week study plan",
  intro: "About 1.5 hours a day, six days a week, roughly 25 hours in all. The seventh day is for rest or catching up. Every task day ends with you saying an answer aloud, as in an interview.",
  items: [
    note("plan-week-1", { level: "Intermediate", title: "Week 1: foundations, serving and GPUs", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[One-hour plan](${B}/one-hour-plan) setup, [Common doubts](${B}/doubts), [Foundations](${B}/foundations)`, "Explain MLOps vs LLMOps vs AIOps in one minute each"],
        ["2", `[Serving](${B}/serving) sm01–sm05 (run them on Ollama)`, "Explain what each timing field in sm02 tells you, and why its answer is wrong"],
        ["3", "Serving sm06–sm14 (run sm06 on kind)", "Draw a model Deployment with all three probes and say what each does"],
        ["4", `[GPU](${B}/gpu) gp01–gp05 (run gp01, gp03, gp04 on kind)`, "Explain why the second Kueue job waits"],
        ["5", "GPU gp06–gp12", "Compare MIG and time-slicing in three sentences"],
        ["6", `Troubleshooting [t01–t05](${B}/troubleshooting) (run t01)`, "Tell the OOMKilled story aloud with the method"],
      ] } }] }),
    note("plan-week-2", { level: "Intermediate", title: "Week 2: pipelines, LLMOps and observability", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[Pipelines](${B}/pipelines) pl01–pl06 (run pl01–pl03 on MLflow)`, "Explain how an alias makes rollback a registry operation"],
        ["2", "Pipelines pl07–pl12", "List what you pin to reproduce a model"],
        ["3", `[LLMOps](${B}/llmops) lo01–lo07 (run lo01, lo02, lo03)`, "Explain why both candidates in lo02 are blocked"],
        ["4", "LLMOps lo08–lo14", "Design a safe rollout of a new model for one route"],
        ["5", `[Observability](${B}/observability) ob01–ob06 (run ob01, ob02)`, "Explain PSI 0.72 to a product manager"],
        ["6", "Observability ob07–ob12; troubleshooting t06–t10", "Draw the four-row LLM dashboard"],
      ] } }] }),
    note("plan-week-3", { level: "Intermediate", title: "Week 3: AIOps, agents, security, cost and the interview", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[AIOps](${B}/aiops) ai01–ai12 (run ai01–ai05)`, "Explain why the z-score missed the end of the incident"],
        ["2", `[Agents in CI/CD](${B}/agents-cicd), [Security](${B}/security-governance) sg01–sg06`, "Explain why the AI reviewer must not be able to approve"],
        ["3", `Security sg07–sg12; [Cost](${B}/cost-capacity) (run cc01, cc02)`, "Size replicas for 10 req/s from cc01's numbers"],
        ["4", `Troubleshooting t11–t15; [Architecture](${B}/architecture) ar01–ar04`, "Design ar01 on a whiteboard in 15 minutes"],
        ["5", `Architecture ar05–ar08; [Interview questions](${B}/interview-questions)`, "Answer 10 random questions aloud, one minute each"],
        ["6", `[HR round](${B}/hr-round) and the [mock test](/practice/prep-ai-devops-mock)`, "Score 70% or more on the mock; reread the items you missed"],
      ] } }] }),
  ],
};
