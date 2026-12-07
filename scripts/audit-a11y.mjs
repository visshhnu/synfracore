// CC-TASK-T1 Part 4: manual accessibility audit — axe-core, injected into
// real pages through Playwright.
//
// Run with: npm run audit:a11y
//
// NOT part of predeploy (too slow, and it needs a running server and a
// browser). Run it by hand after UI changes.
//
// By default this starts its own dev server (`next dev --webpack`, the
// same mode as `npm run dev`) on a spare port, audits the pages below, and
// stops the server again. To audit a server that is already running —
// local or a preview URL — set A11Y_BASE_URL:
//
//   A11Y_BASE_URL=http://localhost:3000 npm run audit:a11y
//
// Options (environment variables):
//   A11Y_BASE_URL   audit this origin instead of starting a dev server
//   A11Y_PATHS      comma-separated paths, replacing the default list
//   A11Y_THEME      "dark" (default — the site's default) or "light"
//   A11Y_VERBOSE=1  print every failing element, not just the first 5
//   A11Y_EXTRA_CSS  CSS injected into every page before the audit — for
//                   trying a colour change before committing to it, e.g.
//                   A11Y_EXTRA_CSS=":root{--text-4:#8291A8}"
//
// Reports WCAG 2.0/2.1 A + AA rule failures. Exit code is 1 when any
// critical or serious issue is found, 0 otherwise — so it can gate a
// release by hand without being wired into the build.
//
// First run on a new machine: `npx playwright install chromium`.

import { spawn, execSync } from "node:child_process";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

const DEFAULT_PATHS = [
  "/",
  "/learn/railway",
  "/academies/data/statistics/overview",
  "/emr-practice/case-01",
  "/daily",
  "/question-bank",
  "/hi/learn/teaching/child-development-pedagogy/learning-theories",
];

const PATHS = process.env.A11Y_PATHS ? process.env.A11Y_PATHS.split(",").map((s) => s.trim()).filter(Boolean) : DEFAULT_PATHS;
const THEME = process.env.A11Y_THEME === "light" ? "light" : "dark";
const VERBOSE = process.env.A11Y_VERBOSE === "1";
const PORT = 3217;

let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("audit:a11y — Playwright is not installed. Run `npm install`, then `npx playwright install chromium`.");
  process.exit(2);
}
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function reachable(url) {
  try {
    const res = await fetch(url, { redirect: "manual" });
    return res.status > 0;
  } catch {
    return false;
  }
}

let devServer = null;

function stopDevServer() {
  if (!devServer || devServer.killed) return;
  try {
    if (process.platform === "win32") execSync(`taskkill /pid ${devServer.pid} /T /F`, { stdio: "ignore" });
    else process.kill(-devServer.pid, "SIGTERM");
  } catch {
    // already gone
  }
  devServer = null;
}

async function startDevServer() {
  const base = `http://localhost:${PORT}`;
  console.log(`audit:a11y — starting \`next dev --webpack\` on port ${PORT} …`);
  devServer = spawn("npx", ["next", "dev", "--webpack", "-p", String(PORT)], {
    cwd: ROOT,
    shell: true,
    stdio: "ignore",
    detached: process.platform !== "win32",
  });
  process.on("exit", stopDevServer);
  process.on("SIGINT", () => { stopDevServer(); process.exit(130); });

  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    if (await reachable(base)) return base;
    await new Promise((r) => setTimeout(r, 1500));
  }
  stopDevServer();
  console.error("audit:a11y — dev server did not come up within 2 minutes.");
  process.exit(2);
}

const baseUrl = (process.env.A11Y_BASE_URL ?? (await startDevServer())).replace(/\/$/, "");

let browser;
try {
  browser = await chromium.launch();
} catch (err) {
  stopDevServer();
  console.error(`audit:a11y — could not launch Chromium (${String(err.message).split("\n")[0]}). Run \`npx playwright install chromium\`.`);
  process.exit(2);
}

const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
// The site reads its theme from localStorage before first paint (see the
// inline script in app/layout.tsx), so set it before any page script runs.
await context.addInitScript((theme) => {
  try { window.localStorage.setItem("theme", theme); } catch { /* storage blocked */ }
}, THEME);

