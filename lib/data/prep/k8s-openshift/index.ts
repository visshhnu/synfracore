// Kubernetes & OpenShift Engineer Interview Prep workbook (Phase 10,
// 2026-12-22): written from this site's Kubernetes, OpenShift, Helm and GitOps
// lessons. Kubernetes tasks were run first on kind and stored as run records
// (runs/); every "Run by" label is generated from a record. OpenShift items
// were reviewed against the Red Hat docs source and are marked not executed.
// Section and item ids are stored in lesson_progress: never rename them.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { coreObjects } from "./core-objects";
import { scheduling } from "./scheduling";
import { networking } from "./networking";
import { storage } from "./storage";
import { security } from "./security";
import { troubleshooting } from "./troubleshooting";
import { clusterOps } from "./cluster-ops";
import { openshiftEssentials } from "./openshift-essentials";
import { openshiftOps } from "./openshift-ops";
import { helmGitops } from "./helm-gitops";
import { scenarios } from "./scenarios";
import { interviewQuestions } from "./interview-questions";
import { hrRound } from "./hr-round";
import { studyPlan } from "./study-plan";

export const k8sOpenshift: PrepWorkbook = {
  slug: "k8s-openshift",
  title: "Kubernetes & OpenShift Engineer Interview Prep",
  tagline: "Kubernetes tasks run on kind, OpenShift checked against Red Hat docs.",
  summary: "Intermediate to advanced Kubernetes and OpenShift: core objects, scheduling, networking with the Gateway API, storage, security, troubleshooting and cluster operations as tasks with real outputs, then OpenShift essentials and operations, Helm and GitOps, 12 scenarios, 35 interview questions, an HR round, a 3-week plan and a 40-question mock test.",
  banner: "All companies, hosts and data are fictional. Kubernetes and Helm outputs come from one real run on a kind cluster, named under each task; the snapshot tasks are re-run on every build. OpenShift items were reviewed against Red Hat's documentation, not executed. Practise on your own cluster, never on a company one.",
  color: "#326CE5",
  domains: ["Tech"],
  roles: ["Kubernetes Engineer", "OpenShift Administrator", "Platform Engineer"],
  level: "Intermediate", // the level to START at (hub filter)
  links: [
    { label: "Next level: Senior DevOps & Platform Engineer workbook", href: "/prep/senior-platform" },
    { label: "Kubernetes lessons", href: "/academies/devops/kubernetes" },
    { label: "OpenShift lessons", href: "/academies/devops/openshift" },
    { label: "Kubernetes labs", href: "/academies/devops/kubernetes/labs" },
    { label: "DevOps workbook (the basics)", href: "/prep/devops" },
    { label: "Kubernetes & OpenShift learning path", href: "/paths/kubernetes-openshift-engineer" },
    { label: "SRE workbook (the reliability side)", href: "/prep/sre" },
  ],
  mockTest: { setSlug: "prep-k8s-openshift-mock", title: "Mock test: 40 questions from pods to OpenShift" },
  downloads: [
    { file: "pods.txt", bytes: 3579, use: "Saved `kubectl get pods -A -o wide` from a broken practice namespace (Troubleshooting t09–t11)" },
    { file: "events.txt", bytes: 5802, use: "Saved events from the same namespace (t12, t13)" },
    { file: "nodes.txt", bytes: 731, use: "Saved `kubectl get nodes -o wide` from the same cluster" },
    { file: "README.md", bytes: 683, use: "Where the snapshot came from and how to use it" },
  ],
  // Parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "objects", title: "Part 1: Plan, doubts and core objects", sections: ["one-hour-plan", "doubts", "core-objects"] },
    { slug: "scheduling-network", title: "Part 2: Scheduling and networking", sections: ["scheduling", "networking"] },
    { slug: "storage-security", title: "Part 3: Storage and security", sections: ["storage", "security"] },
    { slug: "operate", title: "Part 4: Troubleshooting and cluster operations", sections: ["troubleshooting", "cluster-ops"] },
    { slug: "openshift", title: "Part 5: OpenShift, Helm and GitOps", sections: ["openshift-essentials", "openshift-ops", "helm-gitops"] },
    { slug: "scenarios", title: "Part 6: Scenarios", sections: ["scenarios"] },
    { slug: "interview", title: "Part 7: Interview questions, HR round and study plan", sections: ["interview-questions", "hr-round", "study-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, coreObjects, scheduling, networking, storage, security, troubleshooting,
    clusterOps, openshiftEssentials, openshiftOps, helmGitops, scenarios, interviewQuestions, hrRound, studyPlan,
  ],
};
