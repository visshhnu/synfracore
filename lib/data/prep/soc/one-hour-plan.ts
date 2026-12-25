// SOC workbook: the one-hour plan and the practice setup (no SIEM, no cloud
// account, no Docker: Python 3 or bash on the downloadable practice files).
import type { PrepSection } from "../types";
import { note } from "./sources";

const B = "/prep/soc";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "One-hour plan",
  intro: "Interview tomorrow? Use this page. More time? Start with the [3-week plan](/prep/soc/study-plan) and come back here the evening before.",
  items: [
    note("plan-1h", {
      level: "Basic", title: "One hour before the interview, and the practice setup", tags: ["plan", "setup"],
      body: [
        { table: { columns: ["Minutes", "Do this", "Where"], rows: [
          ["0–10", "Say your introduction and one investigation story aloud, twice", `[HR round](${B}/hr-round): h01, h03`],
          ["10–20", "Alert, event, incident; true and false positive; the SOC tiers", `[Foundations](${B}/foundations): f01, f03, f05`],
          ["20–30", "Read one log line aloud: 4625 with its SubStatus, then an SSH success after failures", `[Logs](${B}/logs): l07, l08, l04`],
          ["30–40", "Triage one alert out loud: enrich, scope, decide, write the note", `[Triage](${B}/triage): tr01, tr04, tr10`],
          ["40–50", "The incident response life cycle and your first 30 minutes on a real incident", `[Incident response](${B}/incident-response): ir01, ir03`],
          ["50–60", "One troubleshooting scenario, then two questions for the interviewer", `[Troubleshooting](${B}/troubleshooting): t01; [HR round](${B}/hr-round): h08`],
        ] } },
        { md: "**The practice setup.** Download the [practice files](/downloads/prep/soc/README.md) into one folder. They are one synthetic night at **SynfraCore**, a fictional company: Linux and Windows logs, proxy, DNS and firewall logs, AWS CloudTrail, Entra ID sign-ins, email headers, a Kubernetes audit log, an EDR heartbeat file, a tiny packet capture, an asset list, a change log and an indicator feed. Every address is from the documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24) and every domain is example.com or example.net, so nothing points at a real system." },
        { md: "**What you need:** Python 3 (standard library only) for most tasks, and a bash shell with grep, awk and sort for three of them (Linux, macOS, WSL or Git Bash). No SIEM, cloud account, Docker or paid tool. Every task marked \"re-run on every build\" prints exactly the output shown, because this site runs it on every build against the same files." },
        { md: "**Queries for a SIEM** (Splunk SPL, Microsoft KQL, Elastic ES|QL) are marked \"Reviewed against the docs, not executed\": read them, and practise them in a free trial or a lab you are allowed to use. **Sigma rules** were checked and converted with sigma-cli; they were not run in a SIEM either.\n\n**Blue team only.** This workbook teaches you to detect, triage, investigate, contain and report. When it names an attack, it shows what the attack looks like in logs and how to respond, never how to perform it. Practise only on these files or on systems you own or are allowed to monitor." },
      ],
    }),
  ],
};
