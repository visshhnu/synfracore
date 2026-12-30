// Phase-C5 Part 4: verification harness for every worked number in
// public/content/education/{railway,teaching,police}/** and in
// lib/data/practice/sets/exam-strategy-practice.ts.
//
// scripts/fixtures/exam-math-examples.json holds one entry per worked
// number: which operation to run, its inputs, the expected value, and how
// many decimal places it's rounded to in the content. This script
// recomputes every one of them independently via scripts/lib/exam-math.mjs
// and fails if the recomputed value doesn't match within its stated
// rounding. It also scans the content files (and the exam-strategy practice
// set) for `<!-- example: <id> -->` comments and checks the number near
// that comment matches the fixture's verified value — same pattern as
// scripts/test-stats-ml.mjs.
//
// Branch-independent: makes no reference to origin/main or any git ref, so
// it passes identically before and after any merge (CC-TASK-PHASE-C5 Part 4).
//
// Run with: npm run test:exam-math

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { checkPracticeLinks } from "./lib/practice-fixture-links.mjs";
import {
  expectedValue, sumMarks, marksFromQuestions,
  divide, multiply, potentialEnergy, kineticEnergy,
} from "./lib/exam-math.mjs";

const ROOT = process.cwd();
const FIXTURES_PATH = join(ROOT, "scripts/fixtures/exam-math-examples.json");
const CONTENT_DIRS = [
  join(ROOT, "public/content/education/railway"),
  join(ROOT, "public/content/education/teaching"),
  join(ROOT, "public/content/education/police"),
];
// PRAC1 marker fix (2026-12-30): practice sets no longer carry
// <!-- example: id --> markers (practice text renders as plain text, so they
// showed to learners). Their question → fixture links live in
// scripts/fixtures/practice-fixture-links.json, checked below.

const failures = [];
function check(label, condition, detail) {
  if (!condition) failures.push(`${label}${detail ? `: ${detail}` : ""}`);
}

function roundTo(n, places) {
  const f = 10 ** places;
  return Math.round(n * f) / f;
}

function computeFixture(f) {
  const p = f.params;
  switch (f.op) {
    case "expectedValue": return expectedValue(p.options, p.correctMarks, p.wrongPenalty);
    case "sumMarks": return sumMarks(p.parts);
    case "marksFromQuestions": return marksFromQuestions(p.questions, p.perCorrect);
    case "divide": return divide(p.a, p.b);
    case "multiply": return multiply(p.a, p.b);
    case "potentialEnergy": return potentialEnergy(p.mass, p.g, p.height);
    case "kineticEnergy": return kineticEnergy(p.mass, p.velocity);
    default: throw new Error(`Unknown op "${f.op}" for fixture "${f.id}"`);
  }
}

const fixtures = JSON.parse(readFileSync(FIXTURES_PATH, "utf8"));
for (const f of fixtures) {
  const actual = computeFixture(f);
  const rounded = roundTo(actual, f.round);
  check(
    `fixture ${f.id}: recomputed ${f.op} should round to ${f.expected}`,
    Math.abs(rounded - f.expected) < 10 ** -f.round / 2 + 1e-9,
    `got ${actual} (rounds to ${rounded})`
  );
}
console.log(`Fixtures: ${fixtures.length} worked number(s) recomputed independently.`);

// ── Cross-check content files + the exam-strategy practice set cite the
// same (verified) numbers ──
function walkMd(dir, out = []) {
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const entry of entries) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walkMd(p, out);
    else if (entry.name.endsWith(".md")) out.push(p);
  }
  return out;
}

const filesToScan = [...CONTENT_DIRS.flatMap((d) => walkMd(d))];
const EXAMPLE_COMMENT_RE = /<!--\s*example:\s*([a-z0-9-]+)\s*-->/gi;
const NUMBER_RE = /-?\d[\d,]*\.?\d*/g;

const foundIds = new Set();
for (const file of filesToScan) {
  const text = readFileSync(file, "utf8");
  const relPath = relative(ROOT, file).replace(/\\/g, "/");
  for (const m of text.matchAll(EXAMPLE_COMMENT_RE)) {
    const id = m[1];
    const fixture = fixtures.find((f) => f.id === id);
    if (!fixture) {
      failures.push(`${relPath}: references unknown example id "${id}" (no matching fixture)`);
      continue;
    }
    foundIds.add(id);
    const windowText = text.slice(m.index, m.index + 400).replace(/,/g, "");
    const numbers = [...windowText.matchAll(NUMBER_RE)].map((n) => parseFloat(n[0])).filter((n) => !Number.isNaN(n));
    const tolerance = 10 ** -fixture.round / 2 + 1e-9;
    const hasMatch = numbers.some((n) => Math.abs(n - fixture.expected) < tolerance);
    check(
      `${relPath}: number near "<!-- example: ${id} -->" should match the verified value ${fixture.expected}`,
      hasMatch,
      `no number within ${numbers.slice(0, 8).join(", ")}... matched`
    );
  }
}

const practiceLinks = checkPracticeLinks(ROOT, fixtures);
failures.push(...practiceLinks.failures);
for (const id of practiceLinks.found) foundIds.add(id);
console.log(`Practice links: ${practiceLinks.checked} question link(s) checked, ${practiceLinks.found.size} fixture(s) verified in practice sets.`);

const missingFromContent = fixtures.filter((f) => !foundIds.has(f.id)).map((f) => f.id);
check(
  "every fixture is cited at least once in content (<!-- example: id -->) or practice-fixture-links.json",
  missingFromContent.length === 0,
  `missing: ${missingFromContent.join(", ")}`
);
console.log(`Content cross-check: ${foundIds.size}/${fixtures.length} fixture id(s) found and verified.`);

if (failures.length > 0) {
  console.error(`\ntest:exam-math — FAIL: ${failures.length} issue(s):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log("\ntest:exam-math — every worked number recomputed and verified. Pass.");
