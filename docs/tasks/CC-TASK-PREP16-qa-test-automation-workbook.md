# CC TASK — PREP16: QA & Test Automation Interview Prep workbook

Branch `feat/prep16-qa-automation` from main (the LESSON12 merge hash, or newer). Follow `docs/PREP-WORKBOOK-METHOD.md` and the PREP9–PREP15 pattern, including the run-record rule: no "Run by the SynfraCore team" label without a stored run record, and definitions are never run-verified. Save this file as `docs/tasks/CC-TASK-PREP16-qa-test-automation-workbook.md` in the first commit. The owner deploys; STOP for tech-lead review before merge.

**Why:** QA is the second-largest role in live tech postings (6.7%, PrepNPlaced Sep 2026, via Careers360, 27 Oct 2026). This comes from the owner-approved market review (`claude/synfracore-market-review-workbooks-2027.md`). SynfraCore has no testing content today.

**Scope:** this workbook is for manual testers moving to automation, automation engineers with 2–6 years' experience, and SDET interviews. It covers test design, UI automation (Playwright first, Selenium second), API testing, CI quality gates, performance basics, accessibility, flaky tests and AI in testing. It is not a security-testing workbook: link to the SOC workbook and the DevSecOps lessons instead.

## Rules
- **Source:** there are no QA lessons on SynfraCore yet, so this workbook stands on its own. Link to what exists: `web-dev` (javascript, typescript, nodejs, rest-api-design), `devops` (git, github-actions, docker as reading only), Python lessons, and the DevOps workbook for CI. Rewrite, never copy.
- **Facts that change:** check each one against the official page and note the date you read it:
  - tool versions: Playwright (npm and PyPI), Selenium (and Selenium Manager), pytest, Jest/Vitest, Cypress, k6, Locust, axe-core, Appium. Pin the versions that actually ran. Don't state a "latest version" in the lesson text: give the pinned version and the date;
  - breaking changes that affect examples, from the official release notes;
  - ISTQB: CTFL syllabus (current version and errata), CTAL-TA and CTAL-TAE versions, and any ISTQB AI or GenAI testing certificate. Give each code and its current status. Use only ISTQB's own published sample questions as the format reference, and write your own questions;
  - WCAG version and level (W3C) for the accessibility items;
  - Playwright MCP / agent features, from playwright.dev only.

  Anything unchecked is labelled "needs verification". No salary or job-market numbers without a named, dated source.
- **No exam dumps:** never use ExamTopics or any leaked or "real exam" question sets. All 40 mock questions are written by us.
- **Data:** synthetic only. The test target is a small **practice app** that you build in the repo (see Verification), with fake users and orders. Don't invent a company name for it; call it "the practice app". No real sites: never point tests, crawlers or load tests at any site you don't own.
- **Safety:**
  - load tests only hit `localhost`;
  - security testing is out of scope beyond "what a QA engineer checks" (input validation, auth checks) at the definition level, with links to the security content;
  - keep `check:security-safety` passing.
- **No Docker. No paid services.** Cloud grids (BrowserStack, Sauce Labs, LambdaTest) are mentioned by name only, as "Reviewed against docs, not executed".

## Sections (about 185 items + 40-Q mock, about 24 h, Beginner → Intermediate)
| # | Section | Items |
|---|---|---|
| 1 | One-hour plan + doubts (manual vs automation vs SDET; do I need to code; Playwright or Selenium; Java or Python or TypeScript; is ISTQB worth it; will AI replace testers) | 1 + 8 |
| 2 | Testing foundations: levels and types, test pyramid and its limits, risk-based testing, shift-left, ISTQB v4 terms (seven principles, using current names) | 14 |
| 3 | Test design: equivalence partitions, boundary values, decision tables, state transition, pairwise, exploratory charters, writing good bug reports | 14 |
| 4 | Playwright (TypeScript first, Python equivalents where useful): locators, auto-waiting, web-first assertions, fixtures, page objects (and when not to use them), auth state, network mocking, traces, parallel runs, retries | 22 |
| 5 | Selenium 4: WebDriver basics, Selenium Manager, explicit waits, Grid concepts, migrating from Selenium to Playwright | 10 |
| 6 | API testing: HTTP and status codes, pytest + requests/httpx, Playwright `request`, JSON Schema validation, contract testing ideas, auth tokens, idempotency, negative tests | 18 |
| 7 | Unit and component tests for testers: Jest/Vitest basics, mocks vs stubs vs fakes, coverage and why 100% isn't the goal | 8 |
| 8 | Test data and environments: fixtures, factories, seeding, cleanup, test isolation, feature flags, why "works on my machine" happens | 10 |
| 9 | CI quality gates: GitHub Actions workflows for tests, sharding, artifacts (traces, reports), required checks, test reports, failing fast | 12 |
| 10 | Flaky tests: causes (timing, order, shared state, network), detection, quarantine policy, fixing rather than retrying | 10 |
| 11 | Performance basics: load vs stress vs soak, k6 scripts, thresholds, reading p95/p99, what to report | 10 |
| 12 | Accessibility and visual checks: axe-core with Playwright, WCAG levels, keyboard checks, visual snapshots and their maintenance cost | 8 |
| 13 | Mobile testing (concepts only): Appium 2 architecture, emulators vs real devices, cloud device farms | 5 |
| 14 | AI in testing: where it helps (test ideas, locator repair, log triage), where it doesn't, Playwright MCP / agents as documented, reviewing AI-written tests | 8 |
| 15 | Troubleshooting scenarios: "passes locally, fails in CI", "element not found only sometimes", "test suite takes 90 minutes", "API test passes but the UI is broken", "load test numbers look too good" | 12 |
| 16 | Interview Q&A, answered the practical way ("in our project we…") | 35 |
| 17 | Framework design round: design an automation framework for a web app with an API (structure, config, reporting, CI); a test strategy for a new feature | 4 |
| 18 | HR / manager round (including "how do you push back on a release") | 8 |
| 19 | Mock `/practice/prep-qa-automation-mock`: 40 MCQ, balanced answer positions, premium label (free during launch) | 40 |
| 20 | 4-week study plan | 4 |

