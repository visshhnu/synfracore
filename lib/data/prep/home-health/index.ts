// Home Health prep workbook. Phase 1 pilot: doubts + glossary. The other
// sections (OASIS, POC, coding rules, SDOH, item cards, practice charts,
// Q&A, HR, mock test, plan) arrive in Phase 2.
import type { PrepWorkbook } from "../types";
import { doubts } from "./doubts";
import { glossary } from "./glossary";

export const homeHealth: PrepWorkbook = {
  slug: "home-health",
  title: "Home Health Coding Interview Prep",
  summary: "OASIS, plan of care and ICD-10-CM coding for US home health coder interviews: doubts answered and a 55-term glossary.",
  banner: "All patients, companies and people in this workbook are fictional. Rules, forms and codes change: check the current CMS and ICD-10-CM sources before you rely on a fact.",
  color: "#F43F5E",
  links: [
    { label: "Home Health Coding lessons", href: "/academies/healthcare/home-health-coding" },
    { label: "Healthcare coder roadmap", href: "/roadmaps/healthcare-coder" },
    { label: "EMR practice cases", href: "/emr-practice" },
    { label: "Interview questions", href: "/interview/home-health-coder" },
  ],
  sections: [doubts, glossary],
};
