// PREP17 (2026-12-29): Risk Adjustment (HCC) & E/M Coding Interview Prep.
// Healthcare content: FULL review in two steps — the tech lead reviewed every
// item, then a working coder (credential BCHH-C; the owner holds the name
// and consent outside the repo) reviewed the workbook. LAUNCHED 2027-01-01
// (PREP17 launch): the `status: "review"` lines were deleted here, in
// lib/data/practice/sets/prep-hcc-em-mock.ts and in the hcc-em-coder path
// (lib/data/paths/index.ts), in one commit; test:prep-hcc-em checks all
// three launched together. The record in `reviews` is a GENERAL review: the
// reviewer read the material and approved it; it is not an item-by-item
// sign-off. Items marked needs-verification keep that status and their
// "could not be read" note: the review does not stand in for the primary
// source. Section and item ids are stored in lesson_progress: never rename
// them.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { icd10Risk } from "./icd10-risk";
import { raBasics } from "./ra-basics";
import { v28Py2027 } from "./v28-py2027";
import { documentation } from "./documentation";
import { audits } from "./audits";
import { emFoundations } from "./em-foundations";
import { emPractice } from "./em-practice";
import { charts } from "./charts";
import { charts2 } from "./charts-2";
import { toolsAi } from "./tools-ai";
import { interviewQuestions } from "./interview-questions";
import { codingTests } from "./coding-tests";
import { hrRound } from "./hr-round";
import { studyPlan } from "./study-plan";

export const hccEm: PrepWorkbook = {
  slug: "hcc-em",
  title: "Risk Adjustment (HCC) & E/M Coding Interview Prep",
  tagline: "CMS-HCC V28, MEAT, compliant queries and office E/M levels for coder interviews.",
  summary: "Risk adjustment (CMS-HCC V28, and how HHS-HCC differs) and office E/M levelling for US professional coder interviews: ICD-10-CM FY 2027 rules that change a risk score, MEAT and non-leading queries, audits and the False Claims Act, the 2027 G2211-to-B1 change, 15 synthetic charts, 35 interview questions and a 40-question mock test.",
  banner: "Synthetic patients. {review} Codes, models and payment rules change: check the current CMS, CDC and CPT sources before you rely on a fact. Not clinical advice.",
  reviewPending: "Not yet reviewed by a certified coder.",
  // Role + credential + date + scope only, never a name. Owner record
  // (2027-01-01): working home health coder, BCHH-C; scope: this whole
  // workbook; a general review, not an item-by-item sign-off.
  reviews: [
    {
      role: "home health coder",
      credential: "BCHH-C",
      date: "2027-01-01",
      sections: ["one-hour-plan", "doubts", "icd10-risk", "ra-basics", "v28-py2027", "documentation", "audits", "em-foundations", "em-practice", "charts", "charts-2", "tools-ai", "interview-questions", "coding-tests", "hr-round", "study-plan"],
    },
  ],
  color: "#F43F5E",
  domains: ["Healthcare"],
  roles: ["Risk Adjustment Coder", "HCC Coder", "E/M Coder"],
  level: "Intermediate",
  healthcare: true,
  links: [
    { label: "Home Health workbook (shared ICD-10-CM rules)", href: "/prep/home-health" },
    { label: "ICD-10-CM lessons", href: "/academies/healthcare/icd-10-cm" },
    { label: "CPT lessons", href: "/academies/healthcare/cpt" },
    { label: "Learning path", href: "/paths/hcc-em-coder" },
    { label: "Risk adjustment coder roadmap", href: "/roadmaps/risk-adjustment-coder" },
  ],
  mockTest: { setSlug: "prep-hcc-em-mock", title: "Mock test: 40 questions on ICD-10-CM, risk adjustment, compliance and E/M" },
  printParts: [
    { slug: "coding", title: "Part 1: Plan, doubts, ICD-10-CM and risk adjustment basics", sections: ["one-hour-plan", "doubts", "icd10-risk", "ra-basics"] },
    { slug: "hcc-compliance", title: "Part 2: V28, documentation and audits", sections: ["v28-py2027", "documentation", "audits"] },
    { slug: "em", title: "Part 3: E/M foundations and practice", sections: ["em-foundations", "em-practice"] },
    { slug: "charts", title: "Part 4: Chart scenarios", sections: ["charts", "charts-2"] },
    { slug: "interview", title: "Part 5: Tools, interview, tests, HR and study plan", sections: ["tools-ai", "interview-questions", "coding-tests", "hr-round", "study-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, icd10Risk, raBasics, v28Py2027, documentation, audits,
    emFoundations, emPractice, charts, charts2, toolsAi, interviewQuestions, codingTests, hrRound, studyPlan,
  ],
};
