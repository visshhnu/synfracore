// SRE Interview Prep workbook (PREP18, 2027-01-02): reliability as a
// discipline. Written from the Google SRE book and workbook (in our own
// words), the Prometheus, Alertmanager, OpenTelemetry, k6 and Kubernetes docs
// (dates in sources.ts), and this site's observability lessons. Every task
// runs against "the practice service" (practice-service/: a fictional
// payments API and telecom alarm pipeline, Node.js, no dependencies,
// 127.0.0.1 only). SLO maths and two service tasks re-run on every predeploy
// (scripts/test-prep-sre.mjs); promtool/amtool, pytest and the chaos scripts
// re-run when the recorded versions are configured; the OpenTelemetry and k6
// runs were done once and are stored. Kubernetes/OpenShift YAML, Litmus,
// Chaos Mesh, paging tools and vendor APMs are reviewed against docs, not
// executed. Tool basics live in the DevOps, K8s & OpenShift and AI-DevOps
// workbooks. Section and item ids are stored in lesson_progress: never
// rename them.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { slisSlos } from "./slis-slos";
import { errorBudgets } from "./error-budgets";
import { alerting } from "./alerting";
import { observability } from "./observability";
import { incidentResponse } from "./incident-response";
import { postmortems } from "./postmortems";
import { debugging } from "./debugging";
import { reliabilityDesign } from "./reliability-design";
import { capacity } from "./capacity";
import { toilAutomation } from "./toil-automation";
import { chaos } from "./chaos";
import { k8sReliability } from "./k8s-reliability";
import { aiInSre } from "./ai-in-sre";
import { codingRound } from "./coding-round";
import { interviewQuestions } from "./interview-questions";
import { systemDesign } from "./system-design";
import { hrRound } from "./hr-round";
import { studyPlan } from "./study-plan";

export const sre: PrepWorkbook = {
  slug: "sre",
  title: "SRE Interview Prep",
  tagline: "SLOs, burn-rate alerts, incidents, debugging and reliability design, tested on one practice service.",
  summary: "Site reliability engineering as a discipline, for SRE, observability and production-engineering interviews: SLIs and SLOs, error budgets and burn rates, multi-window alerting rules unit-tested with promtool and routed with Alertmanager, observability with Prometheus and an OpenTelemetry Collector, incident response and blameless postmortems, 20 production-debugging scenarios, reliability design (timeouts, retries, circuit breakers, load shedding, multi-region), capacity planning with k6, toil and safe automation, chaos experiments on localhost, Kubernetes and OpenShift reliability and AI in SRE, then a 15-task Python coding round, 35 interview questions, 5 system-design answers, an HR round, a 4-week plan and a 40-question mock test.",
  banner: "The practice service is a fictional payments API and telecom alarm pipeline that runs on your own laptop on 127.0.0.1: made-up payments, no real card data, nothing that talks to a real site. The SLO maths and two service tasks re-run on every build; the promtool and amtool tests, the Python coding round and the chaos scripts re-run when the same versions are installed; the OpenTelemetry trace and the k6 load tests were run once on one laptop and are stored. Chaos and load tests only ever target 127.0.0.1. Kubernetes and OpenShift YAML, Litmus, Chaos Mesh, PagerDuty, Opsgenie and vendor APMs are reviewed against their docs, not executed. No Docker, no paid service.",
  color: "#EC4899",
  domains: ["Tech"],
  roles: ["SRE", "Observability Engineer", "Production Engineer"],
  level: "Intermediate", // the level to START at (hub filter)
  links: [
    { label: "Prometheus lessons", href: "/academies/devops/prometheus" },
    { label: "SLOs and error budgets lessons", href: "/academies/devops/slo-error-budgets" },
    { label: "Incident management lessons", href: "/academies/devops/incident" },
    { label: "High availability and DR lessons", href: "/academies/devops/ha-dr" },
    { label: "Loki lessons", href: "/academies/devops/loki" },
    { label: "ELK Stack lessons", href: "/academies/devops/elk-stack" },
    { label: "OpenTelemetry lessons", href: "/academies/devops/opentelemetry" },
    { label: "Chaos engineering lessons", href: "/academies/devops/chaos-engineering" },
    { label: "Capacity planning lessons", href: "/academies/devops/capacity-planning" },
    { label: "SRE roadmap", href: "/roadmaps/sre-engineer" },
    { label: "DevOps workbook (tool basics)", href: "/prep/devops" },
    { label: "Kubernetes & OpenShift workbook", href: "/prep/k8s-openshift" },
    { label: "AI-DevOps workbook", href: "/prep/ai-devops" },
  ],
  mockTest: { setSlug: "prep-sre-mock", title: "Mock test: 40 questions from SLOs to incidents and reliability design" },
  downloads: [
    { file: "README.md", bytes: 2610, use: "How to run the practice service, its endpoints and the checks" },
    { file: "service.mjs", bytes: 6597, use: "The practice service: payments API and alarm pipeline, Node.js 22 or newer, no dependencies" },
    { file: "slo-math.mjs", bytes: 4192, use: "The SLO and capacity maths the build tasks test (budgets, burn rates, Little's Law)" },
    { file: "slo-rules.yml", bytes: 3623, use: "Prometheus recording rules and multi-window burn-rate alerts (al02)" },
    { file: "alertmanager.yml", bytes: 1812, use: "Alertmanager routes, inhibition and local webhook receivers (al11)" },
    { file: "otelcol.yml", bytes: 1072, use: "OpenTelemetry Collector config: filter, redact, file exporter (ob07)" },
    { file: "fault_proxy.py", bytes: 4680, use: "A localhost-only fault proxy for the chaos tasks (ch05, ch06)" },
  ],
  // Parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "slos", title: "Part 1: Plan, doubts, SLIs and SLOs", sections: ["one-hour-plan", "doubts", "slis-slos"] },
    { slug: "budgets-incidents", title: "Part 2: Error budgets, incident response and postmortems", sections: ["error-budgets", "incident-response", "postmortems"] },
    { slug: "alerting", title: "Part 3: Alerting", sections: ["alerting"] },
    { slug: "observability", title: "Part 4: Observability, AI in SRE and system design", sections: ["observability", "ai-in-sre", "system-design"] },
    { slug: "debugging-chaos", title: "Part 5: Production debugging and chaos", sections: ["debugging", "chaos"] },
    { slug: "design-capacity", title: "Part 6: Reliability design and capacity", sections: ["reliability-design", "capacity"] },
    { slug: "toil-k8s", title: "Part 7: Toil, automation and Kubernetes reliability", sections: ["toil-automation", "k8s-reliability"] },
    { slug: "coding", title: "Part 8: Coding round", sections: ["coding-round"] },
    { slug: "interview", title: "Part 9: Interview questions, HR round and study plan", sections: ["interview-questions", "hr-round", "study-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, slisSlos, errorBudgets, alerting, observability, incidentResponse, postmortems,
    debugging, reliabilityDesign, capacity, toilAutomation, chaos, k8sReliability, aiInSre, codingRound,
    interviewQuestions, systemDesign, hrRound, studyPlan,
  ],
};
