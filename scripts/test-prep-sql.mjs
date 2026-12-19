// MIS prep workbook — SQL re-run gate (Phase 3, 2026-12-19).
// Run with: npm run test:prep-sql   (self-test: node scripts/test-prep-sql.mjs --self-test)
//
// The workbook shows the STORED output of each SQL task, from a real run on
// MariaDB 10.11 (lib/data/prep/mis/sql-results.json; check:prep keeps it
// byte for byte equal to the source workbook's file). This gate re-runs each
// task's SQLite version (TaskItem.sqlite: its own code, or the MySQL query
// itself when `same`) with node:sqlite against the DOWNLOADABLE CSVs
// (public/downloads/prep/mis/) and fails if it does not reproduce the stored
// output — so the downloads, the stored output and the shown query can't
// drift apart. A task whose SQLite version is `none` is listed, not run.
// No MariaDB, sql.js or pandas job (Phase 0 decision).
//
// It also re-counts MIS_DATASET_FACTS (the numbers the "Start here" page
// states) from the same CSVs.
//
// Compared: the LAST result set a task printed (the answer; earlier sets of
// a multi-statement task are setup). Order: ORDER_KEYS below are the column
// indexes of each query's ORDER BY; rows that tie on them may come in any
// order (engines order ties differently). Without an entry every column is a
// key (exact order). LIMIT tasks run without their LIMIT and the stored rows
// must be the first rows up to ties (scripts/lib/compare-results.mjs).
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";
import { loadPrepMisDb, runScript } from "./lib/load-prep-mis-db.mjs";
import { compareResult } from "./lib/compare-results.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-test-prep-sql-"));
  const out = join(dir, "mod.cjs");
  try {
    const r = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(out, r.outputFiles[0].contents);
    return require(out);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** ORDER BY column indexes (0-based) where ties are possible; `limit` for LIMIT queries. */
export const ORDER_KEYS = {
  S01: { keys: [1] }, S04: { keys: [1] }, S06: { keys: [1] }, S11: { keys: [4] }, S11b: { keys: [1] },
  S13: { keys: [1, 2] }, S14: { keys: [0, 1] }, S17: { keys: [1], limit: 8 }, S19: { keys: [4], limit: 10 },
  S20: { keys: [2] }, S23: { keys: [1] }, S24: { keys: [2] },
};

/** Runs every task; returns { problems, ran, skipped }. `tasks` are TaskItems. */
export function checkTasks(db, tasks) {
  const problems = [], ran = [], skipped = [];
  for (const t of tasks) {
    const id = t.id.replace(/^s/, "S");
    const sets = t.output?.sets;
    if (!t.sqlite) { problems.push(`${id}: no sqlite field`); continue; }
    if ("none" in t.sqlite) { skipped.push(`${id} (${t.sqlite.none.split(":")[0]})`); continue; }
    if (!sets?.length) { problems.push(`${id}: no stored output to compare`); continue; }
    const opts = ORDER_KEYS[id] ?? {};
    let code = "code" in t.sqlite ? t.sqlite.code : t.solution[0].code;
    if (opts.limit !== undefined) {
      const stripped = code.replace(/\s*LIMIT\s+\d+\s*;\s*$/i, ";");
      if (stripped === code) { problems.push(`${id}: ORDER_KEYS has a limit but the query has no final LIMIT`); continue; }
      code = stripped;
    }
    let rows;
    try { rows = runScript(db, code); } catch (e) { problems.push(`${id}: SQLite error: ${e.message}`); continue; }
    const p = compareResult(sets[sets.length - 1], rows, opts);
    if (p.length) problems.push(`${id}: ${p.slice(0, 2).join(" | ")}`);
    else ran.push(id);
  }
  return { problems, ran, skipped };
}

/** MIS_DATASET_FACTS vs the CSVs. */
export function checkFacts(db, F) {
  const one = (sql) => Object.values(db.prepare(sql).get())[0];
  const got = {
    claims: one("SELECT COUNT(*) FROM claims"),
    firstReceived: one("SELECT substr(MIN(received_date), 1, 7) FROM claims"),
    lastReceived: one("SELECT substr(MAX(received_date), 1, 7) FROM claims"),
    policies: one("SELECT COUNT(*) FROM policies"),
    insurers: one("SELECT COUNT(*) FROM insurers"),
    psuInsurers: one("SELECT COUNT(*) FROM insurers WHERE insurer_type = 'PSU'"),
    hospitals: one("SELECT COUNT(*) FROM hospitals"),
    cities: one("SELECT COUNT(DISTINCT city) FROM hospitals"),
    employees: one("SELECT COUNT(*) FROM employees"),
    processors: one("SELECT COUNT(DISTINCT processed_by) FROM claims"),
    status: Object.fromEntries(db.prepare("SELECT claim_status AS s, COUNT(*) AS n FROM claims GROUP BY claim_status").all().map((r) => [r.s, r.n])),
    duplicatePayments: one("SELECT COUNT(*) - COUNT(DISTINCT utr_no) FROM claim_payments"),
  };
  const problems = [];
  for (const k of Object.keys(got)) {
    const a = JSON.stringify(k === "status" ? Object.fromEntries(Object.entries(got[k]).sort()) : got[k]);
    const b = JSON.stringify(k === "status" ? Object.fromEntries(Object.entries(F[k] ?? {}).sort()) : F[k]);
    if (a !== b) problems.push(`MIS_DATASET_FACTS.${k} is ${b}; the CSVs give ${a}`);
  }
  for (const k of Object.keys(F)) if (!(k in got)) problems.push(`MIS_DATASET_FACTS.${k} is not re-counted by this test (add it)`);
  return problems;
}

const { sqlTasks } = loadModule(join(ROOT, "lib/data/prep/mis/sql-tasks.ts"));
const { sqlTasksAdvanced } = loadModule(join(ROOT, "lib/data/prep/mis/sql-tasks-advanced.ts"));
const { MIS_DATASET_FACTS } = loadModule(join(ROOT, "lib/data/prep/mis/downloads.ts"));
const db = loadPrepMisDb();
const tasks = [...sqlTasks.items, ...sqlTasksAdvanced.items].filter((i) => i.type === "task");
if (tasks.length !== 27) { console.error(`test:prep-sql — expected 27 SQL tasks, found ${tasks.length}`); process.exit(1); }

if (process.argv.includes("--self-test")) {
  let fail = 0;
  const clone = () => JSON.parse(JSON.stringify(tasks));
  const expect = (name, mutate, needle) => {
    const ts = clone(); mutate(ts);
    if (!checkTasks(db, ts).problems.some((x) => x.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); }
  };
  const t = (ts, id) => ts.find((x) => x.id === id);
  if (checkTasks(db, clone()).problems.length) { fail++; console.log("  FAIL: real data is not clean"); }
  expect("stored cell edited", (ts) => { const s = t(ts, "s01").output.sets; s[s.length - 1].rows[0][1] = "999999"; }, "S01:");
  expect("stored total edited", (ts) => { const s = t(ts, "s03").output.sets; s[s.length - 1].total += 1; }, "S03:");
  expect("SQLite version changed", (ts) => { t(ts, "s08").sqlite = { code: t(ts, "s08").sqlite.code.replace(/\+ 1e-9/g, "+ 0.5") }; }, "S08:");
  expect("query that fails", (ts) => { t(ts, "s02").sqlite = { code: "SELECT nope FROM nowhere;" }; }, "SQLite error");
  expect("missing sqlite", (ts) => { delete t(ts, "s05").sqlite; }, "no sqlite field");
  expect("rows out of key order", (ts) => { const s = t(ts, "s06").output.sets; const r = s[s.length - 1].rows; [r[0], r[r.length - 1]] = [r[r.length - 1], r[0]]; }, "S06:");
  if (!checkFacts(db, { ...MIS_DATASET_FACTS, claims: MIS_DATASET_FACTS.claims + 1 }).some((x) => x.includes("claims"))) { fail++; console.log("  FAIL: wrong claim count not caught"); }
  if (!checkFacts(db, { ...MIS_DATASET_FACTS, status: { ...MIS_DATASET_FACTS.status, Pending: 1 } }).some((x) => x.includes("status"))) { fail++; console.log("  FAIL: wrong status mix not caught"); }
  console.log(fail ? `test:prep-sql self-test — ${fail} failed` : "test:prep-sql self-test — all checks passed.");
  process.exit(fail ? 1 : 0);
}

const { problems, ran, skipped } = checkTasks(db, tasks);
problems.push(...checkFacts(db, MIS_DATASET_FACTS));
console.log(`test:prep-sql — ${tasks.length} SQL tasks: ${ran.length} re-run in SQLite and match the stored MariaDB output; ${skipped.length} with no SQLite version: ${skipped.join(", ") || "none"}.`);
if (problems.length) {
  console.error(`\nFAIL — ${problems.length} problem(s):`);
  for (const x of problems) console.error(`  - ${x}`);
  process.exit(1);
}
console.log("test:prep-sql — SQLite re-runs and dataset facts: Pass.");
