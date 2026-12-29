// Phase 8: the learning paths. Existing content only — see types.ts.
import type { LearningPath } from "./types";

/** Every path, including any in expert review (status "review"): the
 * /paths/<slug> pages build from this. Hubs, roadmaps, the sitemap and the
 * dashboard read `learningPaths` (listed only). */
export const allLearningPaths: LearningPath[] = [
  {
    slug: "mis-executive",
    role: "MIS Executive",
    summary: "From Excel and SQL lessons to the Excel & VBA and MIS interview workbooks, then both mock tests.",
    color: "#0EA5E9",
    roadmap: "mis-executive",
    steps: [
      { kind: "lessons", title: "MIS orientation", academy: "data", technology: "mis-overview", sections: ["overview"] },
      { kind: "lessons", title: "Excel for MIS", academy: "data", technology: "excel", sections: ["fundamentals", "intermediate", "advanced"] },
      { kind: "lessons", title: "SQL for MIS", academy: "data", technology: "sql", sections: ["fundamentals", "intermediate", "advanced"] },
      { kind: "lessons", title: "The MIS executive role", academy: "data", technology: "mis-executive", sections: ["fundamentals", "intermediate", "labs"] },
      { kind: "prep", title: "Excel & VBA workbook: Excel tasks and setup", workbook: "excel-vba", part: "excel" },
      { kind: "prep", title: "Excel & VBA workbook: VBA basics and labs 1–8", workbook: "excel-vba", part: "vba-labs" },
      { kind: "prep", title: "Excel & VBA workbook: labs 9–16", workbook: "excel-vba", part: "vba-labs-advanced" },
      { kind: "prep", title: "Excel & VBA workbook: interview questions", workbook: "excel-vba", part: "interview" },
      { kind: "prep", title: "MIS workbook: start here and SQL tasks", workbook: "mis", part: "sql" },
      { kind: "prep", title: "MIS workbook: advanced SQL and SQL questions", workbook: "mis", part: "sql-advanced" },
      { kind: "prep", title: "MIS workbook: Power Query and Power BI", workbook: "mis", part: "power-query-power-bi" },
      { kind: "prep", title: "MIS workbook: Python and the senior round", workbook: "mis", part: "python-senior" },
      { kind: "mock", title: "Excel & VBA mock test", set: "prep-excel-vba-mock" },
      { kind: "mock", title: "MIS mock test", set: "prep-mis-mock" },
    ],
  },
  {
    slug: "home-health-coder",
    role: "Home Health Coder",
    summary: "From ICD-10-CM and home health coding lessons to the Home Health workbook, ten Practice EMR cases and the mock test.",
    color: "#14B8A6",
    roadmap: "healthcare-coder",
    steps: [
      { kind: "lessons", title: "ICD-10-CM basics", academy: "healthcare", technology: "icd-10-cm", sections: ["overview", "fundamentals"] },
      { kind: "lessons", title: "Coding guidelines", academy: "healthcare", technology: "coding-guidelines", sections: ["fundamentals"] },
      { kind: "lessons", title: "Home health coding: OASIS and PDGM", academy: "healthcare", technology: "home-health-coding", sections: ["overview", "fundamentals", "intermediate", "advanced"] },
      { kind: "prep", title: "Home Health workbook: plan, glossary, OASIS and plan of care", workbook: "home-health", part: "basics" },
      { kind: "prep", title: "Home Health workbook: coding rules, SDOH and OASIS items", workbook: "home-health", part: "coding" },
      { kind: "prep", title: "Home Health workbook: practice charts", workbook: "home-health", part: "practice-charts" },
      { kind: "prep", title: "Home Health workbook: interview questions", workbook: "home-health", part: "interview" },
      { kind: "emr", title: "Practice EMR: cases 1–5", cases: ["case-01", "case-02", "case-03", "case-04", "case-05"] },
      { kind: "emr", title: "Practice EMR: cases 6–10", cases: ["case-06", "case-07", "case-08", "case-09", "case-10"] },
      { kind: "mock", title: "Home Health mock test", set: "prep-home-health-mock" },
    ],
  },
  {
    slug: "devops-engineer",
    role: "DevOps Engineer",
    summary: "From Linux, Git and container lessons to pipelines, Terraform and monitoring, then the DevOps workbook and its mock test.",
    color: "#3B82F6",
    roadmap: "devops-engineer",
    steps: [
      { kind: "lessons", title: "Linux", academy: "devops", technology: "linux", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Shell scripting", academy: "devops", technology: "shell-scripting", sections: ["overview"] },
      { kind: "lessons", title: "Git", academy: "devops", technology: "git", sections: ["overview", "fundamentals"] },
      { kind: "lessons", title: "Docker", academy: "devops", technology: "docker", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Kubernetes", academy: "devops", technology: "kubernetes", sections: ["fundamentals", "intermediate", "advanced"] },
      { kind: "lessons", title: "Jenkins", academy: "devops", technology: "jenkins", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "GitHub Actions", academy: "devops", technology: "github-actions", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Terraform", academy: "devops", technology: "terraform", sections: ["notes"] },
      { kind: "lessons", title: "GitOps with Argo CD", academy: "devops", technology: "argocd", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Monitoring with Prometheus", academy: "devops", technology: "prometheus", sections: ["fundamentals", "intermediate"] },
      { kind: "prep", title: "DevOps workbook: plan, doubts, Linux and shell", workbook: "devops", part: "linux-shell" },
      { kind: "prep", title: "DevOps workbook: Git and Docker", workbook: "devops", part: "git-docker" },
      { kind: "prep", title: "DevOps workbook: Kubernetes", workbook: "devops", part: "kubernetes" },
      { kind: "prep", title: "DevOps workbook: CI/CD and Terraform", workbook: "devops", part: "pipelines" },
      { kind: "prep", title: "DevOps workbook: GitOps, monitoring and troubleshooting", workbook: "devops", part: "operate" },
      { kind: "prep", title: "DevOps workbook: interview questions and HR round", workbook: "devops", part: "interview" },
      { kind: "mock", title: "DevOps mock test", set: "prep-devops-mock" },
    ],
  },
  // Phase 10 (2026-12-22): starts where the DevOps path's Kubernetes ends.
  {
    slug: "kubernetes-openshift-engineer",
    role: "Kubernetes & OpenShift Engineer",
    summary: "From Kubernetes and OpenShift lessons to Helm and Argo CD, then the Kubernetes & OpenShift workbook, with tasks run on kind, and its mock test.",
    color: "#326CE5",
    roadmap: "platform-engineer",
    steps: [
      { kind: "lessons", title: "Kubernetes", academy: "devops", technology: "kubernetes", sections: ["fundamentals", "intermediate", "advanced", "troubleshooting"] },
      { kind: "lessons", title: "OpenShift", academy: "devops", technology: "openshift", sections: ["fundamentals", "intermediate", "advanced", "troubleshooting"] },
      { kind: "lessons", title: "Helm", academy: "devops", technology: "helm", sections: ["notes"] },
      { kind: "lessons", title: "GitOps with Argo CD", academy: "devops", technology: "argocd", sections: ["fundamentals", "intermediate"] },
      { kind: "prep", title: "Workbook: plan, doubts and core objects", workbook: "k8s-openshift", part: "objects" },
      { kind: "prep", title: "Workbook: scheduling and networking", workbook: "k8s-openshift", part: "scheduling-network" },
      { kind: "prep", title: "Workbook: storage and security", workbook: "k8s-openshift", part: "storage-security" },
      { kind: "prep", title: "Workbook: troubleshooting and cluster operations", workbook: "k8s-openshift", part: "operate" },
      { kind: "prep", title: "Workbook: OpenShift, Helm and GitOps", workbook: "k8s-openshift", part: "openshift" },
      { kind: "prep", title: "Workbook: scenarios", workbook: "k8s-openshift", part: "scenarios" },
      { kind: "prep", title: "Workbook: interview questions, HR round and study plan", workbook: "k8s-openshift", part: "interview" },
      { kind: "mock", title: "Kubernetes & OpenShift mock test", set: "prep-k8s-openshift-mock" },
    ],
  },
  // PREP11 (2026-12-23): AWS and Azure side by side, ending in the cloud workbook.
  {
    slug: "cloud-engineer-aws-azure",
    role: "Cloud Engineer (AWS + Azure)",
    summary: "From cloud fundamentals through AWS and Azure identity and networking lessons to the Cloud Engineer workbook, with AWS tasks run on LocalStack, and its mock test.",
    color: "#FF9900",
    roadmap: "cloud-architect",
    steps: [
      { kind: "lessons", title: "Cloud fundamentals", academy: "cloud", technology: "cloud-fundamentals", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "AWS", academy: "cloud", technology: "aws", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "AWS IAM", academy: "cloud", technology: "aws-iam", sections: ["fundamentals", "intermediate", "troubleshooting"] },
      { kind: "lessons", title: "AWS VPC", academy: "cloud", technology: "aws-vpc", sections: ["fundamentals", "intermediate", "troubleshooting"] },
      { kind: "lessons", title: "Azure", academy: "cloud", technology: "azure", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Microsoft Entra ID", academy: "cloud", technology: "azure-entra", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Azure VNets", academy: "cloud", technology: "azure-vnets", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Cloud security", academy: "cloud", technology: "cloud-security", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Cost optimisation", academy: "cloud", technology: "cost-optimization", sections: ["fundamentals", "intermediate"] },
      { kind: "prep", title: "Workbook: plan, doubts, fundamentals and identity", workbook: "cloud", part: "foundations" },
      { kind: "prep", title: "Workbook: networking", workbook: "cloud", part: "network" },
      { kind: "prep", title: "Workbook: compute, storage and serverless", workbook: "cloud", part: "compute-storage" },
      { kind: "prep", title: "Workbook: IaC, security and cost", workbook: "cloud", part: "iac-security" },
      { kind: "prep", title: "Workbook: troubleshooting and architecture", workbook: "cloud", part: "operate" },
      { kind: "prep", title: "Workbook: interview questions, HR round and study plan", workbook: "cloud", part: "interview" },
      { kind: "mock", title: "Cloud Engineer mock test", set: "prep-cloud-mock" },
    ],
  },
  // PREP12 (2026-12-23): AI for DevOps. Start after the DevOps or Kubernetes path.
  {
    slug: "ai-devops-mlops-engineer",
    role: "AI for DevOps: AIOps & MLOps Engineer",
    summary: "For engineers who already know DevOps or Kubernetes: AI and LLM lessons, evals, agents, observability and AI security, then the AI-DevOps workbook, with tasks run on a local model, and its mock test.",
    color: "#7C3AED",
    // PREP15 (2026-12-28): moved from "ai-engineer" (now the AI Engineer path's
    // roadmap; check:paths allows one path per roadmap) to the SRE roadmap.
    roadmap: "sre-engineer",
    steps: [
      { kind: "lessons", title: "AI fundamentals", academy: "ai", technology: "ai-fundamentals", sections: ["overview", "fundamentals"] },
      { kind: "lessons", title: "Machine learning", academy: "ai", technology: "machine-learning", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Python for AI", academy: "ai", technology: "python-for-ai", sections: ["fundamentals"] },
      { kind: "lessons", title: "LLM engineering", academy: "ai", technology: "llm-engineering", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "LLMOps", academy: "ai", technology: "llmops", sections: ["fundamentals", "intermediate", "advanced"] },
      { kind: "lessons", title: "AI evals", academy: "ai", technology: "ai-evals", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "AI agents", academy: "ai", technology: "ai-agents", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "MCP", academy: "ai", technology: "mcp", sections: ["fundamentals"] },
      { kind: "lessons", title: "OpenTelemetry", academy: "devops", technology: "opentelemetry", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Prometheus", academy: "devops", technology: "prometheus", sections: ["fundamentals"] },
      { kind: "lessons", title: "AI security", academy: "security", technology: "ai-security", sections: ["fundamentals", "intermediate"] },
      { kind: "prep", title: "Workbook: plan, doubts, foundations and serving", workbook: "ai-devops", part: "foundations" },
      { kind: "prep", title: "Workbook: GPUs and pipelines", workbook: "ai-devops", part: "gpu-pipelines" },
      { kind: "prep", title: "Workbook: LLMOps and observability", workbook: "ai-devops", part: "llmops" },
      { kind: "prep", title: "Workbook: AIOps, agents, security and cost", workbook: "ai-devops", part: "aiops-security" },
      { kind: "prep", title: "Workbook: troubleshooting and architecture", workbook: "ai-devops", part: "operate" },
      { kind: "prep", title: "Workbook: interview questions, HR round and study plan", workbook: "ai-devops", part: "interview" },
      { kind: "mock", title: "AI for DevOps mock test", set: "prep-ai-devops-mock" },
    ],
  },
  // PREP13 (2026-12-25): blue team only.
  {
    slug: "soc-analyst",
    role: "SOC Analyst (Blue Team)",
    summary: "From security fundamentals, SOC, SIEM, network and cloud security and incident response lessons to the SOC workbook, with log tasks re-checked on every build, and its mock test.",
    color: "#EF4444",
    roadmap: "cybersecurity-ethical-hacking",
    steps: [
      { kind: "lessons", title: "Security fundamentals", academy: "security", technology: "security-fundamentals", sections: ["overview", "fundamentals", "intermediate"] },
      { kind: "lessons", title: "Network security", academy: "security", technology: "network-security", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "The SOC", academy: "security", technology: "soc", sections: ["overview", "fundamentals", "intermediate"] },
      { kind: "lessons", title: "SIEM", academy: "security", technology: "siem", sections: ["overview", "fundamentals", "intermediate"] },
      { kind: "lessons", title: "Splunk", academy: "devops", technology: "splunk", sections: ["fundamentals"] },
      { kind: "lessons", title: "Incident response", academy: "security", technology: "incident-response", sections: ["overview", "fundamentals", "intermediate"] },
      { kind: "lessons", title: "Cloud security", academy: "security", technology: "cloud-security", sections: ["fundamentals"] },
      { kind: "prep", title: "Workbook: plan, doubts and foundations", workbook: "soc", part: "foundations" },
      { kind: "prep", title: "Workbook: reading logs", workbook: "soc", part: "logs" },
      { kind: "prep", title: "Workbook: SIEM, queries and triage", workbook: "soc", part: "siem-triage" },
      { kind: "prep", title: "Workbook: incident response, endpoint, network and phishing", workbook: "soc", part: "respond" },
      { kind: "prep", title: "Workbook: cloud monitoring, threat intel and compliance", workbook: "soc", part: "cloud-intel" },
      { kind: "prep", title: "Workbook: troubleshooting, interview questions, HR round and study plan", workbook: "soc", part: "interview" },
      { kind: "mock", title: "SOC Analyst mock test", set: "prep-soc-mock" },
    ],
  },
  // PREP14 (2026-12-27).
  {
    slug: "data-engineer",
    role: "Data Engineer",
    summary: "From SQL, pandas, Spark, Airflow, dbt, cloud warehouse and Kafka lessons to the Data Engineer workbook, with SQL and Python tasks re-checked on every build, and its mock test.",
    color: "#0EA5E9",
    roadmap: "data-engineer",
    steps: [
      { kind: "lessons", title: "SQL", academy: "data", technology: "sql", sections: ["fundamentals", "intermediate", "advanced"] },
      { kind: "lessons", title: "pandas", academy: "data", technology: "pandas", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Apache Spark", academy: "data", technology: "spark", sections: ["overview", "fundamentals", "intermediate"] },
      { kind: "lessons", title: "Apache Airflow", academy: "data", technology: "airflow", sections: ["overview", "fundamentals", "intermediate"] },
      { kind: "lessons", title: "dbt", academy: "data", technology: "dbt", sections: ["overview", "fundamentals", "intermediate"] },
      { kind: "lessons", title: "Cloud data warehouses", academy: "data", technology: "cloud-data-warehouses", sections: ["overview", "fundamentals"] },
      { kind: "lessons", title: "Apache Kafka", academy: "devops", technology: "kafka", sections: ["overview", "fundamentals"] },
      { kind: "prep", title: "Workbook: plan, doubts and foundations", workbook: "data-engineer", part: "foundations" },
      { kind: "prep", title: "Workbook: SQL", workbook: "data-engineer", part: "sql" },
      { kind: "prep", title: "Workbook: Python and Spark", workbook: "data-engineer", part: "python-spark" },
      { kind: "prep", title: "Workbook: orchestration and dbt", workbook: "data-engineer", part: "orchestration-dbt" },
      { kind: "prep", title: "Workbook: table formats and streaming", workbook: "data-engineer", part: "tables-streaming" },
      { kind: "prep", title: "Workbook: data quality and cloud platforms", workbook: "data-engineer", part: "quality-cloud" },
      { kind: "prep", title: "Workbook: troubleshooting and interview questions", workbook: "data-engineer", part: "interview" },
      { kind: "prep", title: "Workbook: system design, HR round and study plan", workbook: "data-engineer", part: "design-plan" },
      { kind: "mock", title: "Data Engineer mock test", set: "prep-data-engineer-mock" },
    ],
  },
  // PREP15 (2026-12-28): the build side of AI engineering.
  {
    slug: "ai-engineer",
    role: "AI Engineer (Applied & Agentic)",
    summary: "From LLM engineering, prompting, RAG, agents, MCP, evals and AI security lessons to the Agentic & Applied AI Engineer workbook, with retrieval, eval, guardrail and MCP tasks re-checked on every build, and its mock test.",
    color: "#D946EF",
    roadmap: "ai-engineer",
    steps: [
      { kind: "lessons", title: "LLM engineering", academy: "ai", technology: "llm-engineering", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Prompt engineering", academy: "ai", technology: "prompt-engineering", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "RAG", academy: "ai", technology: "rag", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "AI agents", academy: "ai", technology: "ai-agents", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "MCP", academy: "ai", technology: "mcp", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "AI evals", academy: "ai", technology: "ai-evals", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "AI security", academy: "security", technology: "ai-security", sections: ["fundamentals", "intermediate"] },
      { kind: "prep", title: "Workbook: plan, doubts and foundations", workbook: "ai-engineer", part: "foundations" },
      { kind: "prep", title: "Workbook: prompting and RAG", workbook: "ai-engineer", part: "prompting-rag" },
      { kind: "prep", title: "Workbook: agents and MCP", workbook: "ai-engineer", part: "agents-mcp" },
      { kind: "prep", title: "Workbook: frameworks and evaluation", workbook: "ai-engineer", part: "frameworks-evals" },
      { kind: "prep", title: "Workbook: guardrails, cost and shipping", workbook: "ai-engineer", part: "guardrails-ops" },
      { kind: "prep", title: "Workbook: troubleshooting and interview questions", workbook: "ai-engineer", part: "interview" },
      { kind: "prep", title: "Workbook: system design, HR round and study plan", workbook: "ai-engineer", part: "design-plan" },
      { kind: "mock", title: "AI Engineer mock test", set: "prep-ai-engineer-mock" },
    ],
  },
  // PREP16 (2026-12-29).
  {
    slug: "qa-automation",
    role: "QA & Test Automation Engineer",
    summary: "From JavaScript, TypeScript, Python, Git, REST API and GitHub Actions lessons to the QA & Test Automation workbook, with API and unit tests re-checked on every build against its practice app, and its mock test.",
    color: "#0EA5E9",
    roadmap: "qa-automation-engineer",
    steps: [
      { kind: "lessons", title: "JavaScript", academy: "web-dev", technology: "javascript", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "TypeScript", academy: "web-dev", technology: "typescript", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Python", academy: "devops", technology: "python", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "Git", academy: "devops", technology: "git", sections: ["overview", "fundamentals"] },
      { kind: "lessons", title: "REST API design", academy: "web-dev", technology: "rest-api-design", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "GitHub Actions", academy: "devops", technology: "github-actions", sections: ["fundamentals", "intermediate"] },
      { kind: "prep", title: "Workbook: plan, doubts, foundations and test design", workbook: "qa-automation", part: "foundations" },
      { kind: "prep", title: "Workbook: Playwright", workbook: "qa-automation", part: "playwright" },
      { kind: "prep", title: "Workbook: Selenium and API testing", workbook: "qa-automation", part: "selenium-api" },
      { kind: "prep", title: "Workbook: unit tests, test data and CI", workbook: "qa-automation", part: "unit-data-ci" },
      { kind: "prep", title: "Workbook: flaky tests, performance and accessibility", workbook: "qa-automation", part: "flaky-perf-a11y" },
      { kind: "prep", title: "Workbook: troubleshooting and interview questions", workbook: "qa-automation", part: "interview" },
      { kind: "prep", title: "Workbook: mobile, AI in testing, framework design, HR round and study plan", workbook: "qa-automation", part: "design-plan" },
      { kind: "mock", title: "QA & Test Automation mock test", set: "prep-qa-automation-mock" },
    ],
  },
  // PREP17 (2026-12-29): prepared, HIDDEN while the hcc-em workbook is in
  // coder review (status "review": page builds noindex; no hub, roadmap,
  // sitemap or dashboard entry). check:paths allows one path per roadmap and
  // healthcare-coder already has home-health-coder, so `roadmap` below is a
  // placeholder that no roadmap page reads while this is in review. Proposed
  // for launch (owner decision, check:paths unchanged): a new roadmap
  // "risk-adjustment-coder" in lib/data/navigation.ts, then set roadmap to it.
  {
    slug: "hcc-em-coder",
    status: "review",
    role: "Risk Adjustment & E/M Coder",
    summary: "From the ICD-10-CM, coding guidelines and CPT lessons to the Risk Adjustment (HCC) & E/M workbook — V28, documentation, audits, E/M levels and 15 practice charts — and its mock test.",
    color: "#F43F5E",
    roadmap: "healthcare-coder",
    steps: [
      { kind: "lessons", title: "ICD-10-CM", academy: "healthcare", technology: "icd-10-cm", sections: ["overview", "fundamentals", "intermediate"] },
      { kind: "lessons", title: "Coding guidelines", academy: "healthcare", technology: "coding-guidelines", sections: ["fundamentals", "intermediate"] },
      { kind: "lessons", title: "CPT and E/M", academy: "healthcare", technology: "cpt", sections: ["fundamentals", "intermediate"] },
      { kind: "prep", title: "Workbook: plan, doubts, ICD-10-CM and risk adjustment basics", workbook: "hcc-em", part: "coding" },
      { kind: "prep", title: "Workbook: V28, documentation and audits", workbook: "hcc-em", part: "hcc-compliance" },
      { kind: "prep", title: "Workbook: E/M foundations and practice", workbook: "hcc-em", part: "em" },
      { kind: "prep", title: "Workbook: chart scenarios", workbook: "hcc-em", part: "charts" },
      { kind: "prep", title: "Workbook: tools, interview, tests, HR and study plan", workbook: "hcc-em", part: "interview" },
      { kind: "mock", title: "Risk Adjustment & E/M mock test", set: "prep-hcc-em-mock" },
    ],
  },
];

/** Listed paths only (no status): what every hub and link reads. */
export const learningPaths: LearningPath[] = allLearningPaths.filter((p) => !p.status);

export function getPath(slug: string): LearningPath | undefined {
  return allLearningPaths.find((p) => p.slug === slug);
}

/** The path a roadmap page links to, if any (listed paths only). */
export function pathForRoadmap(roadmap: string): LearningPath | undefined {
  return learningPaths.find((p) => p.roadmap === roadmap);
}

export type { LearningPath, PathStepDef, PathStepKind } from "./types";
