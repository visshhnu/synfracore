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
  tagline: "OASIS, plan of care and ICD-10-CM coding for US home health coder interviews.",
  summary: "OASIS, plan of care (CMS-485) and ICD-10-CM coding for US home health coder interviews: 15 coding rules, SDOH, 10 OASIS item cards, 10 practice charts with answer keys, 44 interview questions, the HR round and a 40-question mock test.",
  banner: "Fictional patients. {review} Rules, forms and codes change: check the current CMS and ICD-10-CM sources before you rely on a fact.",
  // Shown in place of {review} until an expert review covers the page (Phase 7).
  reviewPending: "Not yet reviewed by a certified coder.",
  reviews: [], // none yet: the owner keeps reviewer names and consent outside the repo
  color: "#F43F5E",
  domains: ["Healthcare"],
  roles: ["Home Health Coder", "Medical Coder"],
  level: "Intermediate", // the level to START at (hub filter)
  healthcare: true, // ICD-10-CM + SDOH checks (check:prep)
  links: [
    { label: "Home Health Coding lessons", href: "/academies/healthcare/home-health-coding" },
    { label: "Healthcare coder roadmap", href: "/roadmaps/healthcare-coder" },
    { label: "EMR practice cases", href: "/emr-practice" },
    { label: "Interview questions", href: "/interview/home-health-coder" },
    // PREP17: hidden by visibleLinks() while hcc-em is in coder review.
    { label: "Risk adjustment & E/M workbook", href: "/prep/hcc-em" },
  ],
  mockTest: { setSlug: "prep-home-health-mock", title: "Mock test: 40 questions on OASIS, POC, SDOH, coding and PDGM" },
  // Print view split by part (2026-12-19): the one-page print was 599 KB,
  // the heaviest page on the site. Parts follow the section order; item ids
  // and ticks are unchanged (check:prep: each section in exactly one part).
  printParts: [
    { slug: "basics", title: "Part 1: Plan, doubts, glossary, workflow, OASIS and plan of care", sections: ["one-hour-plan", "doubts", "glossary", "workflow", "oasis", "plan-of-care"] },
    { slug: "coding", title: "Part 2: Coding rules, SDOH and OASIS item cards", sections: ["coding-rules", "sdoh", "oasis-items"] },
    { slug: "practice-charts", title: "Part 3: Practice charts with answer keys", sections: ["practice-charts"] },
    { slug: "interview", title: "Part 4: Interview questions, HR and company rounds, study plan", sections: ["oasis-pdgm-questions", "hr-round", "interview-questions", "company-round", "study-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, glossary, workflow, oasis, planOfCare, codingRules, sdoh,
    oasisItems, practiceCharts, oasisPdgmQuestions, hrRound, interviewQuestions, companyRound, studyPlan,
  ],
};
