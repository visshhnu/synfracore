// Senior platform workbook: the one-hour plan and how to use the workbook.
import type { PrepSection } from "../types";
import { B, DL, note } from "./sources";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "One-hour plan",
  intro: `Interview tomorrow? Use this page. More time? Start the [6-week plan](${B}/six-week-plan) and come back here the evening before each loop.`,
  items: [
    note("plan-1h", { level: "Basic", title: "One hour before a senior loop, and how this workbook works", tags: ["plan", "setup"],
      body: [
        { table: { columns: ["Minutes", "Do this", "Where"], rows: [
          ["0–10", "Say your 90-second introduction aloud twice, then one project story with what you did (not the team)", `[How to speak](${B}/how-to-speak): sp01, sp05`],
          ["10–25", "One timed coding task you have not done: say the plan first, write it, run the tests", `[Python coding](${B}/coding-python): py11, or [py21](${B}/coding-python-advanced)`],
          ["25–40", "One design scenario against the six steps, then score yourself with the rubric", `[Design](${B}/design): ds01–ds07, then ds08 or ds10`],
          ["40–50", "Read your own resume as an interviewer: for each line, the three probes and your honest answer", `[Resume deep dive](${B}/resume): rs01, rs03, rs20`],
          ["50–60", "Read the job description with the decoder, and write the three questions you will ask them", `[The senior loop](${B}/senior-loop): lp03; [Job search](${B}/job-search): js05`],
        ] } },
        { md: "**Who this is for.** Engineers with roughly 8 to 15 years in DevOps, platform, OpenShift or cloud work, aiming at senior, lead or staff-level platform roles. It assumes you know the tools; it trains the three places experienced people most often fail: live coding, design rounds, and resume deep dives. Tool basics are in the DevOps, Kubernetes & OpenShift, Cloud and SRE workbooks, linked from each section." },
        { md: `**What you need.** Python 3.10 or newer with \`pip install pytest\`; a Linux shell with bash, awk, sed, grep and jq (WSL works on Windows); a free Red Hat Developer Sandbox account for the OpenShift labs. No Docker, no paid service, no cloud account needed. The [downloads](${DL}/README.md) hold every coding task as a starter file with the same tests.` },
        { md: "**How to read the labels.** \"Run by the SynfraCore team on … (date)\" means the output shown came from running that exact file: Python tasks with pytest, shell tasks on Linux. \"Reviewed against … docs, not executed\" (the OpenShift labs) means the commands were checked against the official docs on that date, and the output is marked \"Example output\". Design, resume and behavioural answers are coaching, scored against the rubric on the page. Every company and scenario is fictional." },
      ] }),
  ],
};
