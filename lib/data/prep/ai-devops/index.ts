// AI for DevOps (AIOps, MLOps & LLMOps) Interview Prep workbook (PREP12,
// 2026-12-23): written from this site's AI and DevOps lessons and official
// docs. Python tasks re-run on every build against the downloadable practice
// files; Ollama (IBM Granite 4.2 3B, Qwen 3.5 0.8B fallback), kind and
// MLflow tasks were run once on a CPU-only laptop and stored as records
// (runs/); every "Run by" label is generated from a record. GPU-only and
// paid-API items are reviewed against the docs and marked not executed.
// Section and item ids are stored in lesson_progress: never rename them.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { foundations } from "./foundations";
import { serving } from "./serving";
import { gpu } from "./gpu";
import { pipelines } from "./pipelines";
import { llmops } from "./llmops";
import { observability } from "./observability";
import { aiops } from "./aiops";
import { agentsCicd } from "./agents-cicd";
import { securityGovernance } from "./security-governance";
import { costCapacity } from "./cost-capacity";
import { troubleshooting } from "./troubleshooting";
import { architecture } from "./architecture";
import { interviewQuestions } from "./interview-questions";
import { hrRound } from "./hr-round";
import { studyPlan } from "./study-plan";

export const aiDevops: PrepWorkbook = {
  slug: "ai-devops",
  title: "AI for DevOps: AIOps, MLOps & LLMOps Interview Prep",
  tagline: "Serve, schedule and watch AI workloads: tasks run on a CPU laptop with a local model.",
  summary: "Intermediate to advanced AI-platform engineering: serving models on Kubernetes, GPU scheduling with Kueue and DRA, pipelines and the model registry, LLMOps, observability and drift, AIOps, agents in CI/CD, security and governance, and capacity, as tasks with real outputs from a local Granite model, kind and MLflow, then 15 troubleshooting scenarios, an architecture round, 35 interview questions, an HR round, a 3-week plan and a 40-question mock test.",
  banner: "All companies, data and incidents are fictional. Outputs come from real runs on a CPU-only laptop (Ollama with IBM Granite 4.2 3B, kind, MLflow), named under each task, or from Python scripts re-run on every build; GPU and paid-API items are reviewed against the docs, not executed. Model answers shown are real and sometimes wrong, on purpose: check them. Practise on your own machine, never on a company cluster.",
  color: "#7C3AED",
  domains: ["Tech"],
  roles: ["MLOps Engineer", "LLMOps Engineer", "AI Platform Engineer", "SRE (AI workloads)"],
  level: "Intermediate", // the level to START at (hub filter)
  links: [
    { label: "LLMOps lessons", href: "/academies/ai/llmops" },
    { label: "LLM engineering lessons", href: "/academies/ai/llm-engineering" },
    { label: "AI agents lessons", href: "/academies/ai/ai-agents" },
    { label: "Kubernetes & OpenShift workbook", href: "/prep/k8s-openshift" },
    { label: "DevOps workbook", href: "/prep/devops" },
    { label: "Build side: AI Engineer workbook", href: "/prep/ai-engineer" },
    { label: "SRE workbook (the reliability side)", href: "/prep/sre" },
  ],
  mockTest: { setSlug: "prep-ai-devops-mock", title: "Mock test: 40 questions across MLOps, LLMOps and AIOps" },
  downloads: [
    { file: "latency.csv", bytes: 6325, use: "180 minutes of a chat API's p95 latency and error rate (AIOps ai01, ai02)" },
    { file: "app.log", bytes: 16069, use: "240 gateway and model-server log lines (ai03)" },
    { file: "alerts.csv", bytes: 1970, use: "36 alert notifications to group into incidents (ai04)" },
    { file: "prompts_train.csv", bytes: 6702, use: "Training sample of prompt lengths and languages (Observability ob01, ob02)" },
    { file: "prompts_live.csv", bytes: 6935, use: "A week of live prompts, for the drift checks (ob01, ob02)" },
    { file: "llm_requests.csv", bytes: 18807, use: "400 LLM gateway requests: tokens, latency, status, cache (LLMOps lo01, Cost cc01)" },
    { file: "eval_answers.csv", bytes: 1517, use: "40 graded eval cases for the release gate (lo02)" },
    { file: "pr_texts.txt", bytes: 695, use: "8 pull-request descriptions to screen (Security sg01)" },
    { file: "README.md", bytes: 1114, use: "What each file is and which task uses it" },
  ],
  // Parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "foundations", title: "Part 1: Plan, doubts, foundations and serving", sections: ["one-hour-plan", "doubts", "foundations", "serving"] },
    { slug: "gpu-pipelines", title: "Part 2: GPUs and pipelines", sections: ["gpu", "pipelines"] },
    { slug: "llmops", title: "Part 3: LLMOps and observability", sections: ["llmops", "observability"] },
    { slug: "aiops-security", title: "Part 4: AIOps, agents, security and cost", sections: ["aiops", "agents-cicd", "security-governance", "cost-capacity"] },
    { slug: "operate", title: "Part 5: Troubleshooting and architecture", sections: ["troubleshooting", "architecture"] },
    { slug: "interview", title: "Part 6: Interview questions, HR round and study plan", sections: ["interview-questions", "hr-round", "study-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, foundations, serving, gpu, pipelines, llmops, observability, aiops,
    agentsCicd, securityGovernance, costCapacity, troubleshooting, architecture, interviewQuestions, hrRound, studyPlan,
  ],
};
