// QA & Test Automation workbook: the one-hour plan and the practice setup
// (offline: no Docker, no paid service, localhost only).
import type { PrepSection } from "../types";
import { B, DL, note } from "./sources";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "One-hour plan",
  intro: `Interview tomorrow? Use this page. More time? Start with the [4-week plan](${B}/study-plan) and come back here the evening before.`,
  items: [
    note("plan-1h", {
      level: "Basic", title: "One hour before the interview, and the practice setup", tags: ["plan", "setup"],
      body: [
        { table: { columns: ["Minutes", "Do this", "Where"], rows: [
          ["0–10", "Say your introduction and one bug you found that mattered (how you found it, how you reported it), twice", `[HR round](${B}/hr-round): h01, h03`],
          ["10–20", "Test levels, the pyramid, boundary values and a decision table on the cart rule", `[Foundations](${B}/foundations): fd04, fd06; [Test design](${B}/test-design): td03, td05`],
          ["20–30", "Playwright locators, auto-waiting, web-first assertions and a page object", `[Playwright](${B}/playwright): pw04, pw06, pw07, pw09`],
          ["30–40", "An API test that checks status, body and schema, and the negative cases", `[API testing](${B}/api-testing): ap03, ap07, ap13`],
          ["40–50", "Why a test is flaky and how you fixed one without a retry; what a CI quality gate blocks", `[Flaky tests](${B}/flaky-tests): fl02, fl05; [CI quality gates](${B}/ci-gates): ci01`],
          ["50–60", "Design a framework for the practice app, then one troubleshooting story", `[Framework design](${B}/framework-design): fw01; [Troubleshooting](${B}/troubleshooting): t01`],
        ] } },
        { md: `**The practice app.** Download the [practice app](${DL}/README.md): a tiny shop with a sign-in page, 12 products you can filter, sort and search, a cart and a JSON API (\`/api/login\`, \`/api/products\`, \`/api/orders\`). It runs on your laptop with Node.js 22 or newer and no dependencies: \`node server.mjs\`, then open http://127.0.0.1:3300. All data is in memory and synthetic: two shoppers with example.com addresses and made-up products. Nothing here ever talks to a real site.` },
        { md: "**Planted on purpose.** The practice app has two bugs, a flaky mode and one accessibility problem, and the README says *where to look*, not what they are. **BUG-1** is in the quantity rule; **BUG-2** is in the order API's response; `?flaky=1&seed=N` on the products page makes the list arrive late on some seeds; and one page fails an automated accessibility rule. Several tasks find them; the tests that find them are kept in the suite and marked as known bugs, the way a real team does it." },
        { md: "**What you need:** Node.js 22 or newer for most tasks. `npm install` in the practice-app folder installs the pinned Playwright, axe and Vitest versions; `npx playwright install chromium` downloads the browser once. Python 3.10 or newer with `pip install pytest httpx jsonschema selenium` for the Python tasks. k6 is a single free binary. No Docker, no paid service, no account anywhere. CI workflows, Appium, cloud device grids and Cypress are shown and explained but were not run here." },
        { md: "**How to read the labels.** \"Run by the SynfraCore team on … (date)\" means the output on the page came from running that exact file against the practice app. Node.js tests re-run on every site build; pytest re-runs when the same versions are installed; browser, Selenium, Vitest and k6 runs were done once. \"Reviewed against … docs, not executed\" means the code was read against the official page on the date shown. Tool versions, certification details and standards change: each one shows the date it was last checked." },
      ],
    }),
  ],
};
