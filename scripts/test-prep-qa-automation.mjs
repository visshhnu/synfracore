// QA & Test Automation prep workbook gate (PREP16, 2026-12-29). Run with:
//   npm run test:prep-qa-automation   (self-test: node scripts/test-prep-qa-automation.mjs --self-test)
//
// Owner rules: no "run" label without a stored record; CI workflows, Appium,
// cloud grids, Cypress, Jest, Locust and Playwright's agents are reviewed,
// "not executed"; synthetic data only (example.com); nothing outside
// localhost. Records are written by scripts/prep/qa-runs.mjs. This gate checks
// the records, the practice app and the downloads; check:prep checks that the
// page text matches the records.
//
// 1. Downloads: public/downloads/prep/qa-automation equals
//    scripts/prep/qa-data.mjs's generate() byte for byte (the practice-app
//    files + the CI workflow), and ci04's code is that workflow.
// 2. Build records (runs/build, node:test on Node.js alone, against the
//    practice app): script SHA-256 and text equal the record; exit 0; an
//    engine and an ISO date; no error text or local path. RE-RUN on every
//    predeploy. Same Node.js version as the record: output compared byte for
//    byte. Another version: exit code and every test/summary line compared
//    (the reporter's layout can differ between Node.js versions).
// 3. pytest records (runs/py): checked the same way; re-run and compared
//    byte for byte when PREP_QA_PYTHON has the recorded versions, otherwise
//    skipped with a message.
// 4. Once records (runs/once: Playwright, Vitest, Selenium, k6): script
//    SHA-256 equals the record, exit 0; the practice app still hashes to
//    runs/app-hash.json (the files the once-runs used).
// 5. The planted behaviour the pages teach is still there: BUG-1
//    (validateQty(11) is true), the flaky seeds (1, 4 and 7 of 1–10 slow), and
//    BUG-2 shows in the re-run build records.
// 6. Synthetic data: every e-mail address in the downloads and records is
//    @example.com; no local user path in any record.
// 7. The page: run-verified exactly for the build + py + once records; every
//    code-reviewed item says "not executed"; 221 items. The practice workflow
//    is never in this repository's .github/workflows.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { buildSync } from "esbuild";
import { APP_DIR, APP_HASH, RECORDS, ROOT, appHash, engines, readRecords, readScript, runBuild, runPy, sha, tasksIn } from "./prep/qa-runs.mjs";
import { CI_FILE, OUT_DIR, generate } from "./prep/qa-data.mjs";

const require = createRequire(import.meta.url);
const ERROR_RE = /Traceback \(most recent|command not found|No such file or directory|^error:|ModuleNotFoundError|EADDRINUSE/m;
const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "");
// Built in pieces so this file holds no path of its own.
const LOCAL_PATH_RE = new RegExp(["[A-Za-z]:\\\\", "Users\\\\|", "/", "home/|/", "Users/|", "AppData"].join(""));
const EXPECTED_ITEMS = 221;
export const SLOW_SEEDS = [1, 4, 7];

/** Pure: generated downloads against the files on disk (name -> Buffer). */
export function downloadProblems(generated, onDisk) {
  const out = [];
  for (const [name, buf] of Object.entries(generated)) {
    if (!onDisk[name]) out.push(`downloads/${name}: generated but missing from public/downloads/prep/qa-automation`);
    else if (!Buffer.from(buf).equals(onDisk[name])) out.push(`downloads/${name}: differs from the practice app: run node scripts/prep/qa-data.mjs --write`);
  }
  for (const name of Object.keys(onDisk)) if (!(name in generated)) out.push(`downloads/${name}: on disk but not generated`);
  return out;
}

