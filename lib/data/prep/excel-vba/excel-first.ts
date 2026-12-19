// Excel & VBA — "Excel first" (intro + shortcuts table + version note).
// Converted once on 2026-12-19 from docs/source-material/prep-workbooks/excel-vba/build/content_vba.py (EXCEL_INTRO);
// this file is now the source. The build/*.py files are history: they read
// hard-coded /home/claude/vba paths and this site never runs them.
import type { PrepSection } from "../types";
import { authorReviewed, msUnique, msXlookup, sourceChecked, V } from "./sources";

export const excelFirst: PrepSection = {
  slug: "excel-first",
  title: "Excel first",
  intro: "VBA only automates what you can already do by hand in Excel, so start here: why, how to set up the practice copy, the shortcuts interviewers expect, and which Excel version has which functions.",
  items: [
    {
      id: "excel-first-why",
      type: "note",
      level: "Basic",
      tags: ["excel", "setup"],
      title: "Why Excel comes before VBA, and how to set up",
      body: [
        { md: "**Yes, Excel is mandatory before VBA.** VBA only automates what you already do in Excel. If you can't do a task by hand, you can't automate it. Interviewers also test Excel first: if the Excel round goes badly, the VBA round often doesn't happen. Spend 3–4 days here even if you use Excel daily." },
        { md: "**Set up:** open [VBA_Practice_Workbook.xlsx](/downloads/prep/excel-vba/VBA_Practice_Workbook.xlsx) → right-click the **Claims_Data** tab → *Move or Copy* → tick *Create a copy* → rename the copy **Excel_Practice**. Do these tasks on the copy, so the VBA labs later get clean data. Data: 1,342 claims received Apr–Nov 2026 (FY 2026-27), columns A–L. All names, companies and figures are fictional." },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "excel-shortcuts",
      type: "note",
      level: "Basic",
      tags: ["excel", "shortcuts"],
      title: "Shortcuts every MIS person is expected to know",
      body: [
        {
          table: {
            columns: ["Shortcut", "What it does", "Shortcut", "What it does"],
            rows: [
              ["Ctrl + T", "Make an Excel Table", "Ctrl + Shift + L", "Filter on/off"],
              ["Ctrl + Arrow", "Jump to end of data", "Ctrl + Shift + Arrow", "Select to end of data"],
              ["Ctrl + 1", "Format Cells box", "F4", "Fix reference $A$1 (in formula) / repeat last action"],
              ["Alt + =", "AutoSum", "Ctrl + ;", "Today's date"],
              ["Ctrl + D", "Fill down", "Alt + E, S, V", "Paste Special → Values"],
              ["Alt + F8", "Run a macro", "Alt + F11", "Open VBA editor"],
              ["Ctrl + Shift + Enter", "Old array formula (not needed in Excel 365)", "F9", "Recalculate / check a part of a formula"],
            ],
          },
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "excel-versions",
      type: "note",
      level: "Basic",
      tags: ["excel", "versions"],
      title: "Which Excel version?",
      body: [
        { md: "XLOOKUP, UNIQUE, FILTER and SORT work in Excel 2021 and Microsoft 365 only. Many Indian companies still use Excel 2016/2019, so for each task learn the older formula too (VLOOKUP / INDEX-MATCH / SUMPRODUCT). Interviewers often ask: \"What if XLOOKUP is not available?\"" },
      ],
      sources: [msXlookup, msUnique],
      volatile: V,
      verification: sourceChecked("XLOOKUP's page says it is not available in Excel 2016 and Excel 2019; UNIQUE's \"applies to\" list has Excel 2024, 2021, Microsoft 365 and the web, not 2019/2016. FILTER and SORT were not read separately."),
    },
  ],
};
