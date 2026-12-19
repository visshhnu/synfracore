// Excel & VBA — "3-week study plan".
// Converted once on 2026-12-19 from docs/source-material/prep-workbooks/excel-vba/build/content_vba.py (PLAN);
// this file is now the source. The build/*.py files are history: they read
// hard-coded /home/claude/vba paths and this site never runs them.
import type { PrepSection } from "../types";
import { authorReviewed } from "./sources";

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "3-week study plan",
  intro: "About 1.5–2 hours a day. Tick each week when you have done it.",
  items: [
    {
      id: "plan-week-1",
      type: "note",
      level: "Basic",
      tags: ["plan"],
      title: "Week 1: Excel + first macros",
      body: [{ md: `- Do Excel tasks E01–E15 on Excel_Practice; match every expected answer.
- Turn on the Developer tab, save as .xlsm, add C:\\MIS\\ as a Trusted Location.
- Record R01; read the recorded code; rewrite it without Select.
- Learn V01–V08: type each example, run with F8 and watch the Locals window.` }],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "plan-week-2",
      type: "note",
      level: "Basic",
      tags: ["plan"],
      title: "Week 2: Labs 1 to 8",
      body: [{ md: `- Type Labs 1–4 yourself (don't import); compare with the given code.
- Lab 5 (split to sheets) three times until you can write it from memory in 10 minutes.
- Labs 6–8: files, folders, pivot.
- Revise the Basic and Intermediate interview questions aloud.` }],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "plan-week-3",
      type: "note",
      level: "Basic",
      tags: ["plan"],
      title: "Week 3: Labs 9 to 16 + interview",
      body: [{ md: `- Labs 9–11: email, PDF, one-click Daily MIS with a button.
- Labs 12–14: UserForm, Dictionary summary, events.
- Lab 16: build =RupeesInWords and test 5 amounts.
- Prepare your STAR story from real work; take the mock test twice.` }],
      sources: [],
      verification: authorReviewed(),
    },
  ],
};
