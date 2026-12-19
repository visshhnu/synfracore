// MIS — "Senior round" (3 notes: how to answer, KPI definitions, tell me about yourself).
// Converted 2026-12-19 from docs/source-material/prep-workbooks/mis/build/content_rest.py (SENIOR_INTRO);
// this file is now the source (the build/*.py files are history).
import type { PrepSection } from "../types";
import { authorReviewed, sourceChecked, irdaiHealth, V } from "./sources";

export const seniorRound: PrepSection = {
  slug: "senior-round",
  title: "Senior round: KPIs and your story",
  intro: "What a senior MIS panel judges, the exact KPI definitions for insurance / TPA MIS, and a 60-second \"tell me about yourself\" to adapt.",
  items: [
    {
      id: "senior-how",
      type: "note",
      level: "Basic",
      tags: ["senior"],
      title: "How a senior MIS panel judges you",
      body: [
        {
          md: "At a senior / manager level the panel checks **judgement**: definitions, accuracy, automation, controls, communication and people. Answer with a structure: **Situation → What I did → Tools → Result (number)**. Use your real work and real numbers.",
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "kpi-definitions",
      type: "note",
      level: "Intermediate",
      tags: ["senior", "kpi", "irdai"],
      title: "Insurance / TPA MIS KPIs — know the exact definition",
      body: [
        {
          table: {
            columns: ["KPI", "Definition (state the formula)"],
            rows: [
              [
                "TAT",
                "Closed date − received date (state start/stop points: intimation? last document received?). Report average AND % within SLA; median for skewed data.",
              ],
              [
                "SLA compliance %",
                "Claims closed within SLA ÷ claims closed. Regulatory context: IRDAI's Master Circular on Health Insurance (29 May 2024) requires insurers to decide cashless authorisation within 1 hour and final discharge authorisation within 3 hours of the hospital's request.",
              ],
              [
                "Settlement ratio",
                "Claims settled ÷ claims closed (settled + rejected) in the period — define whether by count or amount.",
              ],
              ["Repudiation (rejection) ratio", "Claims rejected ÷ claims closed; analyse by reason."],
              [
                "ICR (Incurred Claim Ratio)",
                "Incurred claims ÷ earned premium. Incurred = paid + outstanding (+ IBNR from actuarial). >100% means the policy pays out more than it earns — PSU group health books often run high.",
              ],
              [
                "Outstanding / pending ageing",
                "Open claims as on date, bucketed by days since receipt (0–7, 8–15, 16–30, 31+).",
              ],
              ["Average claim size", "Settled amount ÷ settled claims (by diagnosis, hospital, policy)."],
              ["Cashless share", "Cashless claims ÷ total claims."],
              [
                "Productivity",
                "Claims closed per processor per working day; quality = first-time-right %, re-open %, query ratio.",
              ],
              ["Disallowance %", "(Claimed − approved) ÷ claimed — shows deductions."],
            ],
          },
        },
      ],
      sources: [irdaiHealth],
      volatile: V,
      verification: sourceChecked("IRDAI timelines read in the Master Circular on Health Insurance Business (29 May 2024): cashless decision within one hour, final discharge authorisation within three hours. The KPI formulas are standard definitions."),
    },
    {
      id: "tell-me-about-yourself",
      type: "note",
      level: "Basic",
      tags: ["senior", "hr"],
      title: "\"Tell me about yourself\": a 60-second version to adapt",
      body: [
        {
          md: "A generic sample, not a real person. Replace every claim with your own roles, years, tools and numbers.",
        },
        {
          md: "> \"I'm a Senior MIS Executive with 5+ years in health-insurance and operations reporting. In my current role I own the daily MIS: I create and maintain the MIS templates the team uses every day, and I prepare client reports on daily, monthly, quarterly, half-yearly and financial-year cycles. I track TAT, SLA, ICR and productivity, and I automated our recurring reports with Excel Macros and VBA, so reports that took hours now run in one click. I use SQL to pull and validate data and reconcile every output before it goes out. Earlier I built performance dashboards and management decks and cut report preparation time with reusable templates. I'm now strengthening Power BI and Python to move reporting from Excel files to automated, refreshable dashboards.\"",
        },
      ],
      sources: [],
      verification: authorReviewed("A generic sample answer; no real person's details."),
    },
  ],
};
