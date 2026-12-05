// Phase-C4 Part 3: verification harness for every worked number in
// public/content/data/statistics/** and public/content/ai/machine-learning/**.
//
// scripts/fixtures/stats-ml-examples.json holds one entry per worked
// example: the raw dataset, which statistic to compute, the expected
// value, and how many decimal places it's rounded to in the content.
// This script recomputes every one of them independently, using
// scripts/lib/stats-math.mjs — a from-scratch implementation, not a
// wrapper around any stats library — and fails if the recomputed value
// doesn't match the fixture's expected value within its stated rounding.
//
// It also scans the actual content files for `<!-- example: <id> -->`
// comments and checks that the number appearing near that comment
// matches the fixture's (recomputed, verified) value — so a page can't
// silently drift from the fixture it claims to cite.
//
// Finally, it unit-tests the Student-t CDF (scripts/lib/stats-math.mjs's
// studentTCDF/twoTailedP, used for the confidence-interval and A/B-test
// p-value examples) against known critical-value table entries, since
// that's the one piece of math here that isn't a simple closed-form
// formula.
//
// Run with: npm run test:stats-ml

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import {
  mean, median, mode, variance, std, percentileInc, pearson, linreg,
  studentTCDF, twoTailedP, welchTTest, classificationMetrics, mae, rmse,
  weightedMean,
} from "./lib/stats-math.mjs";

const ROOT = process.cwd();
const FIXTURES_PATH = join(ROOT, "scripts/fixtures/stats-ml-examples.json");
const CONTENT_DIRS = [
  join(ROOT, "public/content/data/statistics"),
  join(ROOT, "public/content/ai/machine-learning"),
];

const failures = [];
function check(label, condition, detail) {
  if (!condition) failures.push(`${label}${detail ? `: ${detail}` : ""}`);
}

function roundTo(n, places) {
  const f = 10 ** places;
  return Math.round(n * f) / f;
}

// ── 1. Student-t CDF unit test against known critical-value table entries ──
// Each pair is a textbook two-tailed critical t-value for the stated df at
// alpha=0.05 (or 0.01) — twoTailedP(tCrit, df) should come back within
// 0.0005 of the matching alpha, independent of anything in the fixtures.
const T_TABLE_CASES = [
  { t: 2.306, df: 8, expectedP: 0.05 },
  { t: 2.086, df: 20, expectedP: 0.05 },
  { t: 12.706, df: 1, expectedP: 0.05 },
  { t: 2.750, df: 30, expectedP: 0.01 },
  { t: 1.960, df: 1000, expectedP: 0.05 },
];
for (const { t, df, expectedP } of T_TABLE_CASES) {
  const p = twoTailedP(t, df);
  check(
    `t-CDF unit test: t=${t}, df=${df} should give two-tailed p≈${expectedP}`,
    Math.abs(p - expectedP) < 0.0005,
    `got p=${p}`
  );
}
console.log(`t-CDF unit test: ${T_TABLE_CASES.length} known table value(s) checked.`);

// ── 2. Recompute every fixture independently ──
const fixtures = JSON.parse(readFileSync(FIXTURES_PATH, "utf8"));

function computeFixture(f) {
  const d = f.dataset;
  switch (f.op) {
    case "mean": return mean(d.values);
    case "median": return median(d.values);
    case "mode": return mode(d.values).values[0];
    case "sampleStd": return std(d.values, true);
    case "popStd": return std(d.values, false);
    case "sampleVariance": return variance(d.values, true);
    case "percentileInc": return percentileInc(d.values, f.p);
    case "iqr": return percentileInc(d.values, 75) - percentileInc(d.values, 25);
    case "standardError": return std(d.values, true) / Math.sqrt(d.values.length);
    case "tCiLower": return mean(d.values) - f.tCrit * (std(d.values, true) / Math.sqrt(d.values.length));
    case "tCiUpper": return mean(d.values) + f.tCrit * (std(d.values, true) / Math.sqrt(d.values.length));
    case "slope": return linreg(d.x, d.y).slope;
    case "intercept": return linreg(d.x, d.y).intercept;
    case "r2": return linreg(d.x, d.y).r2;
    case "pearsonR": return pearson(d.x, d.y);
    case "welchT": return welchTTest(d.a, d.b).t;
    case "welchDf": return welchTTest(d.a, d.b).df;
    case "welchP": return welchTTest(d.a, d.b).p;
    case "precision": return classificationMetrics(d.actual, d.predicted).precision;
    case "recall": return classificationMetrics(d.actual, d.predicted).recall;
    case "f1": return classificationMetrics(d.actual, d.predicted).f1;
    case "accuracy": return classificationMetrics(d.actual, d.predicted).accuracy;
    case "mae": return mae(d.actual, d.predicted);
    case "rmse": return rmse(d.actual, d.predicted);
    case "weightedMean": return weightedMean(d.counts, d.averages);
    default: throw new Error(`Unknown op "${f.op}" for fixture "${f.id}"`);
  }
}

for (const f of fixtures) {
  const actual = computeFixture(f);
  const rounded = roundTo(actual, f.round);
  check(
    `fixture ${f.id}: recomputed ${f.op} should round to ${f.expected}`,
    Math.abs(rounded - f.expected) < 10 ** -f.round / 2 + 1e-9,
    `got ${actual} (rounds to ${rounded})`
  );
  if (f.op === "mode") {
    const m = mode(f.dataset.values);
    check(`fixture ${f.id}: mode count should be ${f.expectedCount}`, m.count === f.expectedCount, `got ${m.count}`);
  }
}
console.log(`Fixtures: ${fixtures.length} worked example(s) recomputed independently.`);

// ── 3. Cross-check content files cite the same (verified) numbers ──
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

const contentFiles = CONTENT_DIRS.flatMap((d) => walkMd(d));
const EXAMPLE_COMMENT_RE = /<!--\s*example:\s*([a-z0-9-]+)\s*-->/gi;
const NUMBER_RE = /-?\d[\d,]*\.?\d*/g;

const foundIds = new Set();
for (const file of contentFiles) {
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
    // Look at the next 400 characters after the comment for a number
    // close enough to the fixture's expected (rounded) value.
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

const missingFromContent = fixtures.filter((f) => !foundIds.has(f.id)).map((f) => f.id);
check(
  "every fixture is cited at least once in content via <!-- example: id -->",
  missingFromContent.length === 0,
  `missing: ${missingFromContent.join(", ")}`
);
console.log(`Content cross-check: ${foundIds.size}/${fixtures.length} fixture id(s) found and verified in content.`);

if (failures.length > 0) {
  console.error(`\ntest:stats-ml — FAIL: ${failures.length} issue(s):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log("\ntest:stats-ml — every worked number recomputed and verified. Pass.");
