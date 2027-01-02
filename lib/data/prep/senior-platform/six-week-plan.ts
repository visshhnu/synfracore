// Senior platform workbook: a 6-week plan for people on rotation shifts.
// 6-8 hours a week: a daily 20-minute coding rep plus longer sessions on days
// off. Days are "shift days" and "off days", not weekdays.
import type { PrepSection } from "../types";
import { B, note } from "./sources";

const s = (slug: string, title: string) => `[${title}](${B}/${slug})`;
const week = (id: string, title: string, level: "Basic" | "Intermediate" | "Advanced", rows: string[][]) =>
  note(id, { level, title, tags: ["plan"], body: [{ table: { columns: ["When", "Do", "Finish with"], rows } }] });

export const sixWeekPlan: PrepSection = {
  slug: "six-week-plan",
  title: "6-week plan for rotation shifts",
  intro: "Built for people on shifts or on-call rotations: about 6 to 8 hours a week. Every shift day has one 20-minute coding rep (one task, timer on, tests green); the longer sessions go on off days, whichever days those are for you. Miss a day? Do the rep the next day; do not double up. The material itself is about 30 hours; the plan comes to about 40 with the repeats and mocks.",
  items: [
    week("plan-week-1", "Week 1: restart coding, and your story", "Basic", [
      ["Each shift day (20 min)", `One task: ${s("coding-python", "py01–py05")}, one per day`, "Tests green within the time budget"],
      ["Off day 1 (90 min)", `${s("one-hour-plan", "One-hour plan")}, ${s("doubts", "Common doubts")}, ${s("how-to-speak", "How to speak")} sp01–sp06`, "Record your 90-second introduction"],
      ["Off day 2 (90 min)", `${s("senior-loop", "The senior loop")} lp01–lp10; set up the tracker (js01)`, "Decode one real job description with lp03"],
    ]),
    week("plan-week-2", "Week 2: coding speed and reading code", "Intermediate", [
      ["Each shift day (20 min)", `${s("coding-python", "py06–py12")}, one per day`, "Say the plan aloud before typing"],
      ["Off day 1 (90 min)", `${s("read-code", "Read this code")} rc01–rc10`, "Explain each bug in one sentence"],
      ["Off day 2 (90 min)", `${s("coding-bash", "Bash")} sh01–sh08; set up the Developer Sandbox (${s("openshift-labs", "ol01")})`, "oc login works"],
    ]),
    week("plan-week-3", "Week 3: design method", "Intermediate", [
      ["Each shift day (20 min)", `${s("coding-python", "py13–py15")} and ${s("coding-python-advanced", "py16–py18")}, then one bash task (sh09–sh15)`, "Tests green"],
      ["Off day 1 (2 h)", `${s("design", "Design")} ds01–ds07, then ds08 and ds09 aloud`, "Score both with the rubric"],
      ["Off day 2 (90 min)", `${s("openshift-labs", "Labs")} ol02–ol07`, "Explain each failure without notes"],
    ]),
    week("plan-week-4", "Week 4: resume and labs", "Intermediate", [
      ["Each shift day (20 min)", `${s("coding-python-advanced", "py19–py24")}`, "Tests green"],
      ["Off day 1 (2 h)", `${s("resume", "Resume deep dive")} rs01–rs20; rewrite every line of your resume that fails probe three`, "A resume you can defend line by line"],
      ["Off day 2 (90 min)", `${s("openshift-labs", "Labs")} ol08–ol15; ${s("cloud-mapping", "Cloud mapping")}`, "Map your main cloud to the other one aloud"],
    ]),
    week("plan-week-5", "Week 5: harder design and behavioural", "Advanced", [
      ["Each shift day (20 min)", `${s("coding-python-advanced", "py25–py30")}`, "Tests green within the budget"],
      ["Off day 1 (2 h)", `${s("design", "Design")} ds10–ds16 (two per hour) and the push-back drills ds23–ds30`, "Rubric scores in the tracker"],
      ["Off day 2 (90 min)", `${s("behavioural", "Behavioural")} bh01–bh12 with your own stories; ${s("ai-ops", "AI-assisted ops")}`, "Twelve true stories, two minutes each"],
    ]),
    week("plan-week-6", "Week 6: full mocks", "Advanced", [
      ["Each shift day (20 min)", "Redo the three coding tasks you found hardest, from the starter files", "Faster than the first time"],
      ["Off day 1 (2 h)", `${s("full-loop", "Mock B: the full loop")}`, "Score out of 16"],
      ["Off day 2 (90 min)", `Mock A (40 questions); ${s("job-search", "Job search")} js01–js08; design ds17–ds22 for the weakest area`, "A short list of roles to apply to this week"],
    ]),
  ],
};
