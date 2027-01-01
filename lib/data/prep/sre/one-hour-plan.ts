// SRE workbook: the one-hour plan and the practice setup (offline: no Docker,
// no paid service, 127.0.0.1 only).
import type { PrepSection } from "../types";
import { B, DL, note } from "./sources";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "One-hour plan",
  intro: `Interview tomorrow? Use this page. More time? Start with the [4-week plan](${B}/study-plan) and come back here the evening before.`,
  items: [
    note("plan-1h", {
      level: "Basic", title: "One hour before the interview, and the practice setup", tags: ["plan", "setup"],
      body: [
        { table: { columns: ["Minutes", "Do this", "Where"], rows: [
          ["0–10", "Say your introduction and one incident you handled (what you saw first, what you did, what changed after), twice", `[HR round](${B}/hr-round): h01, h03`],
          ["10–20", "Pick SLIs for the payments API from a user journey, then set an SLO and say what the error budget is in minutes and in requests", `[SLIs and SLOs](${B}/slis-slos): sl02, sl05; [Error budgets](${B}/error-budgets): eb02, eb03`],
          ["20–30", "Explain burn rate and the two-window page (14.4x over 1 hour and 5 minutes) and why it beats \"error rate > 1%\"", `[Alerting](${B}/alerting): al03, al04, al06`],
          ["30–40", "Run an incident's first 15 minutes out loud: roles, severity, first update, mitigate before you root-cause", `[Incident response](${B}/incident-response): ir05, ir06`],
          ["40–50", "Walk through a latency spike and a retry storm: what you check first and the fix", `[Production debugging](${B}/debugging): db01, db08; [Reliability design](${B}/reliability-design): rd04`],
          ["50–60", "Design monitoring and SLOs for the payments API on a whiteboard, then one coding task (a retry wrapper or a rate limiter)", `[System design](${B}/system-design): sd01; [Coding round](${B}/coding-round): cr05, cr06`],
        ] } },
        { md: `**The practice service.** Download the [practice files](${DL}/README.md): \`service.mjs\` is a fictional **payments API** (\`POST /api/pay\`) and a fictional **telecom alarm pipeline** (\`POST /api/alarms\` into an in-memory queue with a consumer), with \`/healthz\`, \`/readyz\` and a Prometheus \`/metrics\` endpoint. Node.js 22 or newer, no dependencies: \`node service.mjs\`, then http://127.0.0.1:3400/metrics. \`POST /admin/ledger {"up": false}\` takes its one dependency down, so you can watch a partial outage. All data is synthetic and in memory.` },
        { md: "**The other practice files:** `slo-math.mjs` (every SLO, budget, burn-rate and queueing number in this workbook comes from these functions in a test), `slo-rules.yml` (Prometheus recording rules and burn-rate alerts), `alertmanager.yml` (routing and inhibition, local webhooks only), `otelcol.yml` (an OpenTelemetry Collector pipeline) and `fault_proxy.py` (adds latency, errors or an outage in front of the service, for the chaos tasks)." },
        { md: "**What you need:** Node.js 22 or newer for most tasks. Python 3.10 or newer with `pip install pytest` for the coding round; the chaos scripts need only the standard library. promtool and amtool are single binaries from the Prometheus and Alertmanager release pages; k6 and otelcol-contrib are single binaries too. No Docker, no cloud account, no paid service. Kubernetes and OpenShift YAML, LitmusChaos, Chaos Mesh, PagerDuty and vendor APM tools are explained and reviewed against their docs but were not run here." },
        { md: "**Safety.** Every chaos and load task in this workbook runs against 127.0.0.1 only. The fault proxy refuses a target that is not on your machine, and the k6 scripts refuse a base URL that is not localhost. Never inject faults into, or load-test, a system you do not own or have written permission to test." },
        { md: "**How to read the labels.** \"Run by the SynfraCore team on … (date)\" means the output on the page came from running that exact file. Node.js tests re-run on every site build; promtool, amtool, pytest and chaos scripts re-run when the same versions are installed; the OpenTelemetry and k6 runs were done once on one laptop. \"Reviewed against … docs, not executed\" means the code was read against the official page on the date shown. Tool versions and product facts change: each shows the date it was last checked." },
      ],
    }),
  ],
};
