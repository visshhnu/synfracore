// QA & Test Automation workbook: the 4-week study plan.
import type { PrepSection } from "../types";
import { B, note } from "./sources";

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "4-week study plan",
  intro: "About 1 hour a day, six days a week: roughly 24 hours in all. The seventh day is for rest or catching up. Every day ends with you saying one answer aloud, as in an interview. Nothing here needs a paid tool.",
  items: [
    note("plan-week-1", { level: "Basic", title: "Week 1: foundations, test design and unit tests", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[One-hour plan](${B}/one-hour-plan), [Common doubts](${B}/doubts); download the practice app and run \`node server.mjs\``, "Explain the QA, automation and SDET roles"],
        ["2", `[Foundations](${B}/foundations) fd01–fd07`, "Draw the test pyramid with practice-app examples"],
        ["3", "Foundations fd08–fd14", "Write the BUG-1 report from memory"],
        ["4", `[Test design](${B}/test-design) td01–td06 (run td04, td06)`, "Give BVA and decision-table cases for the cart"],
        ["5", "Test design td07–td14", "Explain risk-based testing in two minutes"],
        ["6", `[Unit tests](${B}/unit-tests) ut01–ut08 (run ut02; with npm install, ut04 and ut06)`, "Explain stub vs mock vs fake"],
      ] } }] }),
    note("plan-week-2", { level: "Intermediate", title: "Week 2: Playwright", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[Playwright](${B}/playwright) pw01–pw05 (\`npm install\`, \`npx playwright install chromium\`, run pw03, pw05)`, "Explain your locator order"],
        ["2", "Playwright pw06–pw09 (run pw07, pw09)", "Explain auto-waiting and web-first assertions"],
        ["3", "Playwright pw10–pw13 (run pw11, pw13)", "Answer \"when do you mock?\""],
        ["4", "Playwright pw14–pw17 (run pw15, pw17; open your trace)", "Debug a failure from its trace"],
        ["5", "Playwright pw18–pw22", "Explain parallel runs, sharding and retries"],
        ["6", `[Flaky tests](${B}/flaky-tests) fl01–fl10 (run fl05)`, "Tell the story of fixing a flaky test"],
      ] } }] }),
    note("plan-week-3", { level: "Intermediate", title: "Week 3: API, Selenium and data", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[API testing](${B}/api-testing) ap01–ap06 (run ap03, ap05)`, "List what an API test checks"],
        ["2", "API testing ap07–ap12 (run ap07–ap12)", "Explain idempotency with ap12"],
        ["3", "API testing ap13–ap18 (run ap13, ap14)", "Answer \"how do you test auth?\""],
        ["4", `[Selenium](${B}/selenium) se01–se10 (run se04, se06, se08)`, "Explain implicit vs explicit waits"],
        ["5", `[Test data](${B}/test-data) dt01–dt10 (run dt03, dt04)`, "Explain data for parallel tests"],
        ["6", `[Troubleshooting](${B}/troubleshooting) t01–t06`, "Answer \"passes locally, fails on CI\""],
      ] } }] }),
    note("plan-week-4", { level: "Intermediate", title: "Week 4: CI, performance, accessibility, AI and the mock", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[CI quality gates](${B}/ci-gates) ci01–ci12; try the practice workflow in your own repository`, "Describe your ideal PR gate"],
        ["2", `[Performance](${B}/performance) pf01–pf10 (with k6 installed, run pf04, pf06)`, "Explain p95 and thresholds"],
        ["3", `[Accessibility and visual](${B}/accessibility-visual) ax01–ax08 (run ax03, ax05); [Mobile](${B}/mobile)`, "Explain what axe catches and misses"],
        ["4", `[AI in testing](${B}/ai-in-testing) ai01–ai08; Troubleshooting t07–t12`, "Review an AI-written test aloud"],
        ["5", `[Interview questions](${B}/interview-questions) q01–q35; [Framework design](${B}/framework-design) fw01–fw04`, "Design the practice-app framework in 15 minutes"],
        ["6", `[HR round](${B}/hr-round), then the [mock test](/practice/prep-qa-automation-mock)`, "Review every wrong answer"],
      ] } }] }),
  ],
};
