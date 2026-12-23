// Phase 8: the learning paths. Existing content only — see types.ts.
import type { LearningPath } from "./types";

export const learningPaths: LearningPath[] = [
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
];

export function getPath(slug: string): LearningPath | undefined {
  return learningPaths.find((p) => p.slug === slug);
}

/** The path a roadmap page links to, if any. */
export function pathForRoadmap(roadmap: string): LearningPath | undefined {
  return learningPaths.find((p) => p.roadmap === roadmap);
}

export type { LearningPath, PathStepDef, PathStepKind } from "./types";
