// EMR v2.1 Part 2: tests for the Practice EMR Code Search —
// lib/emr-practice/icdSearch.ts over the generated chunk files in
// public/data/icd10/ (scripts/generate-icd-search-chunks.mjs).
// Run with: npm run test:icd-search

import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { loadIcd10Data } from "./lib/icd10-check.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-test-icd-search-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { searchIcd, notesForCode, ICD_CHUNK_LETTERS, ICD_SEARCH_LIMIT } = loadModule(join(ROOT, "lib/emr-practice/icdSearch.ts"));
const { billableDescriptions, instructionalNotes } = loadIcd10Data(ROOT);

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log(`  ok - ${name}`);
  } else {
    failures++;
    console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`);
  }
}

console.log("test:icd-search");

// Load the chunk files exactly as the browser would.
const entries = [];
const notes = {};
const seenCount = new Map();
let missingFiles = 0;
for (const letter of ICD_CHUNK_LETTERS) {
  const file = join(ROOT, "public/data/icd10", `${letter}.json`);
  if (!existsSync(file)) {
    missingFiles++;
    continue;
  }
  const chunk = JSON.parse(readFileSync(file, "utf8"));
  for (const [code, description] of chunk.codes) {
    entries.push([code, description]);
    seenCount.set(code, (seenCount.get(code) ?? 0) + 1);
    if (code[0] !== letter) failures++, console.error(`  FAIL - ${code} is in ${letter}.json`);
  }
  Object.assign(notes, chunk.notes);
}

check("all 26 chunk files exist", missingFiles === 0, `${missingFiles} missing — run npm run generate:icd-search`);

// Chunk files cover every TSV code exactly once, with the same description.
const missing = [...billableDescriptions.keys()].filter((c) => !seenCount.has(c));
const extra = [...seenCount.keys()].filter((c) => !billableDescriptions.has(c));
const repeated = [...seenCount].filter(([, n]) => n > 1).map(([c]) => c);
const wrongText = entries.filter(([c, d]) => billableDescriptions.get(c) !== d).map(([c]) => c);
check(`chunk files hold every TSV code (${billableDescriptions.size})`, missing.length === 0, `missing: ${missing.slice(0, 5).join(", ")}`);
check("chunk files hold no code that is not in the TSV", extra.length === 0, `extra: ${extra.slice(0, 5).join(", ")}`);
check("no code appears twice", repeated.length === 0, `repeated: ${repeated.slice(0, 5).join(", ")}`);
check("every description matches the TSV", wrongText.length === 0, `differs: ${wrongText.slice(0, 5).join(", ")}`);
check("chunk total equals TSV total", entries.length === billableDescriptions.size, `${entries.length} vs ${billableDescriptions.size}`);

// Notes: every note the source file has for "use additional code" / "code first" is in a chunk.
const sourceNoteKeys = Object.entries(instructionalNotes ?? {})
  .filter(([, n]) => (n.useAdditionalCode?.length ?? 0) + (n.codeFirst?.length ?? 0) > 0)
  .map(([c]) => c);
const missingNotes = sourceNoteKeys.filter((c) => !notes[c]);
check(`chunk files hold every instructional note (${sourceNoteKeys.length} codes)`, missingNotes.length === 0, `missing: ${missingNotes.slice(0, 5).join(", ")}`);

const codesOf = (q, n) => searchIcd(entries, q).results.slice(0, n).map((r) => r.code);

// The task's required cases.
check('"diabetes kidney" returns E11.22 in the top 10', codesOf("diabetes kidney", 10).includes("E11.22"), `top 10: ${codesOf("diabetes kidney", 10).join(", ")}`);
check('"I13" returns I13.0 first', codesOf("I13", 1)[0] === "I13.0", `first: ${codesOf("I13", 1)[0]}`);
check('"pressure ulcer sacral stage 3" returns L89.153', codesOf("pressure ulcer sacral stage 3", 50).includes("L89.153"), `got: ${codesOf("pressure ulcer sacral stage 3", 10).join(", ")}`);
check("empty query returns nothing", searchIcd(entries, "").results.length === 0 && searchIcd(entries, "   ").results.length === 0);

// Search rules.
check("an exact code comes first", codesOf("E11.22", 1)[0] === "E11.22");
check("lowercase, no dot still finds the code", codesOf("e1122", 1)[0] === "E11.22");
check("a leading 1 typed for I is corrected", codesOf("150.32", 1)[0] === "I50.32");
check("word order does not matter", codesOf("kidney diabetes", 10).includes("E11.22"));
check("word search is case-insensitive", codesOf("DIABETES KIDNEY", 10).join() === codesOf("diabetes kidney", 10).join());
check("every word must match", searchIcd(entries, "diabetes kidney zzzznotaword").total === 0);
check(`never more than ${ICD_SEARCH_LIMIT} results`, searchIcd(entries, "fracture").results.length === ICD_SEARCH_LIMIT && searchIcd(entries, "fracture").total > ICD_SEARCH_LIMIT);
check("every result is a billable code with its description", searchIcd(entries, "heart failure").results.every((r) => billableDescriptions.get(r.code) === r.description));

// Tabular notes shown on the detail card.
const flat = (code) => notesForCode(notes, code).flatMap((l) => [...(l.notes.useAdditionalCode ?? []), ...(l.notes.codeFirst ?? [])].flat()).join(" ");
check("I13.0 shows its use-additional-code notes", flat("I13.0").includes("type of heart failure") && flat("I13.0").includes("stage of chronic kidney disease"));
check("L89.153 shows its code-first note", notesForCode(notes, "L89.153").some((l) => (l.notes.codeFirst ?? []).flat().join(" ").includes("gangrene")));
check("a repeated parent note is shown once", notesForCode(notes, "L89.153").filter((l) => l.notes.codeFirst).length === 1);
check("a code with no notes returns none", notesForCode(notes, "A00.0").length === 0);

// Fix round B4: what a coding row says about a typed code. Uses the real
// chunk for the code's first letter, exactly as the row does.
{
  const { describeTypedCode, TYPED_CODE_TEXT } = loadModule(join(ROOT, "lib/emr-practice/icdSearch.ts"));
  const chunkOf = (letter) => JSON.parse(readFileSync(join(ROOT, "public/data/icd10", `${letter}.json`), "utf8"));
  const chart = JSON.parse(readFileSync(join(ROOT, "public/data/emr-codes.json"), "utf8"));
  const inChart = describeTypedCode("I13.0", chart, null);
  check("a chart code is described from the chart list, without a chunk", inChart.kind === "chart" && inChart.description === billableDescriptions.get("I13.0"));
  const other = describeTypedCode("J45.909", chart, chunkOf("J"));
  check("a real code outside the chart shows its real description", !chart["J45.909"] && other.kind === "other" && other.description === billableDescriptions.get("J45.909"), JSON.stringify(other));
  check("an invalid code is reported as invalid", describeTypedCode("Q99.99", chart, chunkOf("Q")).kind === "invalid");
  check("a made-up letter-digit code is invalid", describeTypedCode("U99.9", chart, chunkOf("U")).kind === "invalid");
  check("a category like E10 is partial, not invalid", !chart["E10"] && describeTypedCode("E10", chart, chunkOf("E")).kind === "partial");
  check("a code that doesn't start with a letter is invalid without a chunk", describeTypedCode("9", chart, null).kind === "invalid");
  check("while the chunk loads, the row says loading", describeTypedCode("J45.909", chart, null).kind === "loading");
  check("the row texts match the task wording", TYPED_CODE_TEXT.notInChart === "(not in this chart's answer codes)" && TYPED_CODE_TEXT.invalid === "Not a valid FY2027 ICD-10-CM code");
}

if (failures > 0) {
  console.error(`\ntest:icd-search — FAIL: ${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\ntest:icd-search — all checks passed.");
