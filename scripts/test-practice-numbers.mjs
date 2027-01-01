// PRAC1 C5: every number in the answer of a new question in the C5 practice
// sets is proven — by a fixture recomputed here, or by a dated source.
//
// scripts/fixtures/practice-numbers.json holds:
//   newFrom   set slug -> first question number checked (the C5 additions;
//             questions written before C5 keep their own guards, such as
//             test:marketing-math and test:exam-math).
//   fixtures  { id, set, questions[], op, params, expected, round }: the op
//             is recomputed from its params by the functions below (written
//             from the definitions, never a lookup), must round to
//             `expected`, and `expected` must appear in every linked
//             question's stem, options or explanation.
//   sourced   { set, question, values[], source, url, read }: numbers that
//             are facts (a threshold, a limit, a year), each with the page
//             it was read on and the date (YYYY-MM-DD).
//
// For each checked question, every number in the correct option and the
// explanation must be one of: a number in the stem (the scenario's own
// input), a small fixed convention (CONSTANTS), a param or the value of a
// fixture linked to that question, or a sourced value for that question.
// A number that is none of these fails: it has no proof.
//
// Run with: npm run test:practice-numbers  (--self-test runs only the
// in-memory self-tests)

import { readFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const ROOT = process.cwd();
const require = createRequire(import.meta.url);

// ── ops, written from their definitions ──
const sum = (xs) => xs.reduce((t, x) => t + x, 0);
const mean = (xs) => sum(xs) / xs.length;
export const OPS = {
  sum: (p) => sum(p.values),
  difference: (p) => p.a - p.b,
  product: (p) => p.values.reduce((t, x) => t * x, 1),
  ratio: (p) => (p.num / p.den) * (p.scale ?? 1), // CTR, CPC, rates, ROAS, averages
  percentChange: (p) => ((p.to - p.from) / p.from) * 100,
  mean: (p) => mean(p.values),
  weightedMean: (p) => sum(p.values.map((v, i) => v * p.weights[i])) / sum(p.weights),
  // expected marks of a blind guess among `remaining` options, one right
  guessEV: (p) => (1 / p.remaining) * p.right - ((p.remaining - 1) / p.remaining) * p.wrong,
  accuracy: (p) => ((p.tp + p.tn) / (p.tp + p.fp + p.fn + p.tn)) * (p.scale ?? 1),
  precision: (p) => p.tp / (p.tp + p.fp),
  recall: (p) => p.tp / (p.tp + p.fn),
  specificity: (p) => p.tn / (p.tn + p.fp),
  f1: (p) => { const P = p.tp / (p.tp + p.fp), R = p.tp / (p.tp + p.fn); return (2 * P * R) / (P + R); },
  mae: (p) => mean(p.errors.map(Math.abs)),
  rmse: (p) => Math.sqrt(mean(p.errors.map((e) => e * e))),
  dot: (p) => sum(p.a.map((x, i) => x * p.b[i])),
  cosine: (p) => sum(p.a.map((x, i) => x * p.b[i])) / (Math.hypot(...p.a) * Math.hypot(...p.b)),
  reciprocalRankMean: (p) => mean(p.ranks.map((r) => (r ? 1 / r : 0))),
  // nearest-rank percentile: the value at position ceil(p/100 × n) of the sorted list
  percentileNearestRank: (p) => { const s = [...p.values].sort((x, y) => x - y); return s[Math.ceil((p.p / 100) * s.length) - 1]; },
  parallelResistance: (p) => 1 / sum(p.values.map((r) => 1 / r)),
  kineticEnergy: (p) => 0.5 * p.mass * p.velocity ** 2,
  potentialEnergy: (p) => p.mass * p.g * p.height,
  chunkCount: (p) => Math.ceil((p.length - p.overlap) / (p.size - p.overlap)), // fixed-size chunks with overlap
};

// Fixed conventions an answer may use without a fixture: small counts,
// percentages out of 100, a thousand for CPM.
export const CONSTANTS = [0, 1, 2, 3, 4, 5, 10, 100, 1000];

export const numbersIn = (text) =>
  [...String(text).replace(/(\d),(?=\d{3}\b)/g, "$1").matchAll(/\d+(?:\.\d+)?/g)].map((m) => parseFloat(m[0]));
const close = (a, b, round) => Math.abs(a - b) < 10 ** -round / 2 + 1e-9;
const roundTo = (n, places) => Math.round(n * 10 ** places) / 10 ** places;
const flatParams = (params) => Object.values(params ?? {}).flat(Infinity).filter((v) => typeof v === "number");
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Pure check over one set: returns failure strings. */
export function checkSet(slug, questions, newFrom, fixtures, sourced) {
  const failures = [];
  const num = (id) => parseInt(id.replace(/^.*-/, ""), 10);
  const byId = new Map(questions.map((q) => [q.id, q]));
  const mine = fixtures.filter((f) => f.set === slug);
  for (const f of mine) {
    if (!OPS[f.op]) { failures.push(`${slug} fixture ${f.id}: unknown op ${f.op}`); continue; }
    const got = OPS[f.op](f.params);
    if (!close(roundTo(got, f.round), f.expected, f.round)) failures.push(`${slug} fixture ${f.id}: ${f.op} gives ${got}, not ${f.expected}`);
    if (!f.questions?.length) failures.push(`${slug} fixture ${f.id}: linked to no question`);
    for (const qid of f.questions ?? []) {
      const q = byId.get(qid);
      if (!q) { failures.push(`${slug} fixture ${f.id}: question ${qid} does not exist`); continue; }
      const nums = numbersIn([q.question, ...q.options, q.explanation].join(" "));
      if (!nums.some((n) => close(n, Math.abs(f.expected), f.round))) failures.push(`${slug} ${qid}: fixture ${f.id}'s value ${f.expected} does not appear in the question`);
    }
  }
  const src = sourced.filter((s) => s.set === slug);
  for (const s of src) {
    if (!byId.has(s.question)) failures.push(`${slug} sourced: question ${s.question} does not exist`);
    if (!s.source || !/^https:\/\//.test(s.url ?? "") || !DATE.test(s.read ?? "")) failures.push(`${slug} ${s.question}: sourced entry needs source, https url and read date`);
  }
  for (const q of questions) {
    if (num(q.id) < newFrom) continue;
    const allowed = [...numbersIn(q.question), ...CONSTANTS];
    const linked = mine.filter((f) => (f.questions ?? []).includes(q.id));
    const rounds = [];
    for (const f of linked) { allowed.push(f.expected, ...flatParams(f.params)); rounds.push(f.round); }
    for (const s of src.filter((x) => x.question === q.id)) allowed.push(...s.values);
    // numbersIn reads digits without a sign ("−0.25" in text is 0.25), so compare magnitudes
    for (let i = 0; i < allowed.length; i++) allowed[i] = Math.abs(allowed[i]);
    const tol = Math.max(0, ...rounds.map((r) => 10 ** -r / 2));
    for (const n of numbersIn([q.options[q.correct], q.explanation].join(" "))) {
      if (!allowed.some((a) => Math.abs(a - n) < Math.max(tol, 1e-9) + 1e-9)) failures.push(`${slug} ${q.id}: the number ${n} in the answer or explanation has no fixture or dated source`);
    }
  }
  return failures;
}

function selfTest() {
  const q = (id, question, options, correct, explanation) => ({ id, question, options, correct, explanation });
  const qs = [q("t-26", "A campaign gets 8,000 impressions and 160 clicks. CTR?", ["2%", "5%", "1%", "20%"], 0, "160 ÷ 8,000 × 100 = 2%.")];
  const fx = [{ id: "f1", set: "t", questions: ["t-26"], op: "ratio", params: { num: 160, den: 8000, scale: 100 }, expected: 2, round: 0 }];
  const cases = [
    ["fixture recomputes and appears", checkSet("t", qs, 26, fx, []).length === 0],
    ["wrong expected value caught", checkSet("t", qs, 26, [{ ...fx[0], expected: 3 }], []).length > 0],
    ["unproven number in explanation caught", checkSet("t", [{ ...qs[0], explanation: "About 2% here, like 37 other campaigns." }], 26, fx, []).length > 0],
    ["old question skipped", checkSet("t", [{ ...qs[0], id: "t-03", explanation: "37" }], 26, [], []).length === 0],
    ["sourced value allowed", checkSet("t", [q("t-27", "Good LCP?", ["2.5 s or less", "9 s", "1 min", "30 s"], 0, "LCP good is 2.5 s at p75.")], 26, [], [{ set: "t", question: "t-27", values: [2.5, 75], source: "web.dev", url: "https://web.dev/articles/vitals", read: "2027-01-01" }]).length === 0],
    ["sourced entry without a date caught", checkSet("t", [q("t-27", "Good LCP?", ["2.5 s", "9 s", "1 min", "30 s"], 0, "2.5 s.")], 26, [], [{ set: "t", question: "t-27", values: [2.5], source: "web.dev", url: "https://web.dev/articles/vitals" }]).length > 0],
    ["fixture value missing from its question caught", checkSet("t", [{ ...qs[0], options: ["two", "five", "one", "ten"], explanation: "Clicks over impressions." }], 26, fx, []).length > 0],
    ["negative fixture value matches its unsigned text", checkSet("t", [q("t-28", "+2/−1, 4 options?", ["−0.25", "0", "+0.5", "+1"], 0, "¼ × 2 − ¾ × 1 = −0.25.")], 26, [{ id: "f2", set: "t", questions: ["t-28"], op: "guessEV", params: { remaining: 4, right: 2, wrong: 1 }, expected: -0.25, round: 2 }], []).length === 0],
    ["guessEV: +1 −1/3 over 4 options is 0", Math.abs(OPS.guessEV({ remaining: 4, right: 1, wrong: 1 / 3 })) < 1e-12],
    ["f1 of tp 4 fp 2 fn 1", close(OPS.f1({ tp: 4, fp: 2, fn: 1 }), 0.727, 3)],
    ["nearest-rank p95 of 1..20 is 19", OPS.percentileNearestRank({ p: 95, values: Array.from({ length: 20 }, (_, i) => i + 1) }) === 19],
    ["chunkCount 1,000 chars, 300 size, 50 overlap is 4", OPS.chunkCount({ length: 1000, size: 300, overlap: 50 }) === 4],
  ];
  const bad = cases.filter(([, ok]) => !ok).map(([n]) => n);
  if (bad.length) { console.error("test:practice-numbers self-test FAILED: " + bad.join("; ")); process.exit(1); }
  return cases.length;
}

function loadSet(slug) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-pnum-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, `lib/data/practice/sets/${slug}.ts`)], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    const mod = require(join(dir, "m.cjs"));
    return mod[Object.keys(mod).find((k) => k !== "__esModule")];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const SELF = selfTest();
