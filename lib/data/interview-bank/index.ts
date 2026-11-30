import type { InterviewQuestion } from "./types";
import { questions as devopsEngineerQuestions } from "./devops-engineer";
import { questions as sreEngineerQuestions } from "./sre-engineer";
import { questions as platformEngineerQuestions } from "./platform-engineer";
import { questions as cloudArchitectQuestions } from "./cloud-architect";
import { questions as aiEngineerQuestions } from "./ai-engineer";

// Server-side only — pulls in every role's full question bank (answers,
// lookFor bullets, everything), which is fine for a build-time prerendered
// page but should never be imported from a Client Component bundle. Only
// roles with an actual bank file belong here; a role existing on
// /careers/[role] does not by itself mean it has an interview bank yet.
export interface InterviewRole {
  title: string;
  summary: string;
  questions: InterviewQuestion[];
}

// Titles reuse app/careers/[role]/page.tsx's own title/tagline wording
// where it fits, so the two pages describe the same role consistently.
export const interviewRoles: Record<string, InterviewRole> = {
  "devops-engineer": {
    title: "DevOps Engineer",
    summary:
      "40+ original questions across Linux, Git, CI/CD, Docker, Kubernetes, Terraform, Ansible, monitoring, incident response, and the AI-era skills every DevOps interview now touches.",
    questions: devopsEngineerQuestions,
  },
  "sre-engineer": {
    title: "Site Reliability Engineer (SRE)",
    summary:
      "40 original questions across SLOs and error budgets, observability, incident response, capacity planning, reliability patterns, Linux performance, Kubernetes reliability, toil reduction, and the AI-era skills every SRE interview now touches.",
    questions: sreEngineerQuestions,
  },
  "platform-engineer": {
    title: "Platform Engineer",
    summary:
      "40 original questions across internal developer platforms and golden paths, Kubernetes multi-tenancy, GitOps, infrastructure as code at scale, policy as code, supply-chain security, developer-experience metrics, cost guardrails, and the AI-era skills every platform engineering interview now touches.",
    questions: platformEngineerQuestions,
  },
  "cloud-architect": {
    title: "Cloud Architect",
    summary:
      "40 original questions across well-architected trade-offs, network design, IAM and identity, HA/DR, storage and data architecture, cost and FinOps, multi-cloud and migration, security architecture, and the AI-era skills every cloud architect interview now touches.",
    questions: cloudArchitectQuestions,
  },
  "ai-engineer": {
    title: "AI Engineer",
    summary:
      "40 original questions across LLM fundamentals, RAG, agents and tool use, evals, MCP, prompt injection and agent permissions, LLMOps and serving, latency and cost trade-offs, Python for AI, and the evolving ai-era practice of evals over vibes and knowing when not to use an LLM at all.",
    questions: aiEngineerQuestions,
  },
};
