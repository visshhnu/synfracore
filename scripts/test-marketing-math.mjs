// Phase-C6 Part 3: verification harness for every worked number in
// public/content/marketing/** and the C6 practice sets. Built the same way
// as scripts/test-stats-ml.mjs and scripts/test-exam-math.mjs: every
// fixture's op is recomputed independently via scripts/lib/marketing-math.mjs
// (a from-scratch implementation, never a lookup of the content's own
// numbers), and every `<!-- example: id -->` tag in content or a practice
// set must cite a fixture whose recomputed value actually matches.
//
// Branch-independent: no reference to origin/main or any git ref, so it
// passes identically before and after any future merge.
//
// Run with: npm run test:marketing-math

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { checkPracticeLinks } from "./lib/practice-fixture-links.mjs";
import {
  multiply, ctr, cpc, cpm, conversionRate, cpa, roas,
  funnelStepPct, cac, simpleLtv, ratio, emailClickRate, unsubscribeRate,
} from "./lib/marketing-math.mjs";

const ROOT = process.cwd();
const FIXTURES_PATH = join(ROOT, "scripts/fixtures/marketing-math-examples.json");
const CONTENT_DIR = join(ROOT, "public/content/marketing");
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
    case "multiply": return multiply(p.a, p.b);
    case "ctr": return ctr(p.clicks, p.impressions);
    case "cpc": return cpc(p.cost, p.clicks);
    case "cpm": return cpm(p.cost, p.impressions);
    case "conversionRate": return conversionRate(p.conversions, p.clicks);
    case "cpa": return cpa(p.cost, p.conversions);
    case "roas": return roas(p.revenue, p.cost);
    case "funnelStepPct": return funnelStepPct(p.stepCount, p.previousStepCount);
    case "cac": return cac(p.totalSpend, p.customersAcquired);
    case "simpleLtv": return simpleLtv(p.avgRevenuePerPeriod, p.avgLifespanPeriods);
    case "ratio": return ratio(p.a, p.b);
    case "emailClickRate": return emailClickRate(p.clicks, p.emailsSent);
    case "unsubscribeRate": return unsubscribeRate(p.unsubscribes, p.emailsSent);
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
console.log(`Fixtures: ${fixtures.length} worked example(s) recomputed independently.`);

// ── Cross-check content files + the C6 practice sets cite the same
// (verified) numbers ──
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

const filesToScan = [...walkMd(CONTENT_DIR)];
const EXAMPLE_COMMENT_RE = /<!--\s*example:\s*([a-z0-9-]+)\s*-->/gi;
const NUMBER_RE = /-?\d[\d,]*\.?\d*/g;

const foundIds = new Set();
for (const file of filesToScan) {
  let text;
  try { text = readFileSync(file, "utf8"); } catch { continue; }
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
  console.error(`\ntest:marketing-math — FAIL: ${failures.length} issue(s):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log("\ntest:marketing-math — every worked number recomputed and verified. Pass.");
