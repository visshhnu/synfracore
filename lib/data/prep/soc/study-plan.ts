// SOC workbook: the 3-week study plan.
import type { PrepSection } from "../types";
import { note } from "./sources";

const B = "/prep/soc";

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "3-week study plan",
  intro: "About 1.5 hours a day, six days a week, roughly 25 hours in all. The seventh day is for rest or catching up. Every day ends with you saying an answer aloud, as in an interview.",
  items: [
    note("plan-week-1", { level: "Basic", title: "Week 1: foundations and reading logs", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[One-hour plan](${B}/one-hour-plan) setup, [Common doubts](${B}/doubts), [Foundations](${B}/foundations) f01–f05`, "Explain event, alert and incident with one example each"],
        ["2", "Foundations f06–f10; download the practice files", "Name the log source that answers each of the five questions"],
        ["3", `[Logs](${B}/logs) l01–l06 (run l03, l04, l06)`, "Tell the SSH break-in story from the log lines"],
        ["4", "Logs l07–l10 (run l08, l09, l10)", "Explain 4625 SubStatus codes and the 4720 → 4732 → 1102 chain"],
        ["5", "Logs l11–l16 (run them all)", "Explain why impossible travel needs context"],
        ["6", `[Triage](${B}/triage) tr01–tr06 (run tr04)`, "Triage one alert aloud with the six questions"],
      ] } }] }),
    note("plan-week-2", { level: "Intermediate", title: "Week 2: SIEM, response, endpoint and network", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", "Triage tr07–tr12 (run tr08)", "Rank the night's alerts and justify the top two"],
        ["2", `[SIEM and queries](${B}/siem) sq01–sq08`, "Write the spray query in KQL from memory"],
        ["3", "SIEM sq09–sq16 (try sigma-cli on one rule)", "Explain what a Sigma pipeline is for"],
        ["4", `[Incident response](${B}/incident-response) ir01–ir07 (run ir05, ir07)`, "Your first 30 minutes on a confirmed incident"],
        ["5", "Incident response ir08–ir14", "Present the main incident's scope and containment plan"],
        ["6", `[Endpoint and network](${B}/endpoint-network) en01–en12 (run en03, en06, en09)`, "Walk through the workstation beacon end to end"],
      ] } }] }),
    note("plan-week-3", { level: "Intermediate", title: "Week 3: email, cloud, intel, compliance and the interview", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[Phishing](${B}/phishing) pe01–pe10 (run pe03)`, "Explain why message 3 passes DMARC and is still phishing"],
        ["2", `[Cloud monitoring](${B}/cloud-monitoring) cm01–cm12 (run cm03, cm06, cm09)`, "Respond to a leaked access key, step by step"],
        ["3", `[Threat intel](${B}/threat-intel) and [Compliance](${B}/compliance) (run ti02, ti04)`, "Explain the v19 ATT&CK split and CERT-In's 6-hour rule"],
        ["4", `[Troubleshooting](${B}/troubleshooting) t01–t15 (run t05)`, "Two troubleshooting stories with the method"],
        ["5", `[Interview questions](${B}/interview-questions) q01–q35, aloud`, "Record yourself on five; fix the weakest"],
        ["6", `[HR round](${B}/hr-round), then the [mock test](/practice/prep-soc-mock)`, "Review every wrong answer's section"],
      ] } }] }),
  ],
};
