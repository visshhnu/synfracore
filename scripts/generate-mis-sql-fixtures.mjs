// One-off generator for scripts/fixtures/mis-sql-expected.json — the
// committed snapshot scripts/test-mis-sql.mjs checks every SQL answer in
// the mis-executive interview bank against on every predeploy run. Not
// part of predeploy itself: run by hand (`node scripts/generate-mis-sql-
// fixtures.mjs`) only when a mis-executive SQL `code` answer is
// intentionally added or changed, then commit the updated fixture file
// alongside that bank change so the two never drift apart silently.
//
// A task question's `code` is treated as SQL (as opposed to an Excel
// formula, VBA macro, DAX measure, or pandas snippet) when it's a "task"
// question on the mis-executive role whose code, trimmed, starts with
// SELECT or WITH — every genuine SQL answer in the bank starts with one of
// those two keywords, and nothing else in the bank's code field does.

import { writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { loadMisDb } from "./lib/load-mis-db.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-misfix-"));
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
  // A trailing ";" is required too, not just a SELECT/WITH prefix — one
  // Power Query step-by-step answer happens to start with the English
  // word "Select" ("Select the rep_id column -> ...") and would otherwise
  // false-positive as SQL; every genuine SQL answer here ends with ";",
  // and no non-SQL code field does.
  return (head.startsWith("SELECT") || head.startsWith("WITH")) && trimmed.endsWith(";");
}

const { questions } = loadModule(join(ROOT, "lib/data/interview-bank/mis-executive.ts"));
const sqlTasks = questions.filter(isSqlTask);

const db = loadMisDb();
const fixtures = {};
const errors = [];

for (const q of sqlTasks) {
  try {
    const rows = db.prepare(q.code).all();
    fixtures[q.id] = { rowCount: rows.length, firstRows: rows.slice(0, 5) };
  } catch (err) {
    errors.push(`${q.id}: ${err.message}`);
  }
}

if (errors.length > 0) {
  console.error(`${errors.length} SQL answer(s) failed to execute:\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

const outDir = join(ROOT, "scripts/fixtures");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "mis-sql-expected.json"), JSON.stringify(fixtures, null, 2) + "\n");
console.log(`Wrote scripts/fixtures/mis-sql-expected.json — ${sqlTasks.length} SQL answer(s) executed and snapshotted.`);
