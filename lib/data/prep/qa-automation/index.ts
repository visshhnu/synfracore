// QA & Test Automation Interview Prep workbook (PREP16, 2026-12-29): written
// from this site's web-dev, DevOps and Python lessons, the DevOps workbook for
// the pipeline side, and official docs (dates in sources.ts). Every task runs
// against "the practice app" (practice-app/: a tiny synthetic shop, Node.js,
// no dependencies, localhost only). Node.js API and unit tests re-run on every
// predeploy (scripts/test-prep-qa-automation.mjs); pytest tests re-run when
// the recorded versions are installed; Playwright, Vitest, Selenium and k6
// ran once and are stored. CI workflows, Appium, Cypress, Jest, Locust,
// cloud grids and Playwright's agents are reviewed against docs, not executed.
// Section and item ids are stored in lesson_progress: never rename them.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { foundations } from "./foundations";
import { testDesign } from "./test-design";
import { playwright } from "./playwright";
import { selenium } from "./selenium";
import { apiTesting } from "./api-testing";
import { unitTests } from "./unit-tests";
import { testData } from "./test-data";
import { ciGates } from "./ci-gates";
import { flakyTests } from "./flaky-tests";
import { performance } from "./performance";
import { accessibilityVisual } from "./accessibility-visual";
import { mobile } from "./mobile";
import { aiInTesting } from "./ai-in-testing";
import { troubleshooting } from "./troubleshooting";
import { interviewQuestions } from "./interview-questions";
import { frameworkDesign } from "./framework-design";
import { hrRound } from "./hr-round";
import { studyPlan } from "./study-plan";

export const qaAutomation: PrepWorkbook = {
  slug: "qa-automation",
  title: "QA & Test Automation Interview Prep",
  tagline: "Playwright, API tests, Selenium, CI gates and flaky tests on one practice app.",
  summary: "From testing foundations to automation and SDET interviews: test design techniques, Playwright in TypeScript (locators, auto-waiting, page objects, saved sign-in, mocking, traces, parallel runs), Selenium 4, API testing with node:test, pytest, httpx and JSON Schema, unit tests with Vitest, test data and environments, CI quality gates, flaky tests, performance basics with k6, accessibility with axe-core, mobile and AI in testing, all as tasks against one downloadable practice app with two planted bugs and a flaky mode, then 12 troubleshooting scenarios, 35 interview questions, a framework design round, an HR round, a 4-week plan and a 40-question mock test.",
  banner: "The practice app is a tiny synthetic shop that runs on your own laptop: two test users with example.com addresses, made-up products, and nothing that talks to a real site. Node.js API and unit tests re-run on every build; pytest tests re-run when the same versions are installed; Playwright, Selenium (Microsoft Edge, headless), Vitest and k6 runs were done once on one laptop and are stored. CI workflows, Appium, cloud device grids, Cypress, Jest, Locust and Playwright's AI agents are reviewed against their docs, not executed. No Docker, no paid service. Security testing beyond definitions is covered by the SOC workbook and the DevSecOps lessons.",
  color: "#0EA5E9",
  domains: ["Tech"],
  roles: ["QA Engineer", "Test Automation Engineer", "SDET"],
  level: "Beginner", // the level to START at (hub filter)
  links: [
    { label: "JavaScript lessons", href: "/academies/web-dev/javascript" },
    { label: "TypeScript lessons", href: "/academies/web-dev/typescript" },
    { label: "Node.js lessons", href: "/academies/web-dev/nodejs" },
    { label: "REST API design lessons", href: "/academies/web-dev/rest-api-design" },
    { label: "Python lessons", href: "/academies/devops/python" },
    { label: "Git lessons", href: "/academies/devops/git" },
    { label: "GitHub Actions lessons", href: "/academies/devops/github-actions" },
    { label: "Docker lessons", href: "/academies/devops/docker" },
    { label: "QA Automation Engineer roadmap", href: "/roadmaps/qa-automation-engineer" },
    { label: "QA & Test Automation path", href: "/paths/qa-automation" },
    { label: "DevOps workbook (the pipeline side)", href: "/prep/devops" },
  ],
  mockTest: { setSlug: "prep-qa-automation-mock", title: "Mock test: 40 questions from test design to CI and flaky tests" },
  downloads: [
    { file: "README.md", bytes: 3100, use: "How to run the practice app, the test users, the pages and the API contract" },
    { file: "server.mjs", bytes: 13339, use: "The practice app: pages and JSON API, Node.js 22 or newer, no dependencies" },
    { file: "pricing.mjs", bytes: 1203, use: "The shop's pure rules, for the unit-test tasks (td04, ut02, ut04)" },
    { file: "playwright.config.ts", bytes: 895, use: "Playwright config that starts the app for you (pw02)" },
    { file: "package.json", bytes: 420, use: "The pinned test tools: Playwright, axe-core for Playwright, Vitest" },
    { file: "qa-ci-workflow.yml", bytes: 1643, use: "A practice GitHub Actions workflow (ci04), not executed" },
  ],
  // Parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "foundations", title: "Part 1: Plan, doubts, foundations and test design", sections: ["one-hour-plan", "doubts", "foundations", "test-design"] },
    { slug: "playwright", title: "Part 2: Playwright", sections: ["playwright"] },
    { slug: "selenium-api", title: "Part 3: Selenium and API testing", sections: ["selenium", "api-testing"] },
    { slug: "unit-data-ci", title: "Part 4: Unit tests, test data and CI", sections: ["unit-tests", "test-data", "ci-gates"] },
    { slug: "flaky-perf-a11y", title: "Part 5: Flaky tests, performance and accessibility", sections: ["flaky-tests", "performance", "accessibility-visual"] },
    { slug: "interview", title: "Part 6: Troubleshooting and interview questions", sections: ["troubleshooting", "interview-questions"] },
    { slug: "design-plan", title: "Part 7: Mobile, AI in testing, framework design, HR round and study plan", sections: ["mobile", "ai-in-testing", "framework-design", "hr-round", "study-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, foundations, testDesign, playwright, selenium, apiTesting, unitTests, testData,
    ciGates, flakyTests, performance, accessibilityVisual, mobile, aiInTesting, troubleshooting,
    interviewQuestions, frameworkDesign, hrRound, studyPlan,
  ],
};