## Verification (offline, no Docker, no paid services)
- **Practice app:** a small Node app with no extra dependencies, or one pinned dependency, under `lib/data/prep/qa-automation/practice-app/`. It has a login page, a product list with filter and sort, a cart, and a JSON API (`/api/login`, `/api/products`, `/api/orders`) backed by an in-memory store with synthetic data. Make it **deliberately flaky in one place** (behind a query flag) and **deliberately buggy in two named places** (for example, an off-by-one in a boundary and a wrong status code), so the bug-finding items have something real to find. Ship it as a downloadable practice file too (static, served without sign-in).
- **Playwright:** install the pinned version natively and run the UI tests against the practice app on localhost. Store the run records (pass/fail summary and the trace file names, not the traces themselves) and re-check them on predeploy where it's practical. If the browser download is blocked, use the installed Edge or Chrome via `channel` and record that. If nothing can run, label the items "reviewed".
- **Selenium:** run 2–3 tests with Selenium Manager against the same app using the installed browser. If it can't run, label them "reviewed".
- **API tests:** run pytest + httpx (or requests) and Playwright `request` tests against the app's API, including JSON Schema checks with `jsonschema`. Re-run these on every build: they're fast and need no browser.
- **Unit tests:** run a few Vitest or Jest tests on a small pure function from the practice app.
- **Flaky tests:** show the flaky flag failing intermittently over N runs with a fixed seed, so the record is reproducible. Then show the fix (waiting on the right condition), not a retry.
- **k6:** use a native k6 binary (pinned version) against localhost only, with short runs (≤ 30 s, low virtual users). Store the summary as the run record. Explain that laptop numbers are not production numbers. If k6 can't be installed, use Locust (Python) or label the items "reviewed".
- **Accessibility:** run axe-core through Playwright on the practice app's pages, with one deliberate issue to find.
- **CI:** the GitHub Actions workflow files are "Reviewed against docs, not executed". Don't add them to the SynfraCore repo's real `.github/workflows`. Keep them as practice files only.
- **Appium, cloud grids, Cypress Cloud:** "Reviewed against docs, not executed".

## Also
- **Register the workbook:** domain Tech; roles QA Engineer / Test Automation Engineer / SDET; level Beginner → Intermediate.
- **Roadmap and path:** there is no QA roadmap. Add a roadmap `qa-automation-engineer` (additive) whose steps link only to lessons that exist (javascript, typescript, python, git, github-actions, rest-api-design) plus the workbook. Then add a learning path "QA & Test Automation Engineer" at `/paths/qa-automation`, linked to that roadmap (check:paths allows one path per roadmap). If the roadmap checks need anything more than additive data, report it and STOP on that part.
- **Entry points:** `/interview`, `/prep`, the new roadmap, the DevOps workbook (CI section: "testing side: this workbook") and the rest-api-design lesson.
- **Deprecation scan first:** scan the whole site for testing content that's out of date. Examples: Protractor; Selenium 3 / `DesiredCapabilities`; old Cypress commands; `waitForTimeout` used as a fix; ISTQB 2018-only terms (for example "pesticide paradox" without the v4 name, "tests wear out"); "100% coverage" claims; and Appium 1. **Report the list first.** Fix it in `fix/lesson13-testing` after the workbook, with `check:lesson-facts` rules.
- **Guard:** add `test:prep-qa-automation` to predeploy (counts, run records, practice-app API tests).
- **Static files:** if the practice app or the test files use an extension that `proxy.ts` doesn't bypass yet (for example `.ts`), add it, in the same way `.py` was added in PREP15. Report every extension you add.
- **Pages:** print in parts; every page under the homepage weight; budgets for the new pages only. The `/prep`, `/paths` and `/interview` hub budgets may grow by one card each, as decided for PREP14/15. Log it in OPS-GUIDE §9.
- **Docs:** update OPS-GUIDE and `docs/PREP-WORKBOOK-METHOD.md`.
- **Off-limits:** never read, export or change the question-bank tables.
- **Before running predeploy, stage new files.**

## Report, then STOP
1. Counts per section, plus verification counts (run every build / run once / reviewed / source-checked / needs verification).
2. Tool and browser versions that actually ran, and which browser channel was used.
3. Every source with the date you read it, plus the ISTQB codes with their status.
4. The two planted bugs and the flaky flag, and the test that catches each.
5. The safety-guard result.
6. Page sizes, and any hub budget raised.
7. The deprecation-scan list.
8. Screenshots (390/1280, dark/light).

Run predeploy, push, and STOP before merge. No deploy.
