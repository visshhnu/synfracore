// QA & Test Automation workbook (PREP16, 2026-12-29): sources, verification
// helpers and stored outputs.
//
// Honesty rule (owner, Phase 10, carried forward): every "Run by the
// SynfraCore team on <engine> (<date>)" label, the code and the output on the
// page come from a stored RUN RECORD (runs/*.json, written by
// scripts/prep/qa-runs.mjs) against the practice app (practice-app/, started
// on 127.0.0.1 for every run). Three kinds:
// - build: node:test files on Node.js alone. Re-run on every predeploy by
//   scripts/test-prep-qa-automation.mjs and compared byte for byte.
// - py: pytest + httpx + jsonschema. Re-run by the same test when
//   PREP_QA_PYTHON points at a Python with the recorded versions.
// - once: Playwright (Chromium headless shell), Vitest, Selenium (Microsoft
//   Edge, headless) and k6, run once; the test checks each script's SHA-256
//   and the practice app's hashes instead.
// CI workflows, Appium, Cypress, Jest, Locust, cloud grids, visual snapshots
// and the Playwright agents are "Reviewed against <docs page>, read <date>,
// not executed". Definitions are never run-verified.
//
// All data is synthetic: "the practice app", a tiny shop with 12 products and
// two example.com users. Nothing outside localhost is ever tested or loaded.
import type { CodeBlock, GlossaryItem, Level, NoteItem, QaItem, Source, TaskItem, Verification } from "../types";
import buildRecords from "./runs/build-records.json";
import pyRecords from "./runs/py-records.json";
import onceRecords from "./runs/once-records.json";

export const CHECKED = "2026-12-29";
export const V = { lastChecked: CHECKED };
export const B = "/prep/qa-automation";
export const DL = "/downloads/prep/qa-automation";

export type RunRecord = { sha: string; command: string; output: string; exit: number; engine: string; date: string; check?: string };
const REC = { build: buildRecords as Record<string, RunRecord>, py: pyRecords as Record<string, RunRecord>, once: onceRecords as Record<string, RunRecord> };
const ok = (r: RunRecord | undefined): r is RunRecord => Boolean(r && r.exit === 0 && r.output.trim());

const s = (label: string, url: string): Source => ({ label, url });
const pw = (label: string, path: string) => s(`Playwright docs: ${label}`, `https://playwright.dev/docs/${path}`);
const se = (label: string, path: string) => s(`Selenium docs: ${label}`, `https://www.selenium.dev/documentation/${path}`);
const istqb = (label: string, path: string) => s(`ISTQB: ${label}`, `https://istqb.org/certifications/${path}`);
const gh = (label: string, path: string) => s(`GitHub Docs: ${label}`, `https://docs.github.com/en/${path}`);

