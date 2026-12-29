// PREP17 (2026-12-29): Risk Adjustment (HCC) & E/M Coding Interview Prep.
// Healthcare content: FULL review in two steps — the tech lead reviews every
// item, then a working coder (credential BCHH-C; the owner holds the name
// and consent outside the repo) signs off. Until then the workbook is
// `status: "review"`: its pages build (noindex) but it is listed and linked
// nowhere (lib/data/prep/visibility.ts; test:prep-hcc-em). LAUNCH = delete
// the `status` line here, in lib/data/practice/sets/prep-hcc-em-mock.ts and
// in the hcc-em-coder path (lib/data/paths/index.ts), after the sign-off is
// recorded in `reviews` below. Section and item ids are stored in
// lesson_progress: never rename them once live.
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
  status: "review", // hidden until the coder sign-off (see the header)
  title: "Risk Adjustment (HCC) & E/M Coding Interview Prep",
  tagline: "CMS-HCC V28, MEAT, compliant queries and office E/M levels for coder interviews.",
  summary: "Risk adjustment (CMS-HCC V28, and how HHS-HCC differs) and office E/M levelling for US professional coder interviews: ICD-10-CM FY 2027 rules that change a risk score, MEAT and non-leading queries, audits and the False Claims Act, the 2027 G2211-to-B1 change, 15 synthetic charts, 35 interview questions and a 40-question mock test.",
  banner: "Synthetic patients. {review} Codes, models and payment rules change: check the current CMS, CDC and CPT sources before you rely on a fact. Not clinical advice.",
  reviewPending: "Not yet reviewed by a certified coder.",
  reviews: [], // none yet: role + credential + date + scope only, never a name
  color: "#F43F5E",
  domains: ["Healthcare"],
  roles: ["Risk Adjustment Coder", "HCC Coder", "E/M Coder"],
  level: "Intermediate",
  healthcare: true,
  links: [
    { label: "Home Health workbook (shared ICD-10-CM rules)", href: "/prep/home-health" },
    { label: "ICD-10-CM lessons", href: "/academies/healthcare/icd-10-cm" },
    { label: "CPT lessons", href: "/academies/healthcare/cpt" },
    { label: "Learning path (in review)", href: "/paths/hcc-em-coder" },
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
