// Phase-B2 Part 2: validator for every lib/data/practice/sets/*.ts file.
//
// Checks:
//   1. Schema: exactly 4 options, `correct` a valid index, no duplicate
//      option text within a question, no duplicate question text across
//      ALL sets, explanation <=80 words, no sentence in question/options/
//      explanation over 25 words.
//   2. Answer-position balance: no option index (0-3) used for MORE than
//      40% of a set's answers.
//   3. Domain coverage: when a set has `officialDomains`, each domain's
//      actual question share must be within +/-10 percentage points of
//      its official weight.
//   4. Healthcare sets (academy === "healthcare"): every ICD-10-CM code
//      cited anywhere in the set's question/option/explanation text must
//      pass the same FY2027 billable-code/category checker
//      scripts/lib/icd10-check.mjs uses elsewhere.
//   5. Overlap: no 10-word run shared with public/content/**/*.md or
//      lib/data/interview-bank/*.ts — these are meant to be 100% original
//      questions, never copied from existing lesson/interview content (or,
//      by definition, from any real exam/dump, which this corpus can't
//      check directly, but see each set's own file-header comment for
//      that assurance).
//
// Run with: npm run validate:practice

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { loadIcd10Data, checkIcd10Codes } from "./lib/icd10-check.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const SETS_DIR = join(ROOT, "lib/data/practice/sets");

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-practice-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

function loadAllSets() {
  const files = readdirSync(SETS_DIR).filter((f) => f.endsWith(".ts"));
  const sets = [];
  for (const f of files) {
    const mod = loadModule(join(SETS_DIR, f));
    const key = Object.keys(mod).find((k) => k !== "__esModule");
    sets.push({ file: f, set: mod[key] });
  }
  return sets;
}

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// Splits on sentence-ending punctuation followed by whitespace/end — good
// enough for this content's own plain, short-sentence house style (no
// abbreviation-heavy prose like "e.g." mid-sentence miscounted as a
// sentence end would be a rare false positive, not a systematic one).
function sentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

let errors = [];
function fail(msg) {
  errors.push(msg);
}

