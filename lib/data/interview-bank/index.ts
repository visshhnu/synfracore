import type { InterviewQuestion, Level } from "./types";
import { questions as devopsEngineerQuestions } from "./devops-engineer";
import { questions as sreEngineerQuestions } from "./sre-engineer";
import { questions as platformEngineerQuestions } from "./platform-engineer";
import { questions as cloudArchitectQuestions } from "./cloud-architect";
import { questions as aiEngineerQuestions } from "./ai-engineer";
import { questions as fullStackDeveloperQuestions } from "./full-stack-developer";
import { questions as dataAnalystQuestions } from "./data-analyst";
import { questions as dataEngineerQuestions } from "./data-engineer";
import { questions as securityEngineerQuestions } from "./security-engineer";
import { questions as databaseEngineerQuestions } from "./database-engineer";
import { questions as hrBehaviouralQuestions } from "./hr-behavioural";
import { questions as campusPlacementQuestions } from "./campus-placement";

// Server-side only — pulls in every role's full question bank (answers,
// lookFor bullets, everything), which is fine for a build-time prerendered
// page but should never be imported from a Client Component bundle. Only
// roles with an actual bank file belong here; a role existing on
// /careers/[role] does not by itself mean it has an interview bank yet.
// "tech" = a specific engineering/analytics discipline (the original 5 +
// Wave A's 5 tech roles). "common" = a round every candidate sits regardless
// of discipline (HR/Behavioural, Campus Placement). "industry"/"government"
// are reserved for later waves — the /interview hub only renders a heading
// for a category once at least one role actually has it.
export type InterviewRoleCategory = "tech" | "industry" | "government" | "common";

export interface InterviewRole {
  title: string;
  summary: string;
  category: InterviewRoleCategory;
  // Overrides the Fresher/Mid-Level/Senior labels shown on this role's
  // pages (app/interview/[role]/page.tsx, PracticeClient) without changing
  // the underlying `level` value questions are keyed/filtered/best-scored
  // by — e.g. campus-placement labels the same three tiers Easy/Medium/Hard
  // since every candidate sitting that round is a fresher by definition.
  levelLabels?: Partial<Record<Level, string>>;
  // "How interviewers score you" — 5-6 dimensions, each with what a 1, 3,
  // and 5 look like. Optional: only the roles built with an explicit
  // interviewer rubric (home-health-coder, mis-executive so far) carry it.
  rubric?: { dimension: string; one: string; three: string; five: string }[];
  questions: InterviewQuestion[];
}

// Titles reuse app/careers/[role]/page.tsx's own title/tagline wording
// where it fits, so the two pages describe the same role consistently.
export const interviewRoles: Record<string, InterviewRole> = {
  "devops-engineer": {
    title: "DevOps Engineer",
    summary:
      "40+ original questions across Linux, Git, CI/CD, Docker, Kubernetes, Terraform, Ansible, monitoring, incident response, and the AI-era skills every DevOps interview now touches.",
    category: "tech",
    questions: devopsEngineerQuestions,
  },
  "sre-engineer": {
    title: "Site Reliability Engineer (SRE)",
    summary:
      "40 original questions across SLOs and error budgets, observability, incident response, capacity planning, reliability patterns, Linux performance, Kubernetes reliability, toil reduction, and the AI-era skills every SRE interview now touches.",
    category: "tech",
    questions: sreEngineerQuestions,
  },
  "platform-engineer": {
    title: "Platform Engineer",
    summary:
      "40 original questions across internal developer platforms and golden paths, Kubernetes multi-tenancy, GitOps, infrastructure as code at scale, policy as code, supply-chain security, developer-experience metrics, cost guardrails, and the AI-era skills every platform engineering interview now touches.",
    category: "tech",
    questions: platformEngineerQuestions,
  },
  "cloud-architect": {
    title: "Cloud Architect",
    summary:
      "40 original questions across well-architected trade-offs, network design, IAM and identity, HA/DR, storage and data architecture, cost and FinOps, multi-cloud and migration, security architecture, and the AI-era skills every cloud architect interview now touches.",
    category: "tech",
    questions: cloudArchitectQuestions,
  },
  "ai-engineer": {
    title: "AI Engineer",
    summary:
      "40 original questions across LLM fundamentals, RAG, agents and tool use, evals, MCP, prompt injection and agent permissions, LLMOps and serving, latency and cost trade-offs, Python for AI, and the evolving AI-era practice of evals over vibes and knowing when not to use an LLM at all.",
    category: "tech",
    questions: aiEngineerQuestions,
  },
  "full-stack-developer": {
    title: "Full-Stack Developer",
    summary:
      "40+ original questions across HTML/CSS, JavaScript, TypeScript, React, Next.js, Node.js/Express, REST API design, authentication, databases, testing and deployment, and the AI-era skills every full-stack interview now touches.",
    category: "tech",
    questions: fullStackDeveloperQuestions,
  },
  "data-analyst": {
    title: "Data Analyst",
    summary:
      "40 original questions across SQL, Excel, pandas, data visualization, Power BI, Tableau, statistics fundamentals, stakeholder communication, and the AI-era skills every data analyst interview now touches.",
    category: "tech",
    questions: dataAnalystQuestions,
  },
  "data-engineer": {
    title: "Data Engineer",
    summary:
      "40+ original questions across SQL, data modeling, Spark, Airflow, dbt, batch vs streaming, data quality, cloud data warehouses, and the AI-era skills every data engineering interview now touches.",
    category: "tech",
    questions: dataEngineerQuestions,
  },
  "security-engineer": {
    title: "Security Engineer",
    summary:
      "40+ original questions across security fundamentals, network security, SOC and SIEM operations, incident response, penetration testing, cloud security, AI security, and the AI-era skills every security engineering interview now touches.",
    category: "tech",
    questions: securityEngineerQuestions,
  },
  "database-engineer": {
    title: "Database Engineer",
    summary:
      "40+ original questions across SQL, database design, PostgreSQL, MySQL, indexing and performance tuning, replication and backup, NoSQL (MongoDB, Redis, Cassandra, DynamoDB), and the AI-era skills every database engineering interview now touches.",
    category: "tech",
    questions: databaseEngineerQuestions,
  },
  "hr-behavioural": {
    title: "HR & Behavioural Round",
    summary:
      "45 original questions covering the behavioral round every interview process includes, regardless of discipline — self-introduction, motivation, strengths and weaknesses, teamwork and conflict, failure, pressure, leadership, career gaps, questions to ask the panel, and honest AI use. Frameworks and example answers, never a single 'correct' script.",
    category: "common",
    questions: hrBehaviouralQuestions,
  },
  "campus-placement": {
    title: "Campus Placement",
    summary:
      "40 original questions for the full campus placement round — aptitude and reasoning (with the method shown, not a trick), CS fundamentals (OS, DBMS, networks, OOP), DSA, projects and internships, HR for freshers, and honest AI use. Every candidate here is a fresher, so difficulty is labeled Easy / Medium / Hard rather than by seniority.",
    category: "common",
    levelLabels: { fresher: "Easy", mid: "Medium", senior: "Hard" },
    questions: campusPlacementQuestions,
  },
};
