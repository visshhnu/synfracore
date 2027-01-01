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
  // Role + credential + date + scope only; the owner keeps the reviewer's
  // name and consent outside the repo. Owner record (2027-01-01): working
  // home health coder, BCHH-C; scope: the 40 items marked needs-verification
  // (listed below); the reviewer read the full scope and approved it. Those
  // items keep needs-verification and their "could not be read" note: the
  // review does not stand in for the primary source (PREP17 launch). The rest of the workbook is not covered, so its pages keep
  // the reviewPending sentence.
  reviews: [
    {
      role: "home health coder",
      credential: "BCHH-C",
      date: "2027-01-01",
      items: ["db05", "db07", "gl-process", "oasis-sections", "oasis-e2-changes", "pdgm-one-page", "poc-locators", "r01", "r14", "sdoh-item-table", "oi01", "oi02", "oi03", "oi04", "oi05", "oi06", "oi07", "oi08", "oi09", "oi10", "op04", "op05", "op06", "op07", "op08", "op09", "op10", "op11", "op13", "op14", "op20", "iv02", "iv03", "iv04", "iv05", "iv06", "iv14", "iv15", "iv16", "company-basics"],
    },
  ],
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
    // PREP17: shown since the hcc-em launch (2027-01-01).
    { label: "Risk adjustment & E/M workbook", href: "/prep/hcc-em" },
    { label: "Risk adjustment coder roadmap", href: "/roadmaps/risk-adjustment-coder" },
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
