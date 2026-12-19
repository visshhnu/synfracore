// Home Health prep workbook. Phase 1: doubts + glossary. Phase 2
// (2026-12-19): every other part of the source README, in the source's
// order. Section and item ids are stored in lesson_progress, so they must
// never be renamed once live.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { glossary } from "./glossary";
import { workflow } from "./workflow";
import { oasis } from "./oasis";
import { planOfCare } from "./plan-of-care";
import { codingRules } from "./coding-rules";
import { sdoh } from "./sdoh";
import { oasisItems } from "./oasis-items";
import { practiceCharts } from "./practice-charts";
import { oasisPdgmQuestions } from "./oasis-pdgm-questions";
import { hrRound } from "./hr-round";
import { interviewQuestions } from "./interview-questions";
import { companyRound } from "./company-round";
import { studyPlan } from "./study-plan";

export const homeHealth: PrepWorkbook = {
  slug: "home-health",
  title: "Home Health Coding Interview Prep",
  summary: "OASIS, plan of care (CMS-485) and ICD-10-CM coding for US home health coder interviews: 15 coding rules, SDOH, 10 OASIS item cards, 10 practice charts with answer keys, 44 interview questions, the HR round and a 40-question mock test.",
  banner: "Fictional patients. Not yet reviewed by a certified coder. Rules, forms and codes change: check the current CMS and ICD-10-CM sources before you rely on a fact.",
  color: "#F43F5E",
  healthcare: true, // ICD-10-CM + SDOH checks (check:prep)
  links: [
    { label: "Home Health Coding lessons", href: "/academies/healthcare/home-health-coding" },
    { label: "Healthcare coder roadmap", href: "/roadmaps/healthcare-coder" },
    { label: "EMR practice cases", href: "/emr-practice" },
    { label: "Interview questions", href: "/interview/home-health-coder" },
  ],
  mockTest: { setSlug: "prep-home-health-mock", title: "Mock test: 40 questions on OASIS, POC, SDOH, coding and PDGM" },
  sections: [
    oneHourPlan, doubts, glossary, workflow, oasis, planOfCare, codingRules, sdoh,
    oasisItems, practiceCharts, oasisPdgmQuestions, hrRound, interviewQuestions, companyRound, studyPlan,
  ],
};
