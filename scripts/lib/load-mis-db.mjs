// Shared SQLite loader for the mis-executive interview bank's SQL
// verification (IP-6 §C). Loads public/datasets/mis/*.csv into an
// in-memory database exactly as downloaded — the dirty columns (qty,
// unit_price as TEXT with stray $, spaces, blank region) are loaded as-is,
// not pre-cleaned, since the whole point of the dataset is that SQL
// answers have to handle that cleanup themselves. Used by both
// scripts/generate-mis-sql-fixtures.mjs (one-off, writes the committed
// expected-output snapshot) and scripts/test-mis-sql.mjs (predeploy, reruns
// every SQL answer against a fresh load and compares against that
// snapshot) so both always query the exact same data.

import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const DATASET_DIR = join(process.cwd(), "public/datasets/mis");

function parseCsv(text) {
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",");
  return lines.slice(1).map((line) => {
    const cells = line.split(",");
    return headers.map((_, i) => cells[i] ?? "");
  });
}

export function loadMisDb() {
  const db = new DatabaseSync(":memory:");

  db.exec(`
    CREATE TABLE sales (
      order_id TEXT, order_date TEXT, region TEXT, rep_id TEXT, product TEXT,
      category TEXT, qty TEXT, unit_price TEXT, discount_pct TEXT, status TEXT
    );
    CREATE TABLE reps (
      rep_id TEXT, rep_name TEXT, manager_id TEXT, region TEXT, join_date TEXT
    );
    CREATE TABLE targets (
      rep_id TEXT, month TEXT, target_amount TEXT
    );
    CREATE TABLE returns (
      return_id TEXT, order_id TEXT, return_date TEXT, reason TEXT, qty_returned TEXT
    );
  `);

  const tables = ["sales", "reps", "targets", "returns"];
  for (const table of tables) {
    const rows = parseCsv(readFileSync(join(DATASET_DIR, `${table}.csv`), "utf8"));
    const placeholders = rows[0].map(() => "?").join(",");
    const stmt = db.prepare(`INSERT INTO ${table} VALUES (${placeholders})`);
    for (const row of rows) stmt.run(...row);
  }

  // A handful of answers reference `sales_clean` directly rather than
  // repeating the cleaning expressions inline — this is the exact cleanup
  // taught on the Intermediate/Cheatsheets pages (strip/cast qty and
  // unit_price, fill a blank region from the rep's own region, drop
  // duplicate order_id rows), defined once here so every such query reads
  // the same cleaned data.
  db.exec(`
    CREATE VIEW sales_clean AS
    SELECT DISTINCT order_id, order_date, rep_id,
      TRIM(product) AS product,
      category,
      CAST(TRIM(qty) AS INTEGER) AS qty,
      CAST(REPLACE(TRIM(unit_price), '$', '') AS REAL) AS unit_price,
      CAST(discount_pct AS INTEGER) AS discount_pct,
      status,
      COALESCE(NULLIF(TRIM(region), ''), (SELECT region FROM reps WHERE reps.rep_id = sales.rep_id)) AS region
    FROM sales;
  `);

  return db;
}
