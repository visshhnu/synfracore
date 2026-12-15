#!/usr/bin/env node
// SynfraCore E1 — compare manifest.json's table row counts with the counts
// of a restored database (JSON from scripts/backup/sql/row-counts.sql).
//   node scripts/backup/compare-counts.mjs <manifest.json> <restored-counts.json>
import { compareCounts, readJson } from "./lib.mjs";

const [manifestPath, countsPath] = process.argv.slice(2);
if (!manifestPath || !countsPath) {
  console.error("usage: compare-counts.mjs <manifest.json> <restored-counts.json>");
  process.exit(2);
}
const expected = readJson(manifestPath).tableRowCounts ?? {};
const actual = readJson(countsPath);
const { ok, problems, extra } = compareCounts(expected, actual);
const total = Object.values(expected).reduce((a, b) => a + Number(b), 0);
if (!ok) {
  console.error(`row counts: ${problems.length} mismatch(es)`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`row counts: OK — ${Object.keys(expected).length} tables, ${total} rows match the backup${extra.length ? ` (new after restore: ${extra.join(", ")})` : ""}`);
