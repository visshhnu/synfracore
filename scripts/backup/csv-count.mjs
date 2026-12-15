#!/usr/bin/env node
// SynfraCore E1 — count data rows in a CSV (handles quoted commas/newlines).
//   node scripts/backup/csv-count.mjs <file.csv>   → prints the number only
import { readFileSync } from "node:fs";
import { countCsvRows } from "./lib.mjs";

const path = process.argv[2];
if (!path) {
  console.error("usage: csv-count.mjs <file.csv>");
  process.exit(2);
}
console.log(countCsvRows(readFileSync(path, "utf8")));
