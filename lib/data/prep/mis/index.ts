// MIS Interview Prep workbook (Phase 3, 2026-12-19): SQL, Power Query,
// Power BI and Python for a senior MIS interview, on one fictional TPA
// claims dataset, in the source workbook's order. Section and item ids are
// stored in lesson_progress, so they must never be renamed once live.
import type { PrepWorkbook } from "../types";
import { misDownloads } from "./downloads";
import { startHere } from "./start-here";
import { sqlBasics } from "./sql-basics";
import { sqlTasks } from "./sql-tasks";
import { sqlTasksAdvanced } from "./sql-tasks-advanced";
import { sqlQuestions } from "./sql-questions";
import { powerQuery } from "./power-query";
import { powerQueryLabs } from "./power-query-labs";
import { powerQueryQuestions } from "./power-query-questions";
import { powerBi } from "./power-bi";
import { powerBiQuestions } from "./power-bi-questions";
import { pythonBasics } from "./python-basics";
import { pythonTasks } from "./python-tasks";
import { pythonQuestions } from "./python-questions";
import { seniorRound } from "./senior-round";
import { seniorScenarios } from "./senior-scenarios";
import { studyPlan } from "./study-plan";

export const mis: PrepWorkbook = {
  slug: "mis",
  title: "MIS Interview Prep: SQL, Power Query, Power BI and Python",
  tagline: "SQL, Power Query, Power BI and pandas on one practice claims database, for MIS interviews.",
  summary: "A senior MIS interview workbook on one practice claims database: 27 SQL tasks with real outputs, 5 Power Query labs, the Power BI model and DAX measures, 14 pandas tasks, 74 interview questions, 12 manager-round scenarios, a 4-week plan and a 40-question mock test.",
  banner: "Fictional practice data. SQL and Python outputs come from real runs; Power Query M and DAX are written from Microsoft docs and not executed here. Tool limits and rules change: check the linked source before you rely on one.",
  color: "#10B981",
  domains: ["Data", "Business"],
  roles: ["MIS Executive", "Data Analyst"],
  level: "Intermediate", // the level to START at (hub filter)
  links: [
    { label: "Data analyst roadmap", href: "/roadmaps/data-analyst" },
    { label: "MIS Executive lessons", href: "/academies/data/mis-executive" },
    { label: "MIS overview", href: "/academies/data/mis-overview" },
    { label: "MIS interview questions", href: "/interview/mis-executive" },
  ],
  mockTest: { setSlug: "prep-mis-mock", title: "Mock test: 40 questions on SQL, Power Query, Power BI, Python and MIS" },
  downloads: misDownloads,
  // Four parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "sql", title: "Part 1: Start here and SQL tasks S01–S13", sections: ["start-here", "sql-basics", "sql-tasks"] },
    { slug: "sql-advanced", title: "Part 2: SQL tasks S14–S26 and SQL questions", sections: ["sql-tasks-advanced", "sql-questions"] },
    { slug: "power-query-power-bi", title: "Part 3: Power Query and Power BI", sections: ["power-query", "power-query-labs", "power-query-questions", "power-bi", "power-bi-questions"] },
    { slug: "python-senior", title: "Part 4: Python, senior round and study plan", sections: ["python-basics", "python-tasks", "python-questions", "senior-round", "senior-scenarios", "study-plan"] },
  ],
  sections: [
    startHere, sqlBasics, sqlTasks, sqlTasksAdvanced, sqlQuestions,
    powerQuery, powerQueryLabs, powerQueryQuestions, powerBi, powerBiQuestions,
    pythonBasics, pythonTasks, pythonQuestions, seniorRound, seniorScenarios, studyPlan,
  ],
};
