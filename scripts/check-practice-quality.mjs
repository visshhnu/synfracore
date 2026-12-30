// PRAC1 Part B: answer-fairness guard for every /practice set and prep mock
// (lib/data/practice/sets/*.ts — the standalone sets, the prep-*-mock
// tests and the cybersecurity mock exam all live there).
//
// A learner should not be able to pass by picking the longest option, and
// the shuffle in components/practice/PracticeRunner.tsx must never make an
// option's text wrong. Per set:
//   1. The correct option is the strict longest in at most 35% of questions.
//   2. The correct option is the strict shortest in at most 35%.
//   3. No stored position (0-3) is correct in more than 40% of questions
//      (the shuffle hides it on screen; the stored order still has to be
//      balanced, as validate:practice also checks).
//   4. No "all / none / both / neither of the above (these)" option unless
//      the question sets `fixedOptions: true`.
//   5. No option text that points at another option by position ("both A
//      and B", "option 2", "the first two") unless `fixedOptions: true` —
//      rewriting the option is preferred.
//   6. No explanation that names an option by position ("option A", "the
//      first choice", "answer (b)"): options move on every attempt.
//   7. Every question stands alone: no stem that leans on another question
//      ("On the same dataset…", "from the previous two questions",
//      "see question 4"), since question order moves on every attempt too.
//
// Ratchet (as in LESSON11b): data/practice-quality-baseline.json lists the
// sets still failing rule 1 or 2, with their measured percentages. A
// baselined set may not get worse; a baselined set that now passes must be
// removed (stale entry). Rules 3-6 have no baseline. The list must be []
// by the end of PRAC1 (OPS-GUIDE §9).
//
// Output lists each set's worst questions: correct-option length divided
// by the average distractor length.
//
// Run with: npm run check:practice-quality