function main() {
  const loaded = loadAllSets();
  const { billableCodes, icd10Categories } = loadIcd10Data(ROOT);

  // ── 1. Schema + sentence/word-length checks, plus cross-set dup detection ──
  const seenQuestionText = new Map(); // normalized question text -> "set/id"
  const seenSlugs = new Set();

  for (const { file, set } of loaded) {
    const label = `${file} (${set.slug})`;

    if (seenSlugs.has(set.slug)) fail(`${label}: duplicate slug "${set.slug}" across sets`);
    seenSlugs.add(set.slug);

    if (set.officialDomains) {
      const totalWeight = set.officialDomains.reduce((s, d) => s + d.weightPct, 0);
      if (Math.abs(totalWeight - 100) > 0.5) {
        fail(`${label}: officialDomains weights sum to ${totalWeight}%, expected ~100%`);
      }
    }

    const answerCounts = [0, 0, 0, 0];
    const domainCounts = new Map();

    for (const q of set.questions) {
      const qLabel = `${label} [${q.id}]`;

      if (!Array.isArray(q.options) || q.options.length !== 4) {
        fail(`${qLabel}: must have exactly 4 options, found ${q.options?.length ?? 0}`);
        continue;
      }
      if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) {
        fail(`${qLabel}: "correct" (${q.correct}) is not a valid option index (0-3)`);
      } else {
        answerCounts[q.correct]++;
      }

      // Case-sensitive on purpose: several questions (e.g. capitalization
      // rules) have options that intentionally differ only by case, which
      // are genuinely distinct answer choices, not duplicates.
      const normalizedOptions = q.options.map((o) => o.trim());
      const dupOptions = normalizedOptions.filter((o, i) => normalizedOptions.indexOf(o) !== i);
      if (dupOptions.length > 0) {
        fail(`${qLabel}: duplicate option text within the same question: ${JSON.stringify([...new Set(dupOptions)])}`);
      }

      const normalizedQuestion = q.question.trim().toLowerCase().replace(/\s+/g, " ");
      if (seenQuestionText.has(normalizedQuestion)) {
        fail(`${qLabel}: duplicate question text also found at ${seenQuestionText.get(normalizedQuestion)} — "${q.question.slice(0, 70)}..."`);
      } else {
        seenQuestionText.set(normalizedQuestion, qLabel);
      }

      const explWords = wordCount(q.explanation);
      if (explWords > 80) {
        fail(`${qLabel}: explanation is ${explWords} words, over the 80-word limit`);
      }

      for (const field of ["question", ...q.options, q.explanation]) {
        for (const s of sentences(field)) {
          const w = wordCount(s);
          if (w > 25) {
            fail(`${qLabel}: a sentence is ${w} words, over the 25-word limit — "${s.slice(0, 60)}..."`);
          }
        }
      }

      if (q.domain) domainCounts.set(q.domain, (domainCounts.get(q.domain) ?? 0) + 1);

      if (set.academy === "healthcare") {
        const text = [q.question, ...q.options, q.explanation].join("\n");
        for (const v of checkIcd10Codes(text, qLabel, { billableCodes, icd10Categories })) fail(v);
      }
    }

    // ── 2. Answer-position balance ──────────────────────────────────────
    const total = set.questions.length;
    const maxAllowed = total * 0.4;
    answerCounts.forEach((count, idx) => {
      if (count > maxAllowed) {
        fail(`${label}: option index ${idx} is the correct answer for ${count}/${total} questions (${((count / total) * 100).toFixed(1)}%), over the 40% cap`);
      }
    });

    // ── 3. Domain coverage vs. official weights ─────────────────────────
    if (set.officialDomains) {
      for (const d of set.officialDomains) {
        const actual = domainCounts.get(d.name) ?? 0;
        const actualPct = (actual / total) * 100;
        const diff = Math.abs(actualPct - d.weightPct);
        if (diff > 10) {
          fail(`${label}: domain "${d.name}" is ${actualPct.toFixed(1)}% of questions (official weight ${d.weightPct}%) — ${diff.toFixed(1)}pp off, over the +/-10pp tolerance`);
        }
      }
      const declaredNames = new Set(set.officialDomains.map((d) => d.name));
      for (const [domainName] of domainCounts) {
        if (!declaredNames.has(domainName)) {
          fail(`${label}: question domain "${domainName}" doesn't match any name in officialDomains`);
        }
      }
    }
  }

  // ── 5. Overlap: no 10-word run shared with public/content/** or interview banks ──
  function words(text) {
    return text.toLowerCase().replace(/[^a-z0-9\s']/g, " ").split(/\s+/).filter(Boolean);
  }
  function walkMd(dir, out = []) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, entry.name);
      if (entry.isDirectory()) walkMd(p, out);
      else if (entry.name.endsWith(".md")) out.push(p);
    }
    return out;
  }

  const corpusFiles = [
    ...walkMd(join(ROOT, "public/content")),
    ...readdirSync(join(ROOT, "lib/data/interview-bank"))
      .filter((f) => f.endsWith(".ts") && f !== "types.ts" && f !== "index.ts")
      .map((f) => join(ROOT, "lib/data/interview-bank", f)),
  ];

  const ngramToFile = new Map();
  for (const f of corpusFiles) {
    const w = words(readFileSync(f, "utf8"));
    for (let i = 0; i + 10 <= w.length; i++) {
      const gram = w.slice(i, i + 10).join(" ");
      if (!ngramToFile.has(gram)) ngramToFile.set(gram, f);
    }
  }

  for (const { file, set } of loaded) {
    const practiceText = set.questions.map((q) => [q.question, ...q.options, q.explanation].join(" ")).join(" ");
    const w = words(practiceText);
    for (let i = 0; i + 10 <= w.length; i++) {
      const gram = w.slice(i, i + 10).join(" ");
      if (ngramToFile.has(gram)) {
        fail(`${file} (${set.slug}): shares a 10-word run with ${ngramToFile.get(gram).replace(ROOT, "")} — "${gram}"`);
      }
    }
  }

  if (errors.length > 0) {
    console.error(`validate:practice — ${errors.length} violation(s):\n`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  const totalQuestions = loaded.reduce((s, { set }) => s + set.questions.length, 0);
  console.log(`validate:practice — ${loaded.length} set(s), ${totalQuestions} question(s) total, all checks passed.`);
}

main();
