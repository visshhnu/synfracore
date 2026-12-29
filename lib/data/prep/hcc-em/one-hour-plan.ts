// PREP17 — "One-hour plan" (1 item).
import type { PrepSection } from "../types";
import { REVIEWED } from "./common";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "One-hour plan",
  intro: "Interview tomorrow? Spend one hour like this.",
  items: [
    {
      id: "p01", type: "note", level: "Basic", tags: ["plan"],
      title: "If you only have one hour",
      body: [
        { table: { columns: ["Minutes", "Do this", "Where"], rows: [
          ["0–10", "Say aloud: what risk adjustment is, why the RAF score matters, and **MEAT**.", "[Risk adjustment basics](/prep/hcc-em/ra-basics), [Documentation support](/prep/hcc-em/documentation)"],
          ["10–20", "V28 in one minute: what changed from V24 and why some codes no longer count.", "[V28 and PY2027](/prep/hcc-em/v28-py2027)"],
          ["20–35", "Level three office visits with the 2-of-3 MDM rule, then one by time.", "[E/M foundations](/prep/hcc-em/em-foundations), charts c04 and c08 in [Chart scenarios 1–8](/prep/hcc-em/charts), c14 in [Chart scenarios 9–15](/prep/hcc-em/charts-2)"],
          ["35–45", "Rehearse the \"raise the RAF\" answer: what is compliant and what is fraud.", "[Audits and compliance](/prep/hcc-em/audits)"],
          ["45–55", "Answer five interview questions aloud, in our-team-we style.", "[Interview Q&A](/prep/hcc-em/interview-questions)"],
          ["55–60", "Two lines for HR: why this role, and your accuracy and productivity numbers.", "[HR / manager round](/prep/hcc-em/hr-round)"],
        ] } },
        { md: "Shared ICD-10-CM conventions (sequencing, \"code first\", laterality) are in the [Home Health workbook](/prep/home-health/coding-rules): this workbook does not repeat them." },
      ],
      sources: [], verification: REVIEWED,
    },
  ],
};
