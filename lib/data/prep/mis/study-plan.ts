// MIS — "4-week study plan" (4 weeks).
// Converted 2026-12-19 from docs/source-material/prep-workbooks/mis/build/content_rest.py (STUDY_PLAN);
// this file is now the source (the build/*.py files are history).
import type { PrepSection } from "../types";
import { authorReviewed } from "./sources";

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "4-week study plan",
  intro: "About 1.5–2 hours a day. Tick each week when you have done it.",
  items: [
    {
      id: "plan-week-1",
      type: "note",
      level: "Basic",
      tags: ["plan"],
      title: "Week 1: SQL",
      body: [
        {
          md: `- Load the database (MySQL Workbench or SQL Server/SSMS) using mis_practice_load.sql.
- Do practice S01–S13 yourself before opening the solutions; compare with the expected output.
- Revise SQL Q&A Basic + Intermediate; write the MySQL vs SQL Server table from memory.
- Day 7: re-do S08, S11, S12 without looking.`,
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "plan-week-2",
      type: "note",
      level: "Basic",
      tags: ["plan"],
      title: "Week 2: Advanced SQL + Power Query",
      body: [
        {
          md: `- S14–S26: window functions, duplicates, reconciliation, procedures, indexes.
- Power Query labs PQ1–PQ5 in Excel AND Power BI Desktop (same engine).
- Explain query folding aloud in 2 minutes.
- Day 14: full SQL + PQ Q&A revision.`,
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "plan-week-3",
      type: "note",
      level: "Basic",
      tags: ["plan"],
      title: "Week 3: Power BI",
      body: [
        {
          md: `- Build the lab model (star schema + Date table with FY).
- Add every measure from the guide; check numbers against SQL S07, S08, S12 and S25.
- Build 2 pages: PSU monthly summary (matrix by FY quarter) and Operations (TAT, SLA, ageing, processor rank) + RLS by insurer.
- Publish to the free Power BI service if available; practise explaining it.`,
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "plan-week-4",
      type: "note",
      level: "Basic",
      tags: ["plan"],
      title: "Week 4: Python + interview",
      body: [
        {
          md: `- Run P01–P14 in Jupyter/VS Code with the dataset; change parameters and re-run.
- Turn P12 into your own daily script and schedule it once.
- Senior round: prepare STAR answers for every scenario using real examples from your own work.
- Take the mock test twice; revise every wrong answer's explanation.

**Next step:** if you want to build the pipelines behind the reports, continue with the [Data Engineer workbook](/prep/data-engineer): SQL at scale, Spark, Airflow, dbt and streaming on one synthetic shop's data.`,
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
  ],
};
