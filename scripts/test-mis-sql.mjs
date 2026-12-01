// Predeploy guard for the mis-executive interview bank (IP-6 §C) — re-runs
// every SQL `code` answer against a fresh load of the real practice
// dataset (public/datasets/mis/*.csv, via scripts/lib/load-mis-db.mjs) and
// compares the result against the committed snapshot in
// scripts/fixtures/mis-sql-expected.json. This is what makes "execute
// every SQL code answer" a build-time guarantee rather than a one-time
// check done by hand while writing the bank — if a future edit to the
// bank's SQL or to the dataset itself silently changes what a query
// returns, this fails loudly instead of leaving a wrong "verified" claim
// sitting in an answer's text.
//
// To intentionally update the snapshot after a real SQL answer change,
// run `node scripts/generate-mis-sql-fixtures.mjs` and commit the
// regenerated fixture file alongside the bank change.
//
// Run with: npm run test:mis-sql

import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { loadMisDb } from "./lib/load-mis-db.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-mistest-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

function isSqlTask(q) {
  if (q.role !== "mis-executive" || q.type !== "task" || !q.code) return false;
  const trimmed = q.code.trim();
  const head = trimmed.slice(0, 6).toUpperCase();
  return (head.startsWith("SELECT") || head.startsWith("WITH")) && trimmed.endsWith(";");
}

const { questions } = loadModule(join(ROOT, "lib/data/interview-bank/mis-executive.ts"));
const sqlTasks = questions.filter(isSqlTask);

let expected;
try {
  expected = JSON.parse(readFileSync(join(ROOT, "scripts/fixtures/mis-sql-expected.json"), "utf8"));
} catch {
  console.error("scripts/fixtures/mis-sql-expected.json is missing or invalid — run `node scripts/generate-mis-sql-fixtures.mjs` first.");
  process.exit(1);
}

const db = loadMisDb();
const failures = [];

for (const q of sqlTasks) {
  const snapshot = expected[q.id];
  if (!snapshot) {
    failures.push(`${q.id}: no snapshot found — run generate-mis-sql-fixtures.mjs and commit the result`);
    continue;
  }
  let rows;
  try {
    rows = db.prepare(q.code).all();
  } catch (err) {
    failures.push(`${q.id}: SQL failed to execute — ${err.message}`);
    continue;
  }
  if (rows.length !== snapshot.rowCount) {
    failures.push(`${q.id}: expected ${snapshot.rowCount} row(s), got ${rows.length}`);
    continue;
  }
  const actualFirstRows = JSON.stringify(rows.slice(0, 5));
  const expectedFirstRows = JSON.stringify(snapshot.firstRows);
  if (actualFirstRows !== expectedFirstRows) {
    failures.push(`${q.id}: first rows don't match snapshot — expected ${expectedFirstRows}, got ${actualFirstRows}`);
  }
}

// Also catch a snapshot entry left stale by a since-deleted/renamed question.
for (const id of Object.keys(expected)) {
  if (!sqlTasks.some((q) => q.id === id)) {
    failures.push(`${id}: snapshot exists but no matching SQL task question found — stale fixture entry`);
  }
}

if (failures.length > 0) {
  console.error(`\nmis-executive SQL verification failed (${failures.length} issue(s)):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log(`MIS SQL OK — ${sqlTasks.length} SQL answer(s) executed against the real dataset and matched the committed snapshot.`);
