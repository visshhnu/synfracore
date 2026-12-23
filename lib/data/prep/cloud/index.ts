// Cloud Engineer (AWS + Azure) Interview Prep workbook (PREP11, 2026-12-23):
// written from this site's cloud lessons (public/content/cloud/**). AWS CLI
// tasks were run first on LocalStack 4.14.0 (IAM policy logic on moto 5.2.7
// with enforcement on) and Terraform/Bicep files were validated, each stored
// as a record (runs/); every "Run by" and "Validated" label is generated from
// a record. Azure CLI and the AWS services the emulator lacks are reviewed
// against the official docs and marked not executed.
// Section and item ids are stored in lesson_progress: never rename them.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { fundamentals } from "./fundamentals";
import { identity } from "./identity";
import { networking } from "./networking";
import { compute } from "./compute";
import { storage } from "./storage";
import { serverless } from "./serverless";
import { iac } from "./iac";
import { security } from "./security";
import { cost } from "./cost";
import { troubleshooting } from "./troubleshooting";
import { architecture } from "./architecture";
import { interviewQuestions } from "./interview-questions";
import { hrRound } from "./hr-round";
import { studyPlan } from "./study-plan";

/** The Azure items, for the expert review slot below (Founder, AZ-104). */
export const AZURE_ITEMS = [
  "id08", "id09", "id10", "id11", "id12", "n10", "n12", "n13", "n14", "n15", "c02", "c09", "c10", "c11",
  "s02", "s11", "sv06", "sv08", "sv09", "ic02", "ic05", "ic06", "ic08", "g04", "g06", "g07", "g09", "g11",
  "co02", "co03", "co05", "t08", "t09", "t13", "ar03", "q21", "q22", "q23", "q24", "q25", "q26", "q27",
];

export const cloud: PrepWorkbook = {
  slug: "cloud",
  title: "Cloud Engineer (AWS + Azure) Interview Prep",
  tagline: "AWS tasks run on LocalStack, IaC validated, Azure checked against Microsoft Learn.",
  summary: "Intermediate AWS and Azure side by side: identity, networking, compute, storage and databases, serverless and containers, Terraform, CloudFormation and Bicep, security and governance, and cost, as tasks with real emulator outputs, then 15 troubleshooting scenarios, an architecture round, 35 interview questions, an HR round, a 3-week plan and a 40-question mock test.",
  banner: "All companies, accounts and data are fictional. AWS outputs come from one real run on LocalStack (an AWS emulator) or moto, named under each task; Terraform and Bicep files were validated, not deployed; Azure CLI was reviewed against Microsoft Learn, not executed. {review} Practise in your own sandbox, never in a company account.",
  // Shown in place of {review} until a review record covers every item on the page.
  reviewPending: "The Azure items are awaiting expert review.",
  // Expert review slot (owner, PREP11): the Founder reviews the Azure items.
  // Left empty on purpose; the owner fills the date after the review. The
  // role must be lower case ("founder") for check:prep's ROLE_RE.
  //   reviews: [{ role: "founder", credential: "AZ-104", date: "<YYYY-MM-DD>", items: AZURE_ITEMS }],
  reviews: [],
  color: "#FF9900",
  domains: ["Tech"],
  roles: ["Cloud Engineer", "AWS Engineer", "Azure Administrator"],
  level: "Intermediate", // the level to START at (hub filter)
  links: [
    { label: "AWS lessons", href: "/academies/cloud/aws" },
    { label: "Azure lessons", href: "/academies/cloud/azure" },
    { label: "Cloud fundamentals lessons", href: "/academies/cloud/cloud-fundamentals" },
    { label: "DevOps workbook (Terraform and Linux basics)", href: "/prep/devops" },
    { label: "Kubernetes & OpenShift workbook", href: "/prep/k8s-openshift" },
    { label: "Cloud Engineer (AWS + Azure) learning path", href: "/paths/cloud-engineer-aws-azure" },
  ],
  mockTest: { setSlug: "prep-cloud-mock", title: "Mock test: 40 questions across AWS and Azure" },
  // Parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "foundations", title: "Part 1: Plan, doubts, fundamentals and identity", sections: ["one-hour-plan", "doubts", "fundamentals", "identity"] },
    { slug: "network", title: "Part 2: Networking", sections: ["networking"] },
    { slug: "compute-storage", title: "Part 3: Compute, storage and serverless", sections: ["compute", "storage", "serverless"] },
    { slug: "iac-security", title: "Part 4: IaC, security and cost", sections: ["iac", "security", "cost"] },
    { slug: "operate", title: "Part 5: Troubleshooting and architecture", sections: ["troubleshooting", "architecture"] },
    { slug: "interview", title: "Part 6: Interview questions, HR round and study plan", sections: ["interview-questions", "hr-round", "study-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, fundamentals, identity, networking, compute, storage, serverless, iac,
    security, cost, troubleshooting, architecture, interviewQuestions, hrRound, studyPlan,
  ],
};