import { readFileSync, readdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const SETS_DIR = join(ROOT, "lib/data/practice/sets");
const BASELINE = join(ROOT, "data/practice-quality-baseline.json");
const MAX_LONGEST = 35;
const MAX_SHORTEST = 35;
const MAX_POSITION = 40;

function loadModule(entryPoint) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-pq-"));
  try {
    const r = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    const mod = require(join(dir, "m.cjs"));
    return mod[Object.keys(mod).find((k) => k !== "__esModule")];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const ABOVE = /\b(all|none|both|neither) of (the )?(above|these|those)\b/i;
const BY_POSITION = /\b([Oo]ptions?|[Cc]hoices?|[Aa]nswers?)\s*(\([A-Da-d1-4]\)|[A-D1-4])(?![\w-])/; // option A, choice (b), answer 2
const OPTION_REF = [
  BY_POSITION,
  /\b([Bb]oth|[Ee]ither|[Nn]either)\s+\(?[A-D]\)?\s+(and|or|nor)\s+\(?[A-D]\)?(?![\w-])/, // both A and B
  /\b[A-D]\s+and\s+[A-D]\s+(are|both)\b/, // A and B are
  /\bthe (first|second|third|fourth|last|other|previous) (two |three )?(options?|choices?)\b/i,
];
const EXPLAIN_REF = [
  BY_POSITION,
  /\bthe (first|second|third|fourth|last|top|bottom) (option|choice)\b/i,
];

const QUESTION_REF = [
  /^\s*((On|Using|For|In|With|From) )?the same\b/i, // "The same email…", "Using the same matrix…"
  /\b(previous|earlier|above|last|next|preceding|following) (two |three |few )?questions?\b/i,
  /\b(see|from|in|as in) (question|Q)\s?\d+\b/i,
];

/** Measures one set. Pure: used by the self-tests too. */
export function measure(set) {
  const qs = set.questions;
  let longest = 0, shortest = 0;
  const pos = [0, 0, 0, 0];
  const problems = [];
  const ratios = [];
  for (const q of qs) {
    const len = q.options.map((o) => o.length);
    const c = len[q.correct];
    const others = len.filter((_, i) => i !== q.correct);
    if (c > Math.max(...others)) longest++;
    if (c < Math.min(...others)) shortest++;
    pos[q.correct] = (pos[q.correct] ?? 0) + 1;
    ratios.push({ id: q.id, ratio: c / (others.reduce((a, b) => a + b, 0) / others.length) });
    if (!q.fixedOptions) {
      for (const o of q.options) {
        if (ABOVE.test(o)) problems.push(`${q.id}: option "${o}" needs fixedOptions: true (or a rewrite)`);
        else if (OPTION_REF.some((re) => re.test(o))) problems.push(`${q.id}: option "${o}" points at another option by position — rewrite it (or set fixedOptions: true)`);
      }
    }
    // PRAC1 marker fix: practice text renders as plain text, so an HTML
    // comment (e.g. a fixture marker) shows to learners. Link fixtures in
    // scripts/fixtures/practice-fixture-links.json instead.
    if ([q.question, ...q.options, q.explanation].some((t) => t.includes("<!--"))) problems.push(`${q.id}: text contains "<!--", which renders visibly on the page — link fixtures in scripts/fixtures/practice-fixture-links.json instead`);
    if (QUESTION_REF.some((re) => re.test(q.question))) problems.push(`${q.id}: question leans on another question; question order moves on every attempt — make the stem stand alone`);
    if (EXPLAIN_REF.some((re) => re.test(q.explanation))) problems.push(`${q.id}: explanation names an option by position; options move on every attempt — name the answer instead`);
  }
  const pct = (n) => Math.round((100 * n) / qs.length);
  ratios.sort((a, b) => b.ratio - a.ratio);
  return { slug: set.slug, n: qs.length, longest: pct(longest), shortest: pct(shortest), maxPos: pct(Math.max(...pos)), problems, worst: ratios.slice(0, 3) };
}

/** Applies the rules and the ratchet. Pure: used by the self-tests too. */
export function judge(results, baseline) {
  const errors = [];
  const base = new Map(baseline.map((b) => [b.slug, b]));
  const seen = new Set();
  for (const r of results) {
    for (const p of r.problems) errors.push(`${r.slug}: ${p}`);
    if (r.maxPos > MAX_POSITION) errors.push(`${r.slug}: one stored position is correct in ${r.maxPos}% (max ${MAX_POSITION}%)`);
    const fails = r.longest > MAX_LONGEST || r.shortest > MAX_SHORTEST;
    const b = base.get(r.slug);
    if (b) {
      seen.add(r.slug);
      if (!fails) errors.push(`data/practice-quality-baseline.json: ${r.slug} now passes (longest ${r.longest}%, shortest ${r.shortest}%) — delete its entry`);
      else if (r.longest > b.longest || r.shortest > b.shortest) errors.push(`${r.slug}: got worse than its baseline (longest ${r.longest}% vs ${b.longest}%, shortest ${r.shortest}% vs ${b.shortest}%)`);
    } else if (fails) {
      errors.push(`${r.slug}: correct option is the strict longest in ${r.longest}% (max ${MAX_LONGEST}%) and strict shortest in ${r.shortest}% (max ${MAX_SHORTEST}%) — rewrite distractors to match the answer's length and detail`);
    }
  }
  for (const slug of base.keys()) if (!seen.has(slug)) errors.push(`data/practice-quality-baseline.json: stale entry ${slug} (no such set)`);
  return errors;
}

// Self-tests: violations planted in memory only, never on disk.
function selfTest() {
  const mk = (id, options, correct, explanation = "Because it is right.", extra = {}) => ({ id, question: "Q?", options, correct, explanation, ...extra });
  const fair = (i) => mk(`f${i}`, ["aaaa", "bbbb", "cccc", "dddd"], i % 4);
  const set = (slug, questions) => ({ slug, questions });
  const cases = [];
  const good = set("good", [0, 1, 2, 3, 4, 5, 6, 7].map(fair));
  cases.push(["fair set passes", judge([measure(good)], []).length === 0]);
  const long = set("long", [0, 1, 2, 3].map((i) => { const o = ["b", "c", "d", "e"]; o[i] = "a much longer right answer"; return mk(`l${i}`, o, i); }));
  cases.push(["longest-correct set fails", judge([measure(long)], []).some((e) => e.includes("strict longest"))]);
  cases.push(["baselined set may stay", judge([measure(long)], [{ slug: "long", longest: 100, shortest: 0 }]).length === 0]);
  cases.push(["baselined set may not get worse", judge([measure(long)], [{ slug: "long", longest: 90, shortest: 0 }]).some((e) => e.includes("worse"))]);
  cases.push(["passing baselined set is stale", judge([measure(good)], [{ slug: "good", longest: 50, shortest: 0 }]).some((e) => e.includes("now passes"))]);
  cases.push(["unknown baseline entry is stale", judge([measure(good)], [{ slug: "gone", longest: 50, shortest: 0 }]).some((e) => e.includes("stale"))]);
  const short = set("short", [0, 1, 2, 3].map((i) => { const o = ["bbbb", "cccc", "dddd", "eeee"]; o[i] = "a"; return mk(`s${i}`, o, i); }));
  cases.push(["shortest-correct set fails", judge([measure(short)], []).some((e) => e.includes("strict shortest"))]);
  const stacked = set("stacked", [0, 1, 2, 3, 4, 5, 6, 7].map((i) => mk(`p${i}`, ["aaaa", "bbbb", "cccc", "dddd"], i < 5 ? 0 : i % 4)));
  cases.push(["stacked position fails", judge([measure(stacked)], []).some((e) => e.includes("stored position"))]);
  const above = (opt, extra) => set("above", [mk("a1", ["aaaa", "bbbb", "cccc", opt], 0, "Because.", extra), ...[1, 2, 3].map(fair)]);
  for (const o of ["All of the above", "None of these", "Both of the above"]) cases.push([`"${o}" fails`, judge([measure(above(o))], []).some((e) => e.includes("fixedOptions"))]);
  cases.push(["all-of-the-above with fixedOptions passes", judge([measure(above("All of the above", { fixedOptions: true }))], []).length === 0]);
  for (const o of ["Both A and B", "Option 2 only", "The first two options", "Either A or C"]) cases.push([`option "${o}" fails`, judge([measure(above(o))], []).some((e) => e.includes("by position"))]);
  for (const o of ["Type A", "Vitamin D", "IPv4 and IPv6", "Plan B is safer", "option-a flag", "Refuses to answer a question", "Preferring the first answer shown"]) cases.push([`option "${o}" passes`, judge([measure(above(o))], []).length === 0]);
  const expl = (text) => set("expl", [mk("e1", ["aaaa", "bbbb", "cccc", "dddd"], 0, text), ...[1, 2, 3].map(fair)]);
  for (const t of ["Option A is right.", "The first choice is right.", "Answer (b) is wrong.", "Choice 3 misreads it.", "The last option is a trap."]) cases.push([`explanation "${t}" fails`, judge([measure(expl(t))], []).some((e) => e.includes("explanation"))]);
  for (const t of ["Vitamin A is fat-soluble.", "Plan B covers it.", "Use option --force.", "It answers a different question.", "Per 42 CFR 484.55(b)(1).", "Eliminating a second option helps.", "It uses the last two data points."]) cases.push([`explanation "${t}" passes`, judge([measure(expl(t))], []).length === 0]);
  const stem = (text) => set("stem", [{ ...mk("q1", ["aaaa", "bbbb", "cccc", "dddd"], 0), question: text }, ...[1, 2, 3].map(fair)]);
  for (const t of ["The same email gets 10 unsubscribes. Rate?", "On the same dataset, what is the median?", "Using the CAC from the previous two questions, what is the ratio?", "See question 4: which code?"]) cases.push([`stem "${t}" fails`, judge([measure(stem(t))], []).some((e) => e.includes("stands alone") || e.includes("stand alone"))]);
  for (const t of ["An order is sent twice with the same key. Expect?", "Two tests fail in the same suite. Why?", "How many questions does the paper have?"]) cases.push([`stem "${t}" passes`, judge([measure(stem(t))], []).length === 0]);
  const commentIn = (field) => { const q = mk("c1", ["aaaa", "bbbb", "cccc", "dddd"], 0); if (field === "option") q.options[2] = "cc <!-- x -->"; else q[field] = "Text <!-- example: x-1 -->"; return set("cmt", [q, ...[1, 2, 3].map(fair)]); };
  for (const field of ["question", "option", "explanation"]) cases.push([`HTML comment in the ${field} fails`, judge([measure(commentIn(field))], []).some((e) => e.includes("<!--"))]);
  cases.push(["arrow text without a comment passes", judge([measure(stem("Is 3 <- 4 or 4 -> 3 shown?"))], []).length === 0]);
  const bad = cases.filter(([, ok]) => !ok);
  if (bad.length) {
    console.error("check:practice-quality self-tests FAILED:\n" + bad.map(([n]) => "  - " + n).join("\n"));
    process.exit(1);
  }
  return cases.length;
}

const nTests = selfTest();
const files = readdirSync(SETS_DIR).filter((f) => f.endsWith(".ts")).sort();
const results = files.map((f) => measure(loadModule(join(SETS_DIR, f))));
const baseline = JSON.parse(readFileSync(BASELINE, "utf8"));
const errors = judge(results, baseline);

const failing = results.filter((r) => r.longest > MAX_LONGEST || r.shortest > MAX_SHORTEST);
console.log("set | questions | correct strict longest % | strict shortest % | max position % | worst (correct ÷ avg distractor length)");
for (const r of [...results].sort((a, b) => b.longest - a.longest)) {
  console.log(`${r.slug} | ${r.n} | ${r.longest} | ${r.shortest} | ${r.maxPos} | ${r.worst.map((w) => `${w.id} ${w.ratio.toFixed(2)}`).join(", ")}`);
}
if (errors.length) {
  console.error(`\ncheck:practice-quality FAILED (${errors.length}):\n` + errors.map((e) => "  - " + e).join("\n"));
  process.exit(1);
}
console.log(`\ncheck:practice-quality — ${results.length} sets, ${results.reduce((a, r) => a + r.n, 0)} questions; ${results.length - failing.length} pass the ${MAX_LONGEST}%/${MAX_SHORTEST}% length rules, ${failing.length} baselined (${baseline.length ? "open backlog, OPS-GUIDE §9" : "strict, no baseline"}); ${nTests} self-tests: OK`);