if (process.argv.includes("--self-test")) { console.log(`test:practice-numbers: ${SELF} self-tests OK`); process.exit(0); }

const doc = JSON.parse(readFileSync(join(ROOT, "scripts/fixtures/practice-numbers.json"), "utf8"));
const failures = [];
let checked = 0;
const ids = new Set();
for (const f of doc.fixtures) { if (ids.has(f.id)) failures.push(`duplicate fixture id ${f.id}`); ids.add(f.id); }
for (const [slug, from] of Object.entries(doc.newFrom)) {
  const set = loadSet(slug);
  failures.push(...checkSet(slug, set.questions, from, doc.fixtures, doc.sourced));
  checked += set.questions.filter((q) => parseInt(q.id.replace(/^.*-/, ""), 10) >= from).length;
}
for (const f of doc.fixtures) if (!doc.newFrom[f.set]) failures.push(`fixture ${f.id}: set ${f.set} is not listed in newFrom`);
if (failures.length) {
  console.error(failures.map((f) => "  FAIL " + f).join("\n"));
  console.error(`test:practice-numbers: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log(`test:practice-numbers: OK (${Object.keys(doc.newFrom).length} sets, ${checked} new questions checked, ${doc.fixtures.length} fixtures recomputed, ${doc.sourced.length} dated sources; ${SELF} self-tests)`);
