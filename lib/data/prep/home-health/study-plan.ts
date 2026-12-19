// Home Health — "Two-week study plan". Converted from
// docs/source-material/prep-workbooks/home-health/build/content_hh.py
// (PLAN), 2026-12-19; this file is now the source. Links point at the
// workbook's own sections and the mock test.
import type { PrepSection } from "../types";
import { authorReviewed } from "./sources";

const HH = "/prep/home-health";
const PLAN = authorReviewed("Study plan; no facts.");

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "Two-week study plan",
  intro: "Tick a week when you have done every task in it.",
  items: [
    {
      id: "plan-week-1", type: "note", level: "Basic", tags: ["plan"],
      title: "Week 1 — Rules + OASIS",
      body: [{
        md: [
          `- Read the [15 coding rules](${HH}/coding-rules); write one example code for each.`,
          `- OASIS: learn the [time points and the sections table](${HH}/oasis); read the OASIS-E2 manual chapter for M1021/M1023.`,
          `- Do [charts C01–C05](${HH}/practice-charts) without looking; score yourself.`,
          `- Learn the 8 PDGM functional items by heart (M1800–M1860 and M1033).`,
        ].join("\n"),
      }],
      sources: [], verification: PLAN,
    },
    {
      id: "plan-week-2", type: "note", level: "Basic", tags: ["plan"],
      title: "Week 2 — POC + review cases",
      body: [{
        md: [
          `- Learn the [485 locator table and the date rules](${HH}/plan-of-care) (60-day period, F2F).`,
          `- Do [charts C06–C10](${HH}/practice-charts); write findings the way a QA reviewer would.`,
          `- Prepare "Tell me about yourself" and two STAR stories (a query you raised, a QA error you fixed): see the [HR round](${HH}/hr-round).`,
          `- Take the [mock test](/practice/prep-home-health-mock) twice; revise every wrong answer.`,
        ].join("\n"),
      }],
      sources: [], verification: PLAN,
    },
  ],
};
