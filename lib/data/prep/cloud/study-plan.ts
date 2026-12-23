// Cloud workbook: the 3-week study plan.
import type { PrepSection } from "../types";
import { note } from "./sources";

const B = "/prep/cloud";

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "3-week study plan",
  intro: "About 1.5 hours a day, six days a week, roughly 25 hours in all. The seventh day is for rest or catching up. Every task day ends with you saying an answer aloud, as in an interview.",
  items: [
    note("plan-week-1", { level: "Intermediate", title: "Week 1: foundations, identity and networking", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[One-hour plan](${B}/one-hour-plan) setup, [Common doubts](${B}/doubts), [Fundamentals](${B}/fundamentals)`, "Explain shared responsibility for a VM and for a managed database"],
        ["2", `[Identity](${B}/identity) id01–id07 (run id03–id05)`, "Explain why the payroll read was denied"],
        ["3", "Identity id08–id14 (validate id10)", "Draw the four Azure RBAC scopes and where you'd assign Reader"],
        ["4", `[Networking](${B}/networking) n01–n05`, "Draw a two-AZ VPC from memory"],
        ["5", "Networking n06–n10", "Explain gateway endpoint versus NAT for S3 traffic"],
        ["6", "Networking n11–n16", "Explain why a private endpoint still resolves to a public IP"],
      ] } }] }),
    note("plan-week-2", { level: "Intermediate", title: "Week 2: compute, storage, serverless, IaC", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[Compute](${B}/compute) c01–c12`, "Choose ALB, NLB or Application Gateway for three cases"],
        ["2", `[Storage](${B}/storage) s01–s06`, "Explain the storage-class minimum trap"],
        ["3", "Storage s07–s12", "Multi-AZ versus read replica, in one minute"],
        ["4", `[Serverless](${B}/serverless) sv01–sv10`, "Explain why a timed-out Lambda returned 200 (t05)"],
        ["5", `[IaC](${B}/iac) ic01–ic05`, "Explain S3 locking with use_lockfile"],
        ["6", "IaC ic06–ic10", "Choose Terraform, CDK or Bicep for a given team"],
      ] } }] }),
    note("plan-week-3", { level: "Intermediate", title: "Week 3: security, cost, troubleshooting, interviews", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[Security](${B}/security) g01–g12`, "Encryption at rest and in transit, in one answer"],
        ["2", `[Cost](${B}/cost) co01–co08`, "A 30% cost-cut plan for an account"],
        ["3", `[Troubleshooting](${B}/troubleshooting) t01–t08`, "Timed out versus refused"],
        ["4", "Troubleshooting t09–t15", "The bill doubled: your first five checks"],
        ["5", `[Architecture](${B}/architecture) ar01–ar08`, "One full design aloud in 10 minutes"],
        ["6", `[Interview Q&A](${B}/interview-questions), [HR round](${B}/hr-round), then the mock test`, "Score 32 of 40 or better; redo the sections you missed"],
      ] } }] }),
  ],
};
