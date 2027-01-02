// Senior platform workbook: AI-assisted operations, the senior view: what to
// let a tool do, how to check it, and how to talk about it honestly. Deeper
// AI-DevOps practice is in the AI-DevOps workbook.
import type { PrepSection } from "../types";
import { L, qa } from "./sources";

const T = ["ai", "operations"];

export const aiOps: PrepSection = {
  slug: "ai-ops",
  title: "AI-assisted operations",
  intro: `Senior loops now ask how you use AI tools and how you would let them near production. The answers that score are about judgment: what the tool may do, how its output is checked, and what never leaves your network. Tool-level practice (running a local model, evals, agents) is in the ${L("/prep/ai-devops", "AI-DevOps workbook")}.`,
  items: [
    qa("ai01", { level: "Intermediate", title: "\"How do you use AI tools in your work?\"", tags: [...T, "honesty"],
      answer: "Give a specific, honest answer with a check in it: \"I use an assistant to draft scripts and YAML and to explain unfamiliar code. I treat the output like a junior colleague's pull request: I read it, run the tests, and never paste secrets or customer data into it. Last month it drafted a log parser; I caught that it crashed on bad lines and added a test.\" Avoid both extremes: \"I don't use them\" and \"it writes everything\"." }),
    qa("ai02", { level: "Intermediate", title: "Reviewing AI-written code: what to look for", tags: [...T, "review"],
      answer: "The same risks as the read-this-code round, because tools make the same mistakes: no timeouts on network calls, broad exception handlers, `shell=True` with input, secrets in logs, invented flags or API fields that do not exist, and missing edge cases (empty input, bad lines). Run it against tests you wrote, not tests the tool wrote for its own code." }),
    qa("ai03", { level: "Advanced", title: "What must never go into a prompt", tags: [...T, "security", "data"],
      answer: "Secrets and tokens, customer or personal data, and anything your company's policy says stays internal (often internal hostnames, architecture, incident details). Many companies allow only approved tools for work data. The senior answer: know the policy, redact before you paste, and prefer tools the company has approved and configured not to keep your data." }),
    qa("ai04", { level: "Advanced", title: "Summarising incidents and alerts with AI", tags: [...T, "incidents"],
      answer: "A good use: a first draft of an incident timeline from chat and alert history, or a summary of a noisy alert storm. The rules: a human owns the final text, every claim in the summary links back to its source (a log line, a graph, a message), and the tool is not the one deciding severity or customer communication." }),
    qa("ai05", { level: "Advanced", title: "\"Would you let an AI agent act in production?\"", tags: [...T, "agents", "safety"],
      answer: "Answer in levels. Read-only (query metrics, read logs, suggest a runbook step): yes, with audit logs. Low-risk, reversible actions inside a narrow scope (restart one pod of a service with enough replicas, scale within limits): maybe, behind the same approvals a person needs, with a rate limit and a kill switch. Anything destructive or wide (deleting data, changing network policy, touching many services): a human approves each time. The agent runs with its own identity and least privilege, never a person's credentials." }),
    qa("ai06", { level: "Intermediate", title: "Checking an AI answer about a command or API", tags: [...T, "verification"],
      answer: "Assume it can invent a flag, a field or a default. Check the official docs for the version you run, then try it on a lab (the Developer Sandbox for OpenShift) before production. If the docs and the tool disagree, the docs win. This is also the honest way to talk about it: \"It suggested X; the docs for our version said Y; I tested Y.\"" }),
    qa("ai07", { level: "Intermediate", title: "AI and on-call: what helps, what hurts", tags: [...T, "on-call"],
      answer: "Helps: searching runbooks and past incidents, explaining an unfamiliar error, drafting the status update. Hurts: trusting a confident wrong diagnosis at 3 a.m., and pasting logs with customer data into an unapproved tool. A good rule for the rota: the tool suggests, the on-call engineer confirms with a second signal (a graph, a log) before acting." }),
    qa("ai08", { level: "Advanced", title: "The platform team's job when everyone has an assistant", tags: [...T, "platform"],
      answer: "More code arrives faster, so the guard rails matter more: templates and golden paths that make the safe way the easy way, policy checks in the pipeline (image rules, resource limits, no secrets), good tests, and fast rollback. A strong closing line: \"The assistant speeds up writing. The platform makes sure that whatever gets written still ships safely.\"" }),
  ],
};
