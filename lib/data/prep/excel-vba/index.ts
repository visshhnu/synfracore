// Excel & VBA Interview Prep workbook (Phase 4, 2026-12-19): Excel first,
// then macros and VBA, on the practice claims data, in the source
// workbook's order. Section and item ids are stored in lesson_progress, so
// they must never be renamed once live.
import type { PrepWorkbook } from "../types";
import { excelVbaDownloads } from "./downloads";
import { excelFirst } from "./excel-first";
import { excelTasks } from "./excel-tasks";
import { vbaSetup } from "./setup";
import { vbaBasics } from "./vba-basics";
import { vbaLabs } from "./vba-labs";
import { vbaLabsAdvanced } from "./vba-labs-advanced";
import { interviewQuestions } from "./interview-questions";
import { scenarios } from "./scenarios";
import { studyPlan } from "./study-plan";

export const excelVba: PrepWorkbook = {
  slug: "excel-vba",
  title: "Excel & VBA Interview Prep: Excel for MIS, Macros and VBA",
  tagline: "Excel tasks, macro setup and 16 VBA labs on one practice claims workbook.",
  summary: "Excel first, then VBA, on one practice claims workbook: 15 Excel tasks with expected results, macro setup and security, the macro recorder and 8 VBA basics, 16 labs (including a UserForm and events), 28 interview questions, 10 scenarios, a 3-week plan and a 30-question mock test.",
  banner: "Fictional practice data. VBA runs only in desktop Excel on Windows or Mac: the code was reviewed line by line but not executed — if a lab gives a different result, report it. Excel expected results are re-checked against the practice data on every build.",
  color: "#10B981",
  domains: ["Data", "Business"],
  roles: ["MIS Executive", "Data Analyst"],
  level: "Beginner", // the level to START at (hub filter)
  links: [
    { label: "Excel lessons", href: "/academies/data/excel" },
    { label: "MIS Executive lessons", href: "/academies/data/mis-executive" },
    { label: "Data analyst roadmap", href: "/roadmaps/data-analyst" },
    { label: "MIS interview questions", href: "/interview/mis-executive" },
    { label: "MIS prep workbook (SQL, Power BI, Python)", href: "/prep/mis" },
  ],
  mockTest: { setSlug: "prep-excel-vba-mock", title: "Mock test: 30 questions on Excel, macro setup, VBA basics and the labs" },
  downloads: excelVbaDownloads,
  // Parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "excel", title: "Part 1: Excel first, Excel tasks and setup", sections: ["excel-first", "excel-tasks", "setup"] },
    { slug: "vba-labs", title: "Part 2: VBA basics and labs 1–8", sections: ["vba-basics", "vba-labs"] },
    { slug: "vba-labs-advanced", title: "Part 3: Labs 9–16", sections: ["vba-labs-advanced"] },
    { slug: "interview", title: "Part 4: Interview questions, scenarios and study plan", sections: ["interview-questions", "scenarios", "study-plan"] },
  ],
  sections: [
    excelFirst, excelTasks, vbaSetup, vbaBasics, vbaLabs, vbaLabsAdvanced, interviewQuestions, scenarios, studyPlan,
  ],
};