export const S = {
  // Playwright
  pwIntro: pw("installation", "intro"),
  pwRelease: pw("release notes", "release-notes"),
  pwLocators: pw("locators", "locators"),
  pwActionability: pw("auto-waiting (actionability)", "actionability"),
  pwAssertions: pw("assertions", "test-assertions"),
  pwAuth: pw("authentication", "auth"),
  pwMock: pw("mock APIs", "mock"),
  pwTrace: pw("trace viewer", "trace-viewer-intro"),
  pwRetries: pw("retries", "test-retries"),
  pwParallel: pw("parallelism", "test-parallel"),
  pwSharding: pw("sharding", "test-sharding"),
  pwApi: pw("API testing", "api-testing"),
  pwA11y: pw("accessibility testing", "accessibility-testing"),
  pwAgents: pw("test agents", "test-agents"),
  pwCi: pw("setting up CI", "ci-intro"),
  pwMcp: s("Playwright MCP: introduction", "https://playwright.dev/mcp/introduction"),
  pwPython: s("Playwright for Python: installation", "https://playwright.dev/python/docs/intro"),
  // Selenium and Appium
  seManager: se("Selenium Manager", "selenium_manager/"),
  seWaits: se("waiting strategies", "webdriver/waits/"),
  seFinders: se("finding web elements", "webdriver/elements/finders/"),
  seOptions: se("browser options", "webdriver/drivers/options/"),
  seGrid: se("Grid", "grid/"),
  seBlog: s("Selenium blog (release posts)", "https://www.selenium.dev/blog/"),
  appium: s("Appium docs: introduction", "https://appium.io/docs/en/latest/intro/"),
  appiumInstall: s("Appium docs: install", "https://appium.io/docs/en/latest/quickstart/install/"),
  appium4: s("Appium docs: migrating from 3 to 4", "https://appium.io/docs/en/latest/guides/migrating-3-to-4/"),
  // Unit, API and load tools
  vitest: s("Vitest guide", "https://vitest.dev/guide/"),
  vitestMigration: s("Vitest migration guide", "https://vitest.dev/guide/migration"),
  jest: s("Jest: getting started", "https://jestjs.io/docs/getting-started"),
  jest30: s("Jest: upgrading to Jest 30", "https://jestjs.io/docs/upgrading-to-jest30"),
  pytest: s("pytest changelog", "https://docs.pytest.org/en/stable/changelog.html"),
  pytestCompat: s("pytest: backwards compatibility policy", "https://docs.pytest.org/en/stable/backwards-compatibility.html"),
  jsonSchema: s("JSON Schema Draft 2020-12", "https://json-schema.org/draft/2020-12/schema"),
  k6Install: s("Grafana k6 docs: install k6", "https://grafana.com/docs/k6/latest/set-up/install-k6/"),
  k6Thresholds: s("Grafana k6 docs: thresholds", "https://grafana.com/docs/k6/latest/using-k6/thresholds/"),
  k6Options: s("Grafana k6 docs: options reference", "https://grafana.com/docs/k6/latest/using-k6/k6-options/reference/"),
  k6Releases: s("GitHub: grafana/k6 releases", "https://github.com/grafana/k6/releases"),
  k6v2: s("GitHub: k6 v2.0.0 release notes", "https://github.com/grafana/k6/releases/tag/v2.0.0"),
  locust: s("Locust docs: quickstart", "https://docs.locust.io/en/stable/quickstart.html"),
  cypressChangelog: s("Cypress docs: changelog", "https://docs.cypress.io/app/references/changelog"),
  cypressMigration: s("Cypress docs: migration guide", "https://docs.cypress.io/app/references/migration-guide"),
  // Accessibility
  wcag22: s("W3C: WCAG 2.2 Recommendation", "https://www.w3.org/TR/WCAG22/"),
  wcagOverview: s("W3C WAI: WCAG standards overview", "https://www.w3.org/WAI/standards-guidelines/wcag/"),
  axe: s("GitHub: dequelabs/axe-core", "https://github.com/dequelabs/axe-core"),
  // CI
  ghSyntax: gh("workflow syntax for GitHub Actions", "actions/reference/workflows-and-actions/workflow-syntax"),
  ghArtifacts: gh("storing workflow data as artifacts", "actions/using-workflows/storing-workflow-data-as-artifacts"),
  ghCache: gh("caching dependencies", "actions/using-workflows/caching-dependencies-to-speed-up-workflows"),
  ghProtected: gh("about protected branches", "repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches"),
  ghRulesets: gh("about rulesets", "repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets"),
  ghHardening: gh("security hardening for GitHub Actions", "actions/security-for-github-actions/security-guides/security-hardening-for-github-actions"),
  checkout: s("GitHub: actions/checkout", "https://github.com/actions/checkout"),
  setupNode: s("GitHub: actions/setup-node", "https://github.com/actions/setup-node"),
  uploadArtifact: s("GitHub: actions/upload-artifact", "https://github.com/actions/upload-artifact"),
  // Certifications
  istqbAll: istqb("certifications", ""),
  ctfl: istqb("Certified Tester Foundation Level (CTFL) v4.0", "certified-tester-foundation-level-ctfl-v4-0/"),
  ctalTa: istqb("Advanced Level Test Analyst (CTAL-TA)", "certified-tester-advanced-level-test-analyst/"),
  ctalTae: istqb("Advanced Level Test Automation Engineering (CTAL-TAE) v2.0", "certified-tester-advanced-level-test-automation-engineering-ctal-tae-v2-0/"),
  ctAi: istqb("Certified Tester AI Testing (CT-AI)", "certified-tester-ai-testing-ct-ai/"),
  ctGenAi: istqb("Testing with Generative AI (CT-GenAI)", "gen-ai/"),
};

/** Read against the cited source on CHECKED, or on the date given. */
export const checked = (method: string, on: string = CHECKED): Verification => ({ status: "source-checked", method, checkedOn: on });
/** Plain teaching content with no changing facts. */
export const plain: Verification = { status: "author-reviewed", method: "Teaching content with no changing facts.", checkedOn: CHECKED };
/** A fact not yet checked against a current source. */
export const unchecked = (what: string): Verification => ({ status: "needs-verification", method: what, checkedOn: CHECKED });

export const code = (lang: string, label: string, text: string): CodeBlock => ({ label, lang, code: text });

type Base = { level: Level; title: string; tags: string[]; sources?: Source[]; why?: string; mistake?: [string, string]; volatile?: boolean };
const base = (id: string, b: Base) => ({
  id, level: b.level, title: b.title, tags: b.tags, sources: b.sources ?? [],
  ...(b.why ? { whyItMatters: b.why } : {}),
  ...(b.mistake ? { mistake: { mistake: b.mistake[0], fix: b.mistake[1] } } : {}),
  ...(b.volatile ? { volatile: V } : {}),
});

export const qa = (id: string, b: Base & { answer: string; v?: Verification }): QaItem => ({
  ...base(id, b), ...(b.volatile && b.v ? { volatile: { lastChecked: b.v.checkedOn } } : {}), type: "qa", answer: b.answer, verification: b.v ?? plain,
});
export const note = (id: string, b: Base & { body: NoteItem["body"]; v?: Verification }): NoteItem => ({
  ...base(id, b), ...(b.volatile && b.v ? { volatile: { lastChecked: b.v.checkedOn } } : {}), type: "note", body: b.body, verification: b.v ?? plain,
});
export const glossary = (id: string, b: Base & { terms: GlossaryItem["terms"]; v?: Verification }): GlossaryItem => ({ ...base(id, b), type: "glossary", terms: b.terms, verification: b.v ?? plain });

