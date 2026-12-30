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

import { readFileSync, readdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";
import {
  mean, median, mode, variance, std, percentileInc, pearson, linreg,
  studentTCDF, twoTailedP, welchTTest, classificationMetrics, mae, rmse,
  weightedMean, zScore, bayesPosterior, atLeastOne, expectedValue,
  proportionSE, twoProportionZ,
} from "./lib/stats-math.mjs";

const ROOT = process.cwd();
const FIXTURES_PATH = join(ROOT, "scripts/fixtures/stats-ml-examples.json");
const PRACTICE_FIXTURES_PATH = join(ROOT, "scripts/fixtures/stats-practice-examples.json");
const PRACTICE_SET = join(ROOT, "lib/data/practice/sets/statistics-practice.ts");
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

// ── 4. PRAC1 C1: every computed number in the statistics practice set ──
// stats-practice-examples.json links each fixture to question ids (the
// question text carries no marker, so nothing extra is shown to learners).
// (a) each practice fixture is recomputed here; (b) its value must appear in
// every question it is linked to; (c) any number in a question's correct
// option or explanation must be an input from its stem, a fixed convention
// (CONSTANTS) or the value of a fixture linked to that question.
const sumSq = (a) => { const m = mean(a); return a.reduce((t, x) => t + (x - m) ** 2, 0); };
function computePractice(f) {
  const pct = (v) => (f.percent ? v * 100 : v);
  switch (f.op) {
    case "sum": return f.values.reduce((t, x) => t + x, 0);
    case "product": return f.values.reduce((t, x) => t * x, 1);
    case "range": return Math.max(...f.dataset.values) - Math.min(...f.dataset.values);
    case "sumSquaredDeviations": return sumSq(f.dataset.values);
    case "sumCrossDeviations": { const { x, y } = f.dataset; const mx = mean(x), my = mean(y); return x.reduce((t, xi, i) => t + (xi - mx) * (y[i] - my), 0); }
    case "percentileRank": return (f.p / 100) * (f.n - 1);
    case "upperFence": { const v = f.dataset.values; const q1 = percentileInc(v, 25), q3 = percentileInc(v, 75); return q3 + 1.5 * (q3 - q1); }
    case "zScore": return zScore(f.x, f.mu, f.sigma);
    case "meanPlusK": return f.mu + f.k * f.sigma;
    case "difference": return f.a - f.b;
    case "ratio": return pct(f.num / f.den);
    case "complement": return 1 - f.p;
    case "power": return f.base ** f.exp;
    case "sqrt": return Math.sqrt(f.x);
    case "pOr": return f.pA + f.pB - f.pAB;
    case "bayesPosterior": return pct(bayesPosterior(f.prior, f.sens, f.fpr));
    case "expectedValue": return expectedValue(f.values, f.probs);
    case "atLeastOne": return pct(atLeastOne(f.p, f.n));
    case "seFromSd": return f.sd / Math.sqrt(f.n);
    case "marginOfError": return f.crit * (f.sd / Math.sqrt(f.n));
    case "ciFromSe": return f.mean + f.side * f.crit * f.se;
    case "proportionSE": return proportionSE(f.p, f.n);
    case "proportionMoe": return pct(f.crit * proportionSE(f.p, f.n));
    case "oneSampleT": return (f.mean - f.mu) / (f.sd / Math.sqrt(f.n));
    case "twoProportionZ": return twoProportionZ(f.x1, f.n1, f.x2, f.n2);
    case "relativeLift": return pct((f.b - f.a) / f.a);
    case "fractionalPart": return pct(f.x - Math.floor(f.x));
    case "axisRatio": return (f.b - f.base) / (f.a - f.base);
    case "linearPredict": return f.a + f.b * f.x;
    case "mse": return mean(f.dataset.actual.map((a, i) => (a - f.dataset.predicted[i]) ** 2));
    case "compoundChange": return (f.changes.reduce((t, c) => t * (1 + c / 100), 1) - 1) * 100;
    default: return computeFixture(f);
  }
}

function loadPracticeSet(entryPoint) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-stats-"));
  try {
    const r = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    const mod = createRequire(import.meta.url)(join(dir, "m.cjs"));
    return mod[Object.keys(mod).find((k) => k !== "__esModule")];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Numbers as written: "−" counts as a minus, thousands commas are dropped,
// and a sign is ignored when comparing (₹ can sit between sign and digits).
const numbersIn = (text) =>
  [...text.replace(/(\d),(?=\d{3}\b)/g, "$1").matchAll(/\d+(?:\.\d+)?/g)].map((m) => parseFloat(m[0]));
const same = (a, b, round) => Math.abs(Math.abs(a) - Math.abs(b)) < 10 ** -round / 2 + 1e-9;
// Fixed conventions an explanation may use without a fixture: small counts,
// n − 1, the 5% level and its 95% / 1.96 partners, the 1.5 × IQR rule, the
// 68% and 95% of the normal-curve rule, 0.5 for a fair coin, and 100 for
// percentages.
const CONSTANTS = [0, 1, 2, 3, 4, 5, 6, 10, 0.05, 95, 1.96, 1.5, 68, 0.5, 100];

const practiceDoc = JSON.parse(readFileSync(PRACTICE_FIXTURES_PATH, "utf8"));
const practiceSet = loadPracticeSet(PRACTICE_SET);
const byQid = new Map(practiceSet.questions.map((q) => [q.id, q]));
const linkedValues = new Map(); // question id → [{ id, value, round }]
const link = (qid, id, value, round) => {
  check(`practice fixture ${id}: linked question ${qid} exists in statistics-practice`, byQid.has(qid));
  if (!linkedValues.has(qid)) linkedValues.set(qid, []);
  linkedValues.get(qid).push({ id, value, round });
};

let practiceRecomputed = 0;
for (const f of practiceDoc.fixtures) {
  const actual = computePractice(f);
  const rounded = roundTo(actual, f.round);
  check(`practice fixture ${f.id}: recomputed ${f.op} should round to ${f.expected}`, Math.abs(rounded - f.expected) < 10 ** -f.round / 2 + 1e-9, `got ${actual} (rounds to ${rounded})`);
  if (f.op === "mode") check(`practice fixture ${f.id}: mode count should be ${f.expectedCount}`, mode(f.dataset.values).count === f.expectedCount);
  check(`practice fixture ${f.id}: is linked to at least one question`, (f.questions ?? []).length > 0);
  for (const qid of f.questions ?? []) link(qid, f.id, f.expected, f.round);
  practiceRecomputed++;
}
for (const l of practiceDoc.lessonFixtures) {
  const f = fixtures.find((x) => x.id === l.id);
  check(`lesson fixture ${l.id}: exists in stats-ml-examples.json`, !!f);
  if (!f) continue;
  const round = l.round ?? f.round;
  for (const qid of l.questions) link(qid, l.id, roundTo(computeFixture(f), round), round);
}

let linksChecked = 0, numbersChecked = 0;
for (const q of practiceSet.questions) {
  const all = numbersIn([q.question, ...q.options, q.explanation].join(" "));
  const links = linkedValues.get(q.id) ?? [];
  for (const { id, value, round } of links) {
    linksChecked++;
    check(`${q.id}: fixture ${id}'s value ${value} appears in the question`, all.some((n) => same(n, value, round) || same(n, value * 100, Math.max(0, round - 2))), `numbers seen: ${all.join(", ")}`);
  }
  const stem = numbersIn(q.question);
  const allowed = (n) =>
    CONSTANTS.some((c) => same(n, c, 6)) ||
    stem.some((s) => same(n, s, 6) || same(n, s * 100, 6) || same(n, s / 100, 6)) ||
    links.some(({ value, round }) => same(n, value, round) || same(n, value * 100, Math.max(0, round - 2)));
  for (const n of numbersIn(`${q.options[q.correct]} ${q.explanation}`)) {
    numbersChecked++;
    check(`${q.id}: the number ${n} in its answer or explanation is a stem input, a convention or a linked fixture`, allowed(n));
  }
}
console.log(`Practice set: ${practiceRecomputed} practice fixture(s) recomputed, ${practiceDoc.lessonFixtures.length} lesson fixture link(s); ${linksChecked} fixture→question link(s) and ${numbersChecked} answer/explanation number(s) checked across ${practiceSet.questions.length} questions.`);

if (failures.length > 0) {
  console.error(`\ntest:stats-ml — FAIL: ${failures.length} issue(s):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log("\ntest:stats-ml — every worked number recomputed and verified. Pass.");
