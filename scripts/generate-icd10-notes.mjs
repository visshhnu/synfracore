// One-off generator for data/icd10cm/fy2027-instructional-notes.json — the
// committed snapshot scripts/validate-interview-bank.mjs's instructional-
// notes guard checks every bank code against (IP-6 review round 3). Run by
// hand whenever the source XML needs re-parsing; the source XML itself
// (20MB, from CMS's "Code Tables, Tabular and Index" ZIP) is too large to
// commit, so this script's *output* — only the ~10,300 codes/categories
// that actually carry a "use additional code" or "code first" note — is
// what's checked in, not the raw XML.
//
// Run with: node scripts/generate-icd10-notes.mjs <path-to-icd10cm-tabular_-2027.xml>

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseIcd10Notes } from "./lib/parse-icd10-notes.mjs";

const xmlPath = process.argv[2];
if (!xmlPath) {
  console.error("usage: node scripts/generate-icd10-notes.mjs <path-to-icd10cm-tabular_-2027.xml>");
  process.exit(1);
}

const notes = parseIcd10Notes(xmlPath);
const out = {};
let nonEmpty = 0;
for (const [code, n] of notes) {
  if (n.useAdditionalCode.length > 0 || n.codeFirst.length > 0) {
    out[code] = n;
    nonEmpty++;
  }
}

const sorted = {};
for (const code of Object.keys(out).sort()) sorted[code] = out[code];

const outPath = join(process.cwd(), "data/icd10cm/fy2027-instructional-notes.json");
writeFileSync(outPath, JSON.stringify(sorted, null, 2) + "\n");
console.log(`Parsed ${notes.size} total codes/categories from the tabular XML; wrote ${nonEmpty} with a use-additional-code or code-first note to ${outPath}.`);
