// Phase-D2 Part 3: generates the ICD-10-CM code-lookup JSON the Practice
// EMR's coding panel fetches client-side, instead of shipping the whole
// 74,879-row FY2027 billable-code TSV to the browser.
//
// Scope: every billable code whose 3-character category matches a
// category used by any Practice EMR case's answer/commonMistakes codes
// (e.g. citing I13.0 ships every I13.- code, letting a learner browse the
// real sibling codes in that family while guessing), unioned with the
// exact set of codes the cases cite directly (a safety net in case any
// cited code's category is a single-code category with no siblings).
//
// Run with: npm run generate:emr-codes (also wired into pages:build and
// predeploy, since the UI depends on this file existing and being current).

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { loadIcd10Data } from "./lib/icd10-check.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-emr-codes-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { emrCases } = loadModule(join(ROOT, "lib/data/emr/index.ts"));
const { billableDescriptions } = loadIcd10Data(ROOT);

function categoryOf(code) {
  const dotIdx = code.indexOf(".");
  return dotIdx === -1 ? code : code.slice(0, dotIdx);
}

const citedCodes = new Set();
const categories = new Set();

for (const c of emrCases) {
  const all = [
    c.answer.primary.code,
    ...c.answer.secondary.map((s) => s.code),
    ...Object.entries(c.answer.acceptAlso ?? {}).flatMap(([k, alts]) => [k, ...alts]),
    ...c.commonMistakes.map((m) => m.wrongCode),
    // EMR v3: the SDOH step looks codes up the same way.
    ...(c.review?.sdohAnswer ?? []).map((x) => x.code),
    ...(c.review?.sdohNotCoded ?? []).map((x) => x.wouldBeCode),
  ].filter(Boolean);
  for (const code of all) {
    citedCodes.add(code);
    categories.add(categoryOf(code));
  }
}

const result = {};
for (const [code, description] of billableDescriptions) {
  if (categories.has(categoryOf(code)) || citedCodes.has(code)) {
    result[code] = description;
  }
}
// Safety net: guarantee every cited code is present even if, for some
// reason, it fell outside the category sweep above.
for (const code of citedCodes) {
  if (!result[code] && billableDescriptions.has(code)) {
    result[code] = billableDescriptions.get(code);
  }
}

const outDir = join(ROOT, "public/data");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "emr-codes.json");
const json = JSON.stringify(result);
writeFileSync(outPath, json);

const codeCount = Object.keys(result).length;
const sizeKiB = (Buffer.byteLength(json, "utf8") / 1024).toFixed(1);
console.log(`generate:emr-codes — wrote ${codeCount} codes across ${categories.size} categories to public/data/emr-codes.json (${sizeKiB} KiB).`);