const IMPACTS = ["critical", "serious", "moderate", "minor"];
const results = [];

for (const path of PATHS) {
  const page = await context.newPage();
  const row = { path, status: null, counts: { critical: 0, serious: 0, moderate: 0, minor: 0 }, violations: [], error: null };
  try {
    // First hit on a dev server compiles the route — allow for that.
    const res = await page.goto(baseUrl + path, { waitUntil: "load", timeout: 180_000 });
    row.status = res?.status() ?? null;
    await page.waitForLoadState("networkidle", { timeout: 20_000 }).catch(() => {});
    await page.waitForTimeout(1500); // client components (Clerk, static JSON fetches) settle
    if (process.env.A11Y_EXTRA_CSS) await page.addStyleTag({ content: process.env.A11Y_EXTRA_CSS });
    await page.evaluate(axeSource);
    const axeResult = await page.evaluate(async () => {
      return await axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
        resultTypes: ["violations"],
      });
    });
    for (const v of axeResult.violations) {
      const impact = IMPACTS.includes(v.impact) ? v.impact : "minor";
      row.counts[impact] += v.nodes.length;
      row.violations.push({
        id: v.id,
        impact,
        help: v.help,
        nodes: v.nodes.map((n) => ({
          target: n.target.join(" "),
          html: n.html.slice(0, 200),
          summary: (n.failureSummary ?? "").replace(/\s+/g, " ").slice(0, 300),
        })),
      });
    }
  } catch (err) {
    row.error = String(err.message).split("\n")[0];
  }
  results.push(row);
  await page.close();
}

await browser.close();
stopDevServer();

// ── Report ────────────────────────────────────────────────────────────
console.log(`\naudit:a11y — axe-core (WCAG 2.x A + AA), ${THEME} theme, ${baseUrl}\n`);
console.log("  critical  serious  moderate  minor  page");
for (const r of results) {
  if (r.error) { console.log(`  ERROR                               ${r.path} — ${r.error}`); continue; }
  const c = r.counts;
  const cell = (n, w) => String(n).padStart(w - 2).padEnd(w);
  console.log(`  ${cell(c.critical, 10)}${cell(c.serious, 9)}${cell(c.moderate, 10)}${cell(c.minor, 7)}${r.path}${r.status && r.status !== 200 ? `  (HTTP ${r.status})` : ""}`);
}

for (const r of results) {
  if (r.violations.length === 0) continue;
  console.log(`\n── ${r.path}`);
  for (const v of r.violations.sort((x, y) => IMPACTS.indexOf(x.impact) - IMPACTS.indexOf(y.impact))) {
    console.log(`  [${v.impact}] ${v.id} — ${v.help} (${v.nodes.length} element${v.nodes.length === 1 ? "" : "s"})`);
    const shown = VERBOSE ? v.nodes : v.nodes.slice(0, 5);
    for (const n of shown) console.log(`      ${n.target}\n        ${n.html.replace(/\s+/g, " ")}`);
    if (shown.length < v.nodes.length) console.log(`      … ${v.nodes.length - shown.length} more (A11Y_VERBOSE=1 to list all)`);
  }
}

const outDir = join(ROOT, "reports", "a11y");
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `a11y-${THEME}.json`);
writeFileSync(outFile, JSON.stringify({ baseUrl, theme: THEME, results }, null, 2) + "\n");
console.log(`\nFull results: ${outFile.replace(ROOT, ".").replace(/\\/g, "/")}`);

const blocking = results.reduce((n, r) => n + r.counts.critical + r.counts.serious, 0);
const errored = results.filter((r) => r.error).length;
if (errored > 0) {
  console.error(`\naudit:a11y — ${errored} page(s) could not be audited.`);
  process.exit(2);
}
if (blocking > 0) {
  console.error(`\naudit:a11y — ${blocking} critical/serious issue(s) across ${results.length} page(s).`);
  process.exit(1);
}
console.log(`\naudit:a11y — no critical or serious issues across ${results.length} page(s).`);
