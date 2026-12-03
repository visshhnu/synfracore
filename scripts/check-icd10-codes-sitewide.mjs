// PE-1 review round 2, item 6: scans every file under
// public/content/healthcare/**/*.md (the whole page, not just :::simple
// boxes — that narrower check already exists in
// scripts/check-facts-unchanged.mjs) for any dotted ICD-10-CM-looking
// token, and fails if it's neither a real FY2027 billable code nor a
// valid prefix of one (e.g. "E11.2" cited without full specificity is
// fine; "T45.X1XA" is not, because it's not a real code and no real
// code starts with it).
//
// This exists because a fabricated/garbled code shipped in ordinary
// page prose (not inside a :::simple box) was otherwise invisible to
// every other guardrail — check-facts-unchanged.mjs only checks inside
// :::simple boxes, and validate-interview-bank.mjs only checks the
// interview-bank data files, not lesson content.
//
// Wired into `npm run predeploy` as a hard fail.
//
// Run with: npm run check:icd10-sitewide

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { loadIcd10Data, checkIcd10CodesLenient } from "./lib/icd10-check.mjs";

const ROOT = process.cwd();
const HEALTHCARE_DIR = join(ROOT, "public/content/healthcare");

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile() && entry.name.endsWith(".md")) out.push(full);
  }
  return out;
}

const { billableCodes, billablePrefixes } = loadIcd10Data(ROOT);
const files = walk(HEALTHCARE_DIR);

let violations = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const label = relative(ROOT, file).replace(/\\/g, "/");
  violations.push(...checkIcd10CodesLenient(text, label, { billableCodes, billablePrefixes }));
}

if (violations.length > 0) {
  console.error(`HARD-FAIL: ${violations.length} invalid ICD-10-CM code reference(s) across ${files.length} healthcare content file(s):\n`);
  for (const v of violations) console.error(`  - ${v}`);
  console.error("");
  process.exit(1);
}

console.log(`ICD-10-CM sitewide scan OK — 0 invalid code references across ${files.length} healthcare content file(s).`);
