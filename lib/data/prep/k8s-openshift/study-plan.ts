// Kubernetes & OpenShift workbook: the 3-week study plan.
import type { PrepSection } from "../types";
import { note } from "./sources";

const B = "/prep/k8s-openshift";

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "3-week study plan",
  intro: "About 1.5 hours a day, six days a week, roughly 25 hours in all. The seventh day is for rest or for what you missed. Every task day ends with you saying the answer aloud, as in an interview.",
  items: [
    note("plan-week-1", { level: "Intermediate", title: "Week 1: objects, scheduling and networking", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[One-hour plan](${B}/one-hour-plan) setup, [Common doubts](${B}/doubts), [Core objects](${B}/core-objects) c01–c05`, "Explain the owner chain and a rollback"],
        ["2", "Core objects c06–c15", "Explain why a ConfigMap env value does not update"],
        ["3", `[Scheduling](${B}/scheduling) s01–s06`, "Dedicate a node to one workload, from memory"],
        ["4", "Scheduling s07–s12", "Work out an HPA decision on paper"],
        ["5", `[Networking](${B}/networking) n01–n03`, "Write a default-deny policy plus one allow"],
        ["6", "Networking n04–n12", "Explain Gateway versus HTTPRoute ownership"],
      ] } }] }),
    note("plan-week-2", { level: "Advanced", title: "Week 2: storage, security, troubleshooting and operations", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["8", `[Storage](${B}/storage) v01–v08`, "Explain WaitForFirstConsumer and reclaim policies"],
        ["9", `[Security](${B}/security) x01–x06`, "Write a pod that passes the restricted level"],
        ["10", "Security x07–x12", "List four RBAC rights that equal cluster-admin"],
        ["11", `[Troubleshooting](${B}/troubleshooting) t01–t08`, "Name the first command for each pod error"],
        ["12", "Troubleshooting t09–t15 (the snapshot files)", "Explain the RESTARTS column trap"],
        ["13", `[Cluster operations](${B}/cluster-ops) o01–o08`, "Describe a node pool replacement step by step"],
      ] } }] }),
    note("plan-week-3", { level: "Advanced", title: "Week 3: OpenShift, Helm & GitOps, interview practice", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["15", `[OpenShift essentials](${B}/openshift-essentials) e01–e08`, "Explain SCCs and the random UID"],
        ["16", `OpenShift essentials e09–e15, [OpenShift operations](${B}/openshift-ops) p01–p10`, "Describe an OpenShift update and an etcd backup"],
        ["17", `[Helm & GitOps](${B}/helm-gitops) g01–g08`, "Explain values precedence and sync waves"],
        ["18", `[Scenarios](${B}/scenarios) sc01–sc12, aloud`, "Answer three scenarios in under two minutes each"],
        ["19", `[Interview questions](${B}/interview-questions) i01–i35, [HR round](${B}/hr-round)`, "Record yourself answering five questions"],
        ["20", `[Mock test](/practice/prep-k8s-openshift-mock), then review every wrong answer`, "Score, and the three topics to revisit"],
      ] } }] }),
  ],
};