type Kind = "build" | "py" | "once";
type TaskArgs = Base & { task: string; tryIn?: string; codeLabel?: string; after?: TaskItem["after"] };

const LANG: Record<string, [string, string]> = {
  build: ["javascript", "Test (Node.js, node:test)"],
  py: ["python", "Test (Python, pytest)"],
  ".spec.ts": ["typescript", "Test (Playwright, TypeScript)"],
  ".test.ts": ["typescript", "Test (Vitest, TypeScript)"],
  ".selenium.py": ["python", "Script (Selenium, Python)"],
  ".k6.js": ["javascript", "Load test (k6)"],
};
/** Which once-kind a record is, from its engine label. */
const onceKind = (r: RunRecord) => (r.engine.startsWith("@playwright") ? ".spec.ts" : r.engine.startsWith("Vitest") ? ".test.ts" : r.engine.startsWith("Selenium") ? ".selenium.py" : ".k6.js");

const TRY: Record<string, string> = {
  build: "Node.js 22 or newer, nothing to install. Put the [practice app](" + DL + "/README.md) files in one folder, start it with `node server.mjs`, save this as `task.test.mjs` next to them, and run `node --test task.test.mjs` in a second terminal.",
  py: "Python 3.10 or newer with `pip install pytest httpx jsonschema`. Start the practice app (`node server.mjs`), save this as `test_task.py`, and run `pytest -q -rA test_task.py`.",
  ".spec.ts": "In the practice-app folder: `npm install` (the pinned `package.json` in the download), `npx playwright install chromium`, save this under `tests/`, then `npx playwright test`. The config starts the app for you.",
  ".test.ts": "In the practice-app folder: `npm install`, save this next to `pricing.mjs` as `task.test.ts`, then `npx vitest run`.",
  ".selenium.py": "Python 3.10 or newer with `pip install selenium`, and Microsoft Edge or Chrome installed (change `EdgeOptions`/`Edge` to `ChromeOptions`/`Chrome` for Chrome). Start the practice app, then `python task.py`. Selenium Manager fetches the matching driver on the first run.",
  ".k6.js": "Install k6 from the official page (a single binary; no account). Start the practice app, save this as `script.js`, run `k6 run script.js`. Point it only at localhost.",
};

const notYet = (id: string, b: TaskArgs, r: RunRecord | undefined): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [{ label: b.codeLabel ?? "Test", lang: "text", code: r?.command ?? "(no stored script)" }], after: b.after,
  expected: "No stored run for this task yet.", verification: unchecked("No usable run record for this task."),
});

function runTask(kind: Kind, id: string, b: TaskArgs): TaskItem {
  const r = REC[kind][id];
  if (!ok(r)) return notYet(id, b, r);
  const k = kind === "once" ? onceKind(r) : kind;
  const [lang, label] = LANG[k];
  const how = kind === "build"
    ? "Predeploy re-runs it against the practice app and compares the output byte for byte."
    : kind === "py"
      ? "Predeploy re-runs it and compares the output byte for byte when the same Python packages are installed."
      : "Run once, not on every build; the test checks the script and the practice app are unchanged since the run.";
  const outLabel = kind === "once" ? "Output of the stored run (run once; numbers and timings differ on another machine)" : "Output of the stored run (timings removed)";
  return {
    ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? TRY[k],
    solution: [{ label: b.codeLabel ?? label, lang, code: r.command }], after: b.after,
    output: { label: outLabel, text: r.output },
    verification: { status: "run-verified", method: `Run by the SynfraCore team on ${r.engine} (${r.date}): this exact file, against the downloadable practice app on localhost. ${how}`, checkedOn: r.date },
  };
}
/** Node.js-only test, re-run on every predeploy. */
export const buildTask = (id: string, b: TaskArgs) => runTask("build", id, b);
/** pytest test, re-run when the recorded Python packages are installed. */
export const pyTask = (id: string, b: TaskArgs) => runTask("py", id, b);
/** Browser, Vitest, Selenium or k6 run, done once. */
export const onceTask = (id: string, b: TaskArgs) => runTask("once", id, b);

/** Code reviewed against the docs, never executed (CI, Appium, cloud grids, paid or unavailable tools). */
export const docTask = (id: string, b: Base & { task: string; code: string; lang: string; codeLabel: string; expected: string; needs: string; docs: string; tryIn?: string; after?: TaskItem["after"] }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn,
  solution: [{ label: b.codeLabel, lang: b.lang, code: b.code }], expected: b.expected, after: b.after,
  verification: { status: "code-reviewed", engine: b.needs, method: `Reviewed against ${b.docs}, read ${CHECKED}, not executed.`, checkedOn: CHECKED },
});