/** Pure: the summary lines of a node:test run (test names and counts), for a cross-version compare. */
export const testLines = (out) => (out ?? "").split("\n").filter((l) => /^\s*(✔|✖|⚠|﹣|ℹ (tests|suites|pass|fail|cancelled|skipped|todo) )/.test(l)).map((l) => l.trim().replace(/^⚠ (?=.* # )/u, "✖ "));

/** Pure: records against their scripts (and fresh re-runs, where made). */
export function recordProblems(kind, scripts, records, fresh = {}, exact = true) {
  const out = [];
  for (const [id, script] of Object.entries(scripts)) {
    const r = records[id];
    if (!r) { out.push(`${kind}/${id}: no record (run scripts/prep/qa-runs.mjs)`); continue; }
    if (r.sha !== sha(script) || r.command !== script) out.push(`${kind}/${id}: the script changed since its record: re-run it`);
    if (r.exit !== 0) out.push(`${kind}/${id}: record exited ${r.exit}`);
    if (!r.engine || !iso(r.date)) out.push(`${kind}/${id}: a record needs an engine and an ISO date`);
    if (!r.output?.trim()) out.push(`${kind}/${id}: record has no output`);
    if (ERROR_RE.test(r.output ?? "")) out.push(`${kind}/${id}: output contains error text`);
    if (LOCAL_PATH_RE.test(r.output ?? "") || LOCAL_PATH_RE.test(r.command ?? "")) out.push(`${kind}/${id}: a local user path is in the record`);
    if (r.check !== undefined) out.push(`${kind}/${id}: these records never carry a check`);
    const f = fresh[id];
    if (f && f.code !== 0) out.push(`${kind}/${id}: re-run exited ${f.code}`);
    if (f && exact && f.output !== r.output) out.push(`${kind}/${id}: re-run output differs from the record`);
    if (f && !exact && testLines(f.output).join("\n") !== testLines(r.output).join("\n")) out.push(`${kind}/${id}: re-run tests or counts differ from the record`);
  }
  for (const id of Object.keys(records)) if (!(id in scripts)) out.push(`${kind}/${id}: record without a script`);
  return out;
}

/** Pure: the practice app now against the hashes stored at the runs. */
export function appHashProblems(now, stored) {
  const out = [];
  for (const [k, h] of Object.entries(now)) if (stored[k] !== h) out.push(`practice app: ${k} changed since the tasks ran: re-run scripts/prep/qa-runs.mjs (--build, --py and --once)`);
  for (const k of Object.keys(stored)) if (!(k in now)) out.push(`practice app: ${k} is stored but no longer in the app`);
  return out;
}

/** Pure: what the pages teach about the planted behaviour. */
export function plantedProblems(pricing) {
  const out = [];
  if (pricing.validateQty(11) !== true) out.push("pricing.mjs: BUG-1 is gone (validateQty(11) is no longer true): update td04, ut04, ap10, pw17 and re-run");
  if (pricing.validateQty(10) !== true || pricing.validateQty(0) !== false) out.push("pricing.mjs: the 1-to-10 rule changed");
  const slow = Array.from({ length: 10 }, (_, i) => i + 1).filter((s) => pricing.flakyDelay(s) > 0);
  if (slow.join(",") !== SLOW_SEEDS.join(",")) out.push(`pricing.mjs: flaky seeds are [${slow}], the pages say [${SLOW_SEEDS}]`);
  return out;
}

/** Pure: synthetic-data problems in one text. */
export function syntheticProblems(name, text) {
  const out = [];
  for (const m of text.matchAll(/[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/g)) if (m[1].toLowerCase() !== "example.com") out.push(`${name}: e-mail address outside example.com: ${m[0]}`);
  return out;
}

/** Pure: the page's claims against the records. */
export function workbookProblems(wb, runIds, ciYml, expectedItems = EXPECTED_ITEMS) {
  const out = [];
  const ids = new Set(runIds);
  const all = wb.sections.flatMap((s) => s.items);
  const items = new Map(all.map((i) => [i.id, i]));
  if (all.length !== expectedItems) out.push(`the workbook has ${all.length} items, the task's table says ${expectedItems}`);
  for (const id of ids) {
    const i = items.get(id);
    if (!i || i.type !== "task") { out.push(`${id}: has a run record but no task`); continue; }
    if (i.verification?.status !== "run-verified") out.push(`${id}: has a run record but shows "${i.verification?.status}"`);
  }
  for (const i of items.values()) {
    const v = i.verification ?? {};
    if (v.status === "run-verified" && !ids.has(i.id)) out.push(`${i.id}: shown as run but has no run record`);
    if (v.status === "code-reviewed" && !/not executed/.test(v.method ?? "")) out.push(`${i.id}: a reviewed item must say "not executed"`);
  }
  const ci = items.get("ci04");
  if (!ci || ci.solution?.[0]?.code !== (ciYml ?? "").replace(/\n+$/, "")) out.push(`ci04: the workflow shown differs from downloads/${CI_FILE}`);
  return out;
}

/** Pure: the practice workflow must never be a real workflow of this repository. */
export function realWorkflowProblems(files) {
  return Object.entries(files).filter(([, text]) => text.includes("SynfraCore QA & Test Automation workbook")).map(([name]) => `.github/workflows/${name}: the practice workflow must not be a real workflow here`);
}

function loadModule(entry) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-qa-wb-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, entry)], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs"));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

async function main() {
  const problems = [];
  const notes = [];

  const generated = generate();
  const onDisk = existsSync(OUT_DIR) ? Object.fromEntries(readdirSync(OUT_DIR).map((n) => [n, readFileSync(join(OUT_DIR, n))])) : {};
  problems.push(...downloadProblems(generated, onDisk));

  // Build records: re-run every time.
  const build = tasksIn("build");
  const buildRecs = readRecords(RECORDS.build);
  const fresh = {};
  for (const [id, t] of Object.entries(build)) fresh[id] = await runBuild(t);
  const recorded = Object.values(buildRecs)[0]?.engine ?? "";
  const exact = recorded.startsWith(`Node.js ${process.version} `);
  if (!exact) notes.push(`build tasks re-run on Node.js ${process.version}; the records are from "${recorded.split(" (")[0]}", so tests and counts were compared, not the exact layout`);
  problems.push(...recordProblems("build", Object.fromEntries(Object.entries(build).map(([id, t]) => [id, readScript(t.path)])), buildRecs, fresh, exact));
  if (!/BUG-2/.test(fresh.ap09?.output ?? "") || !/BUG-1/.test(fresh.td04?.output ?? "")) problems.push("build re-run: the BUG-1/BUG-2 todo lines are missing from td04/ap09");

  // pytest records: re-run when the recorded versions are installed.
  const py = tasksIn("py");
  const pyRecs = readRecords(RECORDS.py);
  const pyFresh = {};
  const pyBin = process.env.PREP_QA_PYTHON;
  if (pyBin && existsSync(pyBin)) {
    const e = await engines("py", { py: pyBin });
    const want = Object.values(pyRecs)[0]?.engine;
    if (e.all === want) for (const [id, t] of Object.entries(py)) pyFresh[id] = await runPy(t, pyBin);
    else notes.push(`pytest tasks not re-run: PREP_QA_PYTHON has "${e.all}", the records have "${want}"`);
  } else notes.push("pytest tasks not re-run: set PREP_QA_PYTHON to a Python with the recorded pytest, httpx and jsonschema versions to re-run them");
  problems.push(...recordProblems("py", Object.fromEntries(Object.entries(py).map(([id, t]) => [id, readScript(t.path)])), pyRecs, pyFresh));

  // Once records: script hashes and the practice app they ran against.
  const once = tasksIn("once");
  const onceRecs = readRecords(RECORDS.once);
  problems.push(...recordProblems("once", Object.fromEntries(Object.entries(once).map(([id, t]) => [id, readScript(t.path)])), onceRecs));
  problems.push(...appHashProblems(appHash(), readRecords(APP_HASH)));

  const pricing = await import(pathToFileURL(join(APP_DIR, "pricing.mjs")).href);
  problems.push(...plantedProblems(pricing));

  for (const [name, buf] of Object.entries(onDisk)) problems.push(...syntheticProblems(`downloads/${name}`, buf.toString("utf8")));
  for (const f of Object.values(RECORDS)) for (const [id, rec] of Object.entries(readRecords(f))) problems.push(...syntheticProblems(`${f.slice(ROOT.length + 1).replace(/\\/g, "/")} ${id}`, `${rec.command}\n${rec.output}`));

  const { qaAutomation } = loadModule("lib/data/prep/qa-automation/index.ts");
  problems.push(...workbookProblems(qaAutomation, [...Object.keys(build), ...Object.keys(py), ...Object.keys(once)], onDisk[CI_FILE]?.toString("utf8")));
  const wfDir = join(ROOT, ".github", "workflows");
  if (existsSync(wfDir)) problems.push(...realWorkflowProblems(Object.fromEntries(readdirSync(wfDir).map((n) => [n, readFileSync(join(wfDir, n), "utf8")]))));

  if (problems.length) { console.log(`test:prep-qa-automation — FAIL, ${problems.length} problem(s):`); for (const p of problems) console.log(`  - ${p}`); process.exit(1); }
  for (const n of notes) console.log(`  note: ${n}`);
  console.log(`test:prep-qa-automation — OK: ${Object.keys(onDisk).length} downloads identical to the practice app; ${Object.keys(build).length} build record(s) re-run against the practice app (${exact ? "output identical" : "tests and counts identical"}); ${Object.keys(py).length} pytest record(s) match their scripts (${Object.keys(pyFresh).length} re-run); ${Object.keys(once).length} once-run record(s) match their scripts and the app hash; BUG-1, BUG-2 and the flaky seeds as taught; the page claims exactly these.`);
}

function selfTest() {
  let fail = 0;
  const hit = (name, probs, needle) => { if (!probs.some((p) => p.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  const clean = (name, probs) => { if (probs.length) { fail++; console.log(`  FAIL: ${name} — flagged: ${probs[0]}`); } };
  const js = "test('x', () => {});";
  const out = "✔ x\nℹ tests 1\nℹ pass 1";
  const r = { sha: sha(js), command: js, output: out, exit: 0, engine: "Node.js v24 (node:test)", date: "2026-12-29" };
  clean("clean record", recordProblems("build", { ap03: js }, { ap03: r }, { ap03: { code: 0, output: out } }));
  hit("no record", recordProblems("build", { ap03: js }, {}), "no record");
  hit("script edited", recordProblems("build", { ap03: js + "\n" }, { ap03: r }), "changed since");
  hit("re-run differs", recordProblems("build", { ap03: js }, { ap03: r }, { ap03: { code: 0, output: out + " " } }), "differs from the record");
  clean("other Node.js, same tests", recordProblems("build", { ap03: js }, { ap03: r }, { ap03: { code: 0, output: "▶ suite\n✔ x\nℹ tests 1\nℹ pass 1\nℹ duration_ms 3" } }, false));
  hit("other Node.js, a test changed", recordProblems("build", { ap03: js }, { ap03: r }, { ap03: { code: 0, output: "✖ x\nℹ tests 1\nℹ fail 1" } }, false), "tests or counts differ");
  // A failing todo test: Node.js 24 prints ⚠, Node.js 22 (.nvmrc, CI) prints ✖. Both directions are equal.
  const todo24 = "✔ x\n⚠ y # BUG-1: open\nℹ tests 2\nℹ pass 1\nℹ todo 1";
  const todo22 = "✔ x\n✖ y # BUG-1: open\nℹ tests 2\nℹ pass 1\nℹ todo 1";
  clean("todo icon: Node 24 record, Node 22 re-run", recordProblems("build", { ap03: js }, { ap03: { ...r, output: todo24 } }, { ap03: { code: 0, output: todo22 } }, false));
  clean("todo icon: Node 22 record, Node 24 re-run", recordProblems("build", { ap03: js }, { ap03: { ...r, output: todo22 } }, { ap03: { code: 0, output: todo24 } }, false));
  hit("todo icon: a different todo test is still caught", recordProblems("build", { ap03: js }, { ap03: { ...r, output: todo24 } }, { ap03: { code: 0, output: todo22.replace("✖ y", "✖ z") } }, false), "tests or counts differ");
  if (testLines("⚠ warning without a todo directive").join() !== "⚠ warning without a todo directive") { fail++; console.log("  FAIL: ⚠ without ' # ' must stay ⚠"); }
  hit("re-run fails", recordProblems("build", { ap03: js }, { ap03: r }, { ap03: { code: 1, output: out } }), "re-run exited 1");
  hit("failed record", recordProblems("once", { pw03: js }, { pw03: { ...r, exit: 1 } }), "exited 1");
  hit("no date", recordProblems("build", { ap03: js }, { ap03: { ...r, date: "today" } }), "ISO date");
  hit("error text", recordProblems("py", { ap05: js }, { ap05: { ...r, output: "ModuleNotFoundError: No module named httpx" } }), "error text");
  const lp = ["C:", "Users", "someone", "x"].join("\\");
  hit("local path", recordProblems("once", { ut04: js }, { ut04: { ...r, output: ` RUN  v5 ${lp}` } }), "local user path");
  hit("check on a run", recordProblems("build", { ap03: js }, { ap03: { ...r, check: "x" } }), "never carry a check");
  hit("orphan record", recordProblems("build", {}, { ap03: r }), "record without a script");
  const g = { "server.mjs": Buffer.from("x\n") };
  clean("clean downloads", downloadProblems(g, { "server.mjs": Buffer.from("x\n") }));
  hit("download edited", downloadProblems(g, { "server.mjs": Buffer.from("y\n") }), "differs");
  hit("download missing", downloadProblems(g, {}), "missing");
  hit("stray download", downloadProblems(g, { "server.mjs": Buffer.from("x\n"), "x.zip": Buffer.from("") }), "not generated");
  clean("app unchanged", appHashProblems({ a: "1" }, { a: "1" }));
  hit("app changed", appHashProblems({ a: "2" }, { a: "1" }), "changed since");
  hit("app file dropped", appHashProblems({}, { a: "1" }), "no longer in the app");
  const buggy = { validateQty: (n) => Number.isInteger(n) && n >= 1 && n <= 11, flakyDelay: (s) => (SLOW_SEEDS.includes(s) ? 900 : 0) };
  clean("planted behaviour as taught", plantedProblems(buggy));
  hit("BUG-1 fixed silently", plantedProblems({ ...buggy, validateQty: (n) => Number.isInteger(n) && n >= 1 && n <= 10 }), "BUG-1 is gone");
  hit("flaky seeds moved", plantedProblems({ ...buggy, flakyDelay: (s) => (s === 2 ? 900 : 0) }), "flaky seeds");
  clean("example.com address", syntheticProblems("t", "asha.r@example.com"));
  hit("real-looking address", syntheticProblems("t", "someone@mail.invalid"), "outside example.com");
  const task = (id, status, method = "m", code) => ({ id, type: "task", verification: { status, method }, ...(code ? { solution: [{ code }] } : {}) });
  const wb = (...items) => ({ sections: [{ items }] });
  const yml = "name: tests\n";
  clean("clean page", workbookProblems(wb(task("ap03", "run-verified"), task("ci04", "code-reviewed", "Reviewed, not executed.", "name: tests")), ["ap03"], yml, 2));
  hit("run task not run-verified", workbookProblems(wb(task("ap03", "author-reviewed"), task("ci04", "code-reviewed", "not executed", "name: tests")), ["ap03"], yml, 2), 'shows "author-reviewed"');
  hit("stray run", workbookProblems(wb(task("ap03", "run-verified"), task("fd01", "run-verified"), task("ci04", "code-reviewed", "not executed", "name: tests")), ["ap03"], yml, 3), "no run record");
  hit("reviewed without not executed", workbookProblems(wb(task("ci04", "code-reviewed", "Reviewed.", "name: tests")), [], yml, 1), "not executed");
  hit("workflow shown differs", workbookProblems(wb(task("ci04", "code-reviewed", "not executed", "name: other")), [], yml, 1), "differs from downloads");
  hit("item count", workbookProblems(wb(task("ci04", "code-reviewed", "not executed", "name: tests")), [], yml, 221), "the task's table says 221");
  clean("no practice workflow in the repo", realWorkflowProblems({ "ci.yml": "name: ci" }));
  hit("practice workflow in the repo", realWorkflowProblems({ "tests.yml": "# Practice file from the SynfraCore QA & Test Automation workbook." }), "must not be a real workflow");
  console.log(fail ? `test:prep-qa-automation self-test — ${fail} FAIL` : "test:prep-qa-automation self-test — OK (37 cases)");
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) selfTest();
else await main();
