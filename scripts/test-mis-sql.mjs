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
import { DatabaseSync } from "node:sqlite";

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

function check(label, condition, detail) {
  if (!condition) failures.push(`${label}: ${detail}`);
}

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

// ───────────────────────── PE-1 Wave 1: /academies/data/sql/fundamentals ─────────────────────────
// That page's :::simple boxes use a tiny, invented customers/orders
// example (not the MIS CSVs — this is the generic SQL Fundamentals page,
// not the mis-executive one) to illustrate INNER vs. LEFT JOIN and
// ROW_NUMBER()/PARTITION BY. Rather than trust the claimed answers by
// hand, this actually builds that tiny example in a throwaway in-memory
// SQLite database and runs the real queries against it.
{
  const toy = new DatabaseSync(":memory:");
  toy.exec(`
    CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
    CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL);
    INSERT INTO customers VALUES (1, 'Asha'), (2, 'Vikram'), (3, 'Neha');
    INSERT INTO orders VALUES (1, 1, 200), (2, 1, 50), (3, 2, 80);
  `);

  const innerRows = toy.prepare(
    "SELECT c.name FROM customers c INNER JOIN orders o ON c.id = o.customer_id"
  ).all();
  check("pe1-sql-fundamentals: INNER JOIN of 3 customers (Asha x2 orders, Vikram x1, Neha x0) returns 3 rows", innerRows.length === 3, `got ${innerRows.length}`);
  check("pe1-sql-fundamentals: INNER JOIN excludes Neha (0 orders)", !innerRows.some((r) => r.name === "Neha"), `rows: ${JSON.stringify(innerRows)}`);

  const leftRows = toy.prepare(
    "SELECT c.name, COUNT(o.id) AS order_count FROM customers c LEFT JOIN orders o ON c.id = o.customer_id GROUP BY c.id, c.name"
  ).all();
  check("pe1-sql-fundamentals: LEFT JOIN returns all 3 customers", leftRows.length === 3, `got ${leftRows.length}`);
  const neha = leftRows.find((r) => r.name === "Neha");
  check("pe1-sql-fundamentals: LEFT JOIN shows Neha with order_count 0", neha && neha.order_count === 0, `got ${JSON.stringify(neha)}`);

  const rankRows = toy.prepare(
    "SELECT customer_id, total, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY total DESC) AS rank_by_total FROM orders ORDER BY customer_id, rank_by_total"
  ).all();
  const custOneRank50 = rankRows.find((r) => r.customer_id === 1 && r.total === 50);
  check("pe1-sql-fundamentals: customer 1's order of 50 (vs. their own 200) ranks 2nd within its own partition", custOneRank50 && custOneRank50.rank_by_total === 2, `got ${JSON.stringify(custOneRank50)}`);
  const custTwoRank80 = rankRows.find((r) => r.customer_id === 2 && r.total === 80);
  check("pe1-sql-fundamentals: customer 2's only order (80) still ranks 1st — PARTITION BY resets the count per group", custTwoRank80 && custTwoRank80.rank_by_total === 1, `got ${JSON.stringify(custTwoRank80)}`);
}

if (failures.length > 0) {
  console.error(`\nmis-executive SQL verification failed (${failures.length} issue(s)):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log(`MIS SQL OK — ${sqlTasks.length} SQL answer(s) executed against the real dataset and matched the committed snapshot.`);
