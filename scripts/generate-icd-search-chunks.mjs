// EMR v2.1 Part 2: writes the Practice EMR Code Search data —
// public/data/icd10/A.json … Z.json, one file per first letter of the code.
//
// Source (never hand-typed):
//   data/icd10cm/fy2027-billable-codes.tsv        every billable FY2027 code
//   data/icd10cm/fy2027-instructional-notes.json  "use additional code" and
//                                                 "code first" notes only
// Each file: { codes: [[code, description], …], notes: { code: {…} } }.
// The browser loads these only when the Code Search panel is opened — they
// are never part of the page's JavaScript.
//
// Run with: npm run generate:icd-search (also in pages:build and predeploy).
// Prints the size of every file, raw and gzip, plus the total and the
// largest file.

import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { loadIcd10Data } from "./lib/icd10-check.mjs";

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, "public/data/icd10");
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const { billableDescriptions, instructionalNotes } = loadIcd10Data(ROOT);

const chunks = Object.fromEntries(LETTERS.map((l) => [l, { codes: [], notes: {} }]));

for (const [code, description] of billableDescriptions) {
  const letter = code[0];
  if (!chunks[letter]) throw new Error(`generate:icd-search — code "${code}" does not start with A-Z`);
  chunks[letter].codes.push([code, description]);
}

for (const [code, entry] of Object.entries(instructionalNotes ?? {})) {
  const letter = code[0];
  if (!chunks[letter]) continue;
  const kept = {};
  for (const key of ["useAdditionalCode", "codeFirst"]) {
    if (Array.isArray(entry?.[key]) && entry[key].length > 0) kept[key] = entry[key];
  }
  if (Object.keys(kept).length > 0) chunks[letter].notes[code] = kept;
}

mkdirSync(OUT_DIR, { recursive: true });
for (const f of readdirSync(OUT_DIR)) {
  if (f.endsWith(".json")) rmSync(join(OUT_DIR, f));
}

let totalRaw = 0;
let totalGzip = 0;
let largest = { letter: "", gzip: 0, raw: 0 };
const rows = [];
for (const letter of LETTERS) {
  const json = JSON.stringify(chunks[letter]);
  writeFileSync(join(OUT_DIR, `${letter}.json`), json);
  const raw = Buffer.byteLength(json, "utf8");
  const gz = gzipSync(json).length;
  totalRaw += raw;
  totalGzip += gz;
  if (gz > largest.gzip) largest = { letter, gzip: gz, raw };
  rows.push(`  ${letter}.json  ${String(chunks[letter].codes.length).padStart(6)} codes  ${(raw / 1024).toFixed(1).padStart(8)} KiB raw  ${(gz / 1024).toFixed(1).padStart(7)} KiB gzip`);
}

console.log(rows.join("\n"));
console.log(
  `generate:icd-search — wrote ${billableDescriptions.size} codes to public/data/icd10/ (26 files). ` +
  `Total ${(totalRaw / 1024).toFixed(1)} KiB raw, ${(totalGzip / 1024).toFixed(1)} KiB gzip. ` +
  `Largest: ${largest.letter}.json, ${(largest.raw / 1024).toFixed(1)} KiB raw, ${(largest.gzip / 1024).toFixed(1)} KiB gzip.`
);
