// PREP17 — "4-week plan" (4 items, one per week).
import type { PrepSection } from "../types";
import { REVIEWED } from "./common";

const week = (id: string, n: number, title: string, md: string) => ({
  id, type: "note" as const, level: "Basic" as const, tags: ["plan"], title: `Week ${n}: ${title}`,
  body: [{ md }], sources: [], verification: REVIEWED,
});

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "4-week plan",
  intro: "About an hour a day for four weeks. Tick each week when done.",
  items: [
    week("s01", 1, "ICD-10-CM for risk adjustment", "- Days 1–2: [Your doubts answered](/prep/hcc-em/doubts) and the shared rules in the [Home Health workbook](/prep/home-health/coding-rules).\n- Days 3–5: [ICD-10-CM for risk adjustment](/prep/hcc-em/icd10-risk), one item per sitting, checking each code in the FY 2027 Tabular.\n- Days 6–7: charts c01–c05 (codes only)."),
    week("s02", 2, "Risk adjustment, V28 and documentation", "- Days 1–2: [Risk adjustment basics](/prep/hcc-em/ra-basics).\n- Day 3: [V28 and PY2027](/prep/hcc-em/v28-py2027) — read the CMS Rate Announcement yourself.\n- Days 4–5: [Documentation support](/prep/hcc-em/documentation): write three non-leading queries.\n- Days 6–7: [Audits and compliance](/prep/hcc-em/audits); say the \"raise the RAF\" answer aloud."),
    week("s03", 3, "E/M", "- Days 1–3: [E/M foundations](/prep/hcc-em/em-foundations).\n- Days 4–5: [E/M in practice](/prep/hcc-em/em-practice), including the 2027 B1 change.\n- Days 6–7: level charts c06–c15."),
    week("s04", 4, "Interview", "- Days 1–3: [Interview Q&A](/prep/hcc-em/interview-questions), five a day, aloud.\n- Day 4: [Coding tests](/prep/hcc-em/coding-tests) timed run.\n- Day 5: [HR / manager round](/prep/hcc-em/hr-round).\n- Days 6–7: the mock test, twice; re-read every item you got wrong."),
  ],
};
