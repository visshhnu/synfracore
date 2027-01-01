// SRE workbook: the 4-week study plan.
import type { PrepSection } from "../types";
import { B, note } from "./sources";

const s = (slug: string, title: string) => `[${title}](${B}/${slug})`;

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "4-week study plan",
  intro: "About 1 hour a day, six days a week: roughly 24 hours in all. The seventh day is for rest or catching up. Every day ends with you saying one answer aloud, as in an interview. Nothing here needs a paid tool, and every run stays on 127.0.0.1.",
  items: [
    note("plan-week-1", { level: "Basic", title: "Week 1: SLIs, SLOs and error budgets", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `${s("one-hour-plan", "One-hour plan")}, ${s("doubts", "Common doubts")}; download the practice files and run \`node service.mjs\``, "Explain what an SRE does in two minutes"],
        ["2", `${s("slis-slos", "SLIs and SLOs")} sl01–sl08 (run sl05)`, "Choose SLIs for the payments API"],
        ["3", "SLIs and SLOs sl09–sl16 (run sl09, sl12)", "Explain why not 100%"],
        ["4", `${s("error-budgets", "Error budgets")} eb01–eb05 (run eb02–eb05)`, "Compute 99.9% over 30 days in minutes"],
        ["5", "Error budgets eb06–eb12", "Describe an error-budget policy"],
        ["6", "Review; redo the runs you got wrong", "Explain burn rate from memory"],
      ] } }] }),
    note("plan-week-2", { level: "Intermediate", title: "Week 2: alerting and observability", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `${s("alerting", "Alerting")} al01–al04 (download promtool; run al04)`, "Derive 14.4 on paper"],
        ["2", "Alerting al05–al08 (run al05–al07)", "Explain why two windows"],
        ["3", "Alerting al09–al16 (download amtool and Alertmanager; run al09, al10)", "Explain grouping and inhibition"],
        ["4", `${s("observability", "Observability")} ob01–ob05`, "Explain metrics, logs and traces with one incident"],
        ["5", "Observability ob06–ob10 (run ob06 with the Collector)", "Explain head vs tail sampling"],
        ["6", "Observability ob11–ob16", "Explain cardinality and its cost"],
      ] } }] }),
    note("plan-week-3", { level: "Intermediate", title: "Week 3: incidents, debugging and design", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `${s("incident-response", "Incident response")} ir01–ir14`, "Walk through the first 15 minutes of a page"],
        ["2", `${s("postmortems", "Postmortems")} pm01–pm10`, "Write the pm06 postmortem in your own words"],
        ["3", `${s("debugging", "Production debugging")} db01–db10 (run db02)`, "Debug a p99 spike aloud"],
        ["4", "Debugging db11–db20 (run db11)", "Use the db20 method on a new scenario"],
        ["5", `${s("reliability-design", "Reliability design")} rd01–rd09 (run rd05)`, "Explain retries, backoff and circuit breakers"],
        ["6", "Reliability design rd10–rd18", "Explain RTO/RPO and canary rollout"],
      ] } }] }),
    note("plan-week-4", { level: "Advanced", title: "Week 4: capacity, toil, chaos, Kubernetes and the mock", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `${s("capacity", "Capacity")} cp01–cp12 (run cp04, cp05; with k6, cp07, cp08 on 127.0.0.1)`, "Size consumers with Little's Law"],
        ["2", `${s("toil-automation", "Toil and automation")} ta01–ta12; ${s("chaos", "Chaos")} ch01–ch08 (run ch05, ch06 on 127.0.0.1)`, "Explain the retry storm with ch05's numbers"],
        ["3", `${s("k8s-reliability", "Kubernetes and OpenShift reliability")} kr01–kr12; ${s("ai-in-sre", "AI in SRE")} ai01–ai06`, "Explain probes and PDBs"],
        ["4", `${s("coding-round", "Coding round")}: five tasks, timed (30 minutes each)`, "Explain your solution and its tests"],
        ["5", `${s("system-design", "System design")} sd01–sd05; ${s("hr-round", "HR round")}`, "Do sd01 aloud in 35 minutes"],
        ["6", `${s("interview-questions", "Interview questions")}; take the [mock test](/practice/prep-sre-mock)`, "Review every wrong answer"],
      ] } }] }),
  ],
};
