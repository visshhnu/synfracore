// Guardrail for lib/data/interview-bank/*.ts (docs/plans/interview-pack-plan.md
// §3 "Validator"). A bad entry here isn't just a content typo — a dangling
// lesson key breaks the "Study this" link on a prerendered page with no
// runtime error to catch it, and a duplicated id silently makes two
// questions collide under the same React key / anchor. Fails loudly instead.
//
// Checks, across every lib/data/interview-bank/*.ts role file (excluding
// types.ts and the index.ts barrel that re-exports interviewRoles):
//   1. No duplicate `id` across the whole bank (not just within one role file).
//   2. Every `lesson` {academy,technology,section} is a real key in
//      lib/content/index.ts's contentRegistry — same source of truth
//      generate-content-registry.mjs itself writes to.
//   3. Per role: at least 15 fresher / 15 mid / 10 senior questions, and at
//      least 4 "ai-era" topic questions.
//   4. Every `answer` is 80-220 words (split on whitespace). Every `lookFor`
//      has 2-4 items.
//   5. Filler guard: no `question` contains "actual"/"actually",
//      "genuinely", or "specifically" at all, and no `answer` contains any
//      one of them more than once (checked independently per term). These
//      are deliberate style tics that crept into generated content —
//      "genuinely" and "specifically" were themselves the replacement words
//      used to fix the original "actual"/"actually" tic, which just moved
//      the problem under new names. This check stops all three coming back
//      silently.
//
// Loads each bank file by actually executing it (esbuild -> CJS -> require),
// the same loadModule pattern generate-content-registry.mjs uses — a regex
// scan over the source wouldn't catch a question that's structurally wrong
// in a way TypeScript's own type-checking wouldn't flag either (e.g. an
// answer string built from a bad template literal).
//
// Run with: npm run validate:interview-bank

import { readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const BANK_DIR = join(ROOT, "lib/data/interview-bank");
const REGISTRY_PATH = join(ROOT, "lib/content/index.ts");

// Each filler term is checked independently: zero in a question, at most
// once in an answer. "actual"/"actually" was the original IP-4 guard;
// "genuinely" and "specifically" were added after an IP-5 review found the
// IP-4 fix-pass had replaced "actual(ly)" with those two words so often
// they became the exact same tic under a different name.
const FILLER_PATTERNS = [
  ['"actual"/"actually"', /\bactual(ly)?\b/gi],
  ['"genuinely"', /\bgenuinely\b/gi],
  ['"specifically"', /\bspecifically\b/gi],
];

const MIN_COUNTS = { fresher: 15, mid: 15, senior: 10 };
const MIN_AI_ERA = 4;
const WORD_MIN = 80;
const WORD_MAX = 220;

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-ivbank-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const registrySrc = readFileSync(REGISTRY_PATH, "utf8");
const registryKeys = new Set([...registrySrc.matchAll(/\["([^"]+)","[^"]+"\]/g)].map((m) => m[1]));

const bankFiles = readdirSync(BANK_DIR)
  .filter((f) => f.endsWith(".ts") && f !== "types.ts" && f !== "index.ts")
  .sort();

if (bankFiles.length === 0) {
  console.error(`No role bank files found in ${BANK_DIR}`);
  process.exit(1);
}

const failures = [];
const seenIds = new Map(); // id -> [file, ...]
let totalQuestions = 0;

for (const file of bankFiles) {
  const path = join(BANK_DIR, file);
  let mod;
  try {
    mod = loadModule(path);
  } catch (err) {
    failures.push(`${file}: failed to load module — ${err.message}`);
    continue;
  }

  const questions = mod.questions;
  if (!Array.isArray(questions)) {
    failures.push(`${file}: does not export a \`questions\` array`);
    continue;
  }

  const byLevel = { fresher: 0, mid: 0, senior: 0 };
  let aiEraCount = 0;

  for (const q of questions) {
    totalQuestions++;

    if (!seenIds.has(q.id)) seenIds.set(q.id, []);
    seenIds.get(q.id).push(file);

    const lessonKey = q.lesson ? `${q.lesson.academy}/${q.lesson.technology}/${q.lesson.section}` : "(missing lesson)";
    if (!q.lesson || !registryKeys.has(lessonKey)) {
      failures.push(`${file} [${q.id}]: lesson key "${lessonKey}" is not in lib/content/index.ts's registry`);
    }

    if (q.level in byLevel) {
      byLevel[q.level]++;
    } else {
      failures.push(`${file} [${q.id}]: unknown level "${q.level}"`);
    }

    if (q.topic === "ai-era") aiEraCount++;

    const wordCount = (q.answer ?? "").trim().split(/\s+/).filter(Boolean).length;
    if (wordCount < WORD_MIN || wordCount > WORD_MAX) {
      failures.push(`${file} [${q.id}]: answer is ${wordCount} words, must be ${WORD_MIN}-${WORD_MAX}`);
    }

    const lookForLen = Array.isArray(q.lookFor) ? q.lookFor.length : 0;
    if (lookForLen < 2 || lookForLen > 4) {
      failures.push(`${file} [${q.id}]: lookFor has ${lookForLen} items, must be 2-4`);
    }

    for (const [label, re] of FILLER_PATTERNS) {
      const questionHits = ((q.question ?? "").match(re) ?? []).length;
      if (questionHits > 0) {
        failures.push(`${file} [${q.id}]: question contains "${label}" (${questionHits}x) — not allowed in questions`);
      }
      const answerHits = ((q.answer ?? "").match(re) ?? []).length;
      if (answerHits > 1) {
        failures.push(`${file} [${q.id}]: answer contains "${label}" ${answerHits}x — at most once`);
      }
    }
  }

  for (const level of Object.keys(MIN_COUNTS)) {
    if (byLevel[level] < MIN_COUNTS[level]) {
      failures.push(`${file}: only ${byLevel[level]} "${level}" questions, needs at least ${MIN_COUNTS[level]}`);
    }
  }
  if (aiEraCount < MIN_AI_ERA) {
    failures.push(`${file}: only ${aiEraCount} "ai-era" questions, needs at least ${MIN_AI_ERA}`);
  }
}

for (const [id, files] of seenIds) {
  if (files.length > 1) {
    failures.push(`Duplicate id "${id}" across: ${files.join(", ")}`);
  }
}

if (failures.length > 0) {
  console.error(`\nInterview bank validation failed (${failures.length} issue(s)):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log(`Interview bank OK — ${bankFiles.length} role file(s), ${totalQuestions} question(s) total.`);
