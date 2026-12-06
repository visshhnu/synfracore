// CC-TASK-CLEANUP-1 Part 3: structural validator for lib/data/quizzes.ts —
// the 141-question bank behind components/tech/LabsSection.tsx's
// QUIZ_ACADEMIES. This file predates validate:practice and had no checks
// at all until now.
//
// Checks (structural only — looser than validate:practice, since this is
// older content):
//   1. Unique ids across the whole file.
//   2. `correct` is a valid index into that question's own `options`.
//   3. Options are non-empty strings and distinct within a question.
//   4. A non-empty explanation on every MCQ question.
//   5. No duplicate question text (normalized) anywhere in the file.
//   6. Every flashcard has both a non-empty `front` and `back`.
//   7. MCQ answer-position spread: no option index is the correct answer
//      for more than 50% of one quiz set's questions (reported either way —
//      see the printed spread per set).
//
// Run with: npm run validate:quizzes

import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-quizzes-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

let errors = [];
function fail(msg) {
  errors.push(msg);
}

function main() {
  const { allQuizzes } = loadModule(join(ROOT, "lib/data/quizzes.ts"));

  const seenIds = new Map(); // id -> label of first occurrence
  const seenQuestionText = new Map(); // normalized question text -> label
  let totalQuestions = 0;
  let totalFlashcards = 0;
  const spreadReport = [];

  for (const [techSlug, sets] of Object.entries(allQuizzes)) {
    for (const set of sets) {
      const setLabel = `${techSlug}/${set.id}`;

      if (seenIds.has(set.id)) {
        fail(`${setLabel}: duplicate set id "${set.id}", first seen at ${seenIds.get(set.id)}`);
      } else {
        seenIds.set(set.id, setLabel);
      }

      if (set.type === "flashcard") {
        for (const card of set.flashcards ?? []) {
          const cardLabel = `${setLabel} [${card.id}]`;
          totalFlashcards++;

          if (seenIds.has(card.id)) {
            fail(`${cardLabel}: duplicate id "${card.id}", first seen at ${seenIds.get(card.id)}`);
          } else {
            seenIds.set(card.id, cardLabel);
          }

          if (!card.front || !card.front.trim()) fail(`${cardLabel}: missing/empty "front"`);
          if (!card.back || !card.back.trim()) fail(`${cardLabel}: missing/empty "back"`);
        }
        continue;
      }

      // mcq / fillblank: question-based sets.
      const answerCounts = new Map(); // option index -> count
      const questions = set.questions ?? [];

      for (const q of questions) {
        const qLabel = `${setLabel} [${q.id}]`;
        totalQuestions++;

        if (seenIds.has(q.id)) {
          fail(`${qLabel}: duplicate id "${q.id}", first seen at ${seenIds.get(q.id)}`);
        } else {
          seenIds.set(q.id, qLabel);
        }

        if (!Array.isArray(q.options) || q.options.length === 0) {
          fail(`${qLabel}: "options" must be a non-empty array`);
        } else {
          const emptyOptions = q.options.filter((o) => !o || !o.trim());
          if (emptyOptions.length > 0) fail(`${qLabel}: contains empty option text`);

          const normalizedOptions = q.options.map((o) => o.trim());
          const dupOptions = normalizedOptions.filter((o, i) => normalizedOptions.indexOf(o) !== i);
          if (dupOptions.length > 0) {
            fail(`${qLabel}: duplicate option text within the same question: ${JSON.stringify([...new Set(dupOptions)])}`);
          }

          if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.options.length) {
            fail(`${qLabel}: "correct" (${q.correct}) is not a valid index into its ${q.options.length} option(s)`);
          } else {
            answerCounts.set(q.correct, (answerCounts.get(q.correct) ?? 0) + 1);
          }
        }

        if (!q.explanation || !q.explanation.trim()) {
          fail(`${qLabel}: missing/empty "explanation"`);
        }

        const normalizedQuestion = q.question.trim().toLowerCase().replace(/\s+/g, " ");
        if (seenQuestionText.has(normalizedQuestion)) {
          fail(`${qLabel}: duplicate question text also found at ${seenQuestionText.get(normalizedQuestion)} — "${q.question.slice(0, 70)}..."`);
        } else {
          seenQuestionText.set(normalizedQuestion, qLabel);
        }
      }

      if (questions.length > 0) {
        const total = questions.length;
        let maxIdx = -1, maxCount = 0;
        for (const [idx, count] of answerCounts) {
          if (count > maxCount) { maxCount = count; maxIdx = idx; }
        }
        const pct = (maxCount / total) * 100;
        spreadReport.push({ setLabel, total, maxIdx, maxCount, pct, overCap: pct > 50 });
      }
    }
  }

  // Reported, not failed: most of these sets have 1-8 questions, so a
  // >50% share on one index is often mathematically unavoidable (a
  // 1-question set is always 100%, a 2-question set is always >=50%) —
  // not a structural defect fixable without rewriting question content,
  // which this task explicitly keeps out of scope (see the separate,
  // report-only answer-accuracy pass). Printed in full either way.
  console.log("validate:quizzes — answer-position spread per MCQ/fillblank set (max share on one index):");
  for (const r of spreadReport) {
    const flag = r.overCap ? "  [over the 50% cap]" : "";
    console.log(`  ${r.setLabel}: index ${r.maxIdx} = ${r.maxCount}/${r.total} (${r.pct.toFixed(1)}%)${flag}`);
  }
  const overCapCount = spreadReport.filter((r) => r.overCap).length;
  console.log(`validate:quizzes — ${overCapCount}/${spreadReport.length} set(s) are over the 50% answer-position cap (reported only, not a failure — see comment above).`);

  if (errors.length > 0) {
    console.error(`\nvalidate:quizzes — ${errors.length} violation(s):\n`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  const totalSets = Object.values(allQuizzes).flat().length;
  console.log(`\nvalidate:quizzes — ${totalQuestions} question(s) + ${totalFlashcards} flashcard(s) across ${totalSets} set(s), all structural checks passed.`);
}

main();
