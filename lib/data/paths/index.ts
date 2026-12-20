// Phase 8: the learning paths. Existing content only — see types.ts.
import type { LearningPath } from "./types";

export const learningPaths: LearningPath[] = [
  {
    slug: "mis-executive",
    role: "MIS Executive",
    summary: "From Excel and SQL lessons to the MIS and Excel & VBA interview workbooks, then both mock tests.",
    color: "#0EA5E9",
    roadmap: "mis-executive",
    steps: [
      { kind: "lessons", title: "MIS orientation", academy: "data", technology: "mis-overview", sections: ["overview"] },
      { kind: "lessons", title: "Excel for MIS", academy: "data", technology: "excel", sections: ["fundamentals", "intermediate", "advanced"] },
      { kind: "lessons", title: "SQL for MIS", academy: "data", technology: "sql", sections: ["fundamentals", "intermediate", "advanced"] },
      { kind: "lessons", title: "The MIS executive role", academy: "data", technology: "mis-executive", sections: ["fundamentals", "intermediate", "labs"] },
      { kind: "prep", title: "MIS workbook: start here and SQL tasks", workbook: "mis", part: "sql" },
      { kind: "prep", title: "MIS workbook: advanced SQL and SQL questions", workbook: "mis", part: "sql-advanced" },
      { kind: "prep", title: "MIS workbook: Power Query and Power BI", workbook: "mis", part: "power-query-power-bi" },
      { kind: "prep", title: "MIS workbook: Python and the senior round", workbook: "mis", part: "python-senior" },
      { kind: "prep", title: "Excel & VBA workbook: Excel tasks and setup", workbook: "excel-vba", part: "excel" },
      { kind: "prep", title: "Excel & VBA workbook: VBA basics and labs 1–8", workbook: "excel-vba", part: "vba-labs" },
      { kind: "prep", title: "Excel & VBA workbook: labs 9–16", workbook: "excel-vba", part: "vba-labs-advanced" },
      { kind: "prep", title: "Excel & VBA workbook: interview questions", workbook: "excel-vba", part: "interview" },
      { kind: "mock", title: "MIS mock test", set: "prep-mis-mock" },
      { kind: "mock", title: "Excel & VBA mock test", set: "prep-excel-vba-mock" },
    ],
  },
  {
    slug: "home-health-coder",
    role: "Home Health Coder",
    summary: "From ICD-10-CM and home health coding lessons to the Home Health workbook, ten Practice EMR cases and the mock test.",
    color: "#14B8A6",
    roadmap: "healthcare-coder",
    steps: [
      { kind: "lessons", title: "ICD-10-CM basics", academy: "healthcare", technology: "icd-10-cm", sections: ["overview", "fundamentals"] },
      { kind: "lessons", title: "Coding guidelines", academy: "healthcare", technology: "coding-guidelines", sections: ["fundamentals"] },
      { kind: "lessons", title: "Home health coding: OASIS and PDGM", academy: "healthcare", technology: "home-health-coding", sections: ["overview", "fundamentals", "intermediate", "advanced"] },
      { kind: "prep", title: "Home Health workbook: plan, glossary, OASIS and plan of care", workbook: "home-health", part: "basics" },
      { kind: "prep", title: "Home Health workbook: coding rules, SDOH and OASIS items", workbook: "home-health", part: "coding" },
      { kind: "prep", title: "Home Health workbook: practice charts", workbook: "home-health", part: "practice-charts" },
      { kind: "prep", title: "Home Health workbook: interview questions", workbook: "home-health", part: "interview" },
      { kind: "emr", title: "Practice EMR: cases 1–5", cases: ["case-01", "case-02", "case-03", "case-04", "case-05"] },
      { kind: "emr", title: "Practice EMR: cases 6–10", cases: ["case-06", "case-07", "case-08", "case-09", "case-10"] },
      { kind: "mock", title: "Home Health mock test", set: "prep-home-health-mock" },
    ],
  },
];

export function getPath(slug: string): LearningPath | undefined {
  return learningPaths.find((p) => p.slug === slug);
}

/** The path a roadmap page links to, if any. */
export function pathForRoadmap(roadmap: string): LearningPath | undefined {
  return learningPaths.find((p) => p.roadmap === roadmap);
}

export type { LearningPath, PathStepDef, PathStepKind } from "./types";
