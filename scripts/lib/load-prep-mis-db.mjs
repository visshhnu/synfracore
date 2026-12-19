// SQLite copy of the MIS prep-workbook practice database (Phase 3,
// 2026-12-19). Loads the SAME CSVs a learner downloads
// (public/downloads/prep/mis/*.csv) into an in-memory node:sqlite database,
// with the column types of mis_practice_load.sql: ids and counts INTEGER,
// money REAL (so SUM(x) / 100000 is not integer division), dates as
// 'YYYY-MM-DD' TEXT, empty cells NULL. Used by scripts/test-prep-sql.mjs.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const MIS_DOWNLOADS = join(process.cwd(), "public/downloads/prep/mis");

// Table order = foreign-key order of mis_practice_load.sql.
export const MIS_TABLES = ["insurers", "hospitals", "employees", "policies", "claims", "claim_payments"];
const INTEGER = new Set(["insurer_id", "hospital_id", "emp_id", "manager_id", "policy_id", "lives_covered", "processed_by", "payment_id"]);
const REAL = new Set(["sum_insured", "premium_amount", "claimed_amount", "approved_amount", "settled_amount", "amount"]);

/** Plain CSV (the practice files have no quoted fields; check:prep keeps it so). */
export function parseCsv(text) {
  const lines = text.replace(/\r/g, "").split("\n").filter((l) => l.length > 0);
  if (lines.some((l) => l.includes('"'))) throw new Error("quoted CSV fields are not supported by this loader");
  const cols = lines[0].split(",");
  const rows = lines.slice(1).map((l) => l.split(","));
  for (const r of rows) if (r.length !== cols.length) throw new Error(`row has ${r.length} cells for ${cols.length} columns`);
  return { cols, rows };
}

const typeOf = (c) => (INTEGER.has(c) ? "INTEGER" : REAL.has(c) ? "REAL" : "TEXT");
const value = (c, v) => (v === "" ? null : INTEGER.has(c) ? Number.parseInt(v, 10) : REAL.has(c) ? Number(v) : v);

export function loadPrepMisDb(dir = MIS_DOWNLOADS) {
  const db = new DatabaseSync(":memory:");
  for (const t of MIS_TABLES) {
    const { cols, rows } = parseCsv(readFileSync(join(dir, `${t}.csv`), "utf8"));
    db.exec(`CREATE TABLE ${t} (${cols.map((c) => `${c} ${typeOf(c)}`).join(", ")})`);
    const ins = db.prepare(`INSERT INTO ${t} VALUES (${cols.map(() => "?").join(", ")})`);
    db.exec("BEGIN");
    for (const r of rows) ins.run(...r.map((v, i) => value(cols[i], v)));
    db.exec("COMMIT");
  }
  return db;
}

/** Runs a script: every statement but the last with exec, the last as a
 * query. Statements are split on ";" at the end of a line. */
export function runScript(db, sql) {
  const parts = sql.split(/;[ \t]*(?:--[^\n]*)?\r?\n/).map((s) => s.trim()).filter((s) => s && !/^(--[^\n]*\n?)+$/.test(s));
  const last = parts.pop().replace(/;\s*$/, "");
  for (const p of parts) db.exec(p);
  return db.prepare(last).all();
}
