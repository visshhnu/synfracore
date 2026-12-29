// QA & Test Automation workbook: the framework design round.
import type { PrepSection } from "../types";
import { B, note } from "./sources";

export const frameworkDesign: PrepSection = {
  slug: "framework-design",
  title: "Framework design round",
  intro: "Automation and SDET interviews often include a design round: \"design a test framework for this product\". Four practice rounds on the practice app, each with what a strong answer covers.",
  items: [
    note("fw01", { level: "Advanced", title: "Design a test framework for the practice app", tags: ["framework", "design"],
      body: [
        { md: "**Prompt:** \"Here's a small shop with a web UI and a JSON API. Design the automation framework.\" Start with questions (who writes tests, which languages the team uses, how often they release, what has broken before), then outline:" },
        { code: { label: "Repository layout", lang: "text", code: "qa/\n  playwright.config.ts       # projects, retries, reporters, webServer, baseURL from env\n  tests/\n    e2e/                     # a few journeys: sign in, buy, order history\n    api/                     # request-fixture tests per endpoint (or a pytest suite)\n    a11y/                    # axe scans per page\n  pages/                     # page objects: LoginPage, ProductsPage, CartPage\n  fixtures/                  # test.extend: signed-in page, api client, reset\n  data/                      # factories and JSON Schemas shared by API tests and mocks\n  auth.setup.ts              # sign in once, save storage state\n  .github/workflows/tests.yml\n  README.md                  # how to run, conventions, how to add a test" } },
        { table: { columns: ["Decision", "Choice", "Why"], rows: [
          ["Levels", "Most checks in API and unit tests; a thin set of UI journeys", "Speed and clear failures (fd06)"],
          ["Language and runner", "TypeScript with Playwright Test; pytest if the team is Python", "One runner for UI and API; team skills"],
          ["Locators", "Roles and labels; test ids where needed", "Stable, accessible (pw04)"],
          ["State and data", "Saved sign-in; factories; reset or unique data per test", "Isolation for parallel runs (dt08)"],
          ["Known bugs", "Kept, marked with the bug id (test.fail / xfail strict)", "Visible without blocking (q21)"],
          ["Reporting", "HTML report and traces as CI artifacts; JUnit for history", "Diagnose without re-running (ci10)"],
          ["Gates", "API + smoke UI required on PRs; full suite on main", "Fast feedback, trusted gate (ci01)"],
        ] } },
        { md: `Close with how it grows: conventions in the README, code review for tests, a flaky-test process, and which metrics you'd watch (run time, flaky rate, escapes). Everything in the layout exists somewhere in this workbook; link your answer to what you built, such as [Playwright](${B}/playwright) pw09 for page objects.` },
      ] }),
    note("fw02", { level: "Advanced", title: "Scale it: 500 UI tests, 12 teams", tags: ["framework", "scale"],
      body: [
        { md: "**Prompt:** \"The suite grew to 500 UI tests owned by 12 teams. Runs take an hour and fail every day. What do you change?\"" },
        { md: "A strong answer covers:\n\n1. **Measure:** slowest tests, flaky rate per test, failure causes for a month.\n2. **Push down:** move rule checks to API and unit tests; agree a budget for UI tests per team.\n3. **Speed up:** saved auth, API setup, sharding across machines (pw19), and test selection (run tests related to the changed area on PRs, the full suite on main).\n4. **Ownership:** each test belongs to a team (a tag or folder); flaky tests go to that team's backlog with a deadline; quarantine with limits (fl08).\n5. **Shared foundations:** one framework package with fixtures, page-object components and data factories, versioned, with a small platform group maintaining it.\n6. **Visibility:** a dashboard of run time, flaky rate and escapes per team." },
      ] }),
    note("fw03", { level: "Advanced", title: "Design the API test layer for a new service", tags: ["framework", "api"],
      body: [
        { md: "**Prompt:** \"A new orders service is being built. How will you test it?\"" },
        { md: "- **Contract first:** an OpenAPI document reviewed with the developers; JSON Schemas from it shared by tests and mocks (ap06).\n- **Layers:** unit tests for rules (totals, quantity limits) by developers; API tests per endpoint for status codes, bodies, auth, negatives and idempotency (ap03–ap13); contract tests with its consumers (ap16).\n- **Data:** factories, unique ids, a seeded test database per run.\n- **Non-functional:** a k6 smoke test with thresholds in the pipeline (pf04); a fuller load test before launch, in a production-sized environment.\n- **Gates:** API tests required on every PR; the service can't deploy if its consumers' contracts fail.\n- **Observability for tests:** correlation ids in requests so a failing test can be traced in the service logs." },
      ] }),
    note("fw04", { level: "Advanced", title: "Choose tools for a team that's moving off a legacy suite", tags: ["framework", "migration"],
      body: [
        { md: "**Prompt:** \"We have 800 old Selenium tests in Java that nobody trusts. Should we rewrite them in Playwright?\"" },
        { md: "Don't answer \"yes\" by reflex. A strong answer:\n\n1. **Find out why nobody trusts them:** flaky waits, shared data, no reports, nobody owning failures? A tool change alone fixes none of these.\n2. **Triage the 800:** delete duplicates and low-value tests, move rule checks to API tests, keep the journeys that matter.\n3. **Fix the foundations first** if staying on Selenium: explicit waits, isolated data, Grid or parallel runs, reports.\n4. **If you do migrate:** new tests in the new tool, migrate journeys by risk, run both in CI during the transition, and retire old tests as their replacements prove stable.\n5. **Agree success measures:** run time, flaky rate, escapes, time to diagnose a failure.\n\nInterviewers are testing judgement: cost, risk and the team's skills over the tool you personally prefer." },
      ] }),
  ],
};
