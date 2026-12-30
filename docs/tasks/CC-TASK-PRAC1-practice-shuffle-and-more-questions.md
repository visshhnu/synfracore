# CC TASK — PRAC1: Practice sets — shuffle, fair answers, more questions

Branch `feat/prac1-practice-quality` from main (newest). Save this file as `docs/tasks/CC-TASK-PRAC1-practice-shuffle-and-more-questions.md` in the first commit. The owner deploys; STOP for tech-lead review before each merge.

**Why (owner feedback, 30 Dec, `/practice/statistics-practice` on a phone):** the set has only 25 questions, they always appear in the same order, and the options never move. Tech-lead check on main `e0d2a8d`:
- 23 standalone sets hold 672 questions; most have 20–25.
- Answer positions are balanced overall (for example, statistics 6/6/7/6).
- **The correct option is the longest option in 79% of the questions**, and in 100% for argo-capa, docker-dca and nodejs, and 96% for statistics. A learner can pass by picking the longest answer. This is the most important fix.
- `components/practice/PracticeRunner.tsx` shows questions and options in a fixed order.

## Rules
- **Don't touch:** the question-bank / exam-bank tables (never read, export or change them); `/question-bank`; any Supabase data. This task is the static `/practice/*` sets and the prep mocks only.
- **Original questions only:** no exam dumps; rewrite, never copy. Every number is proven by a fixture or a dated source, as now.
- **Healthcare sets** (home-health-icd10, oasis-poc and any healthcare mock): a FULL tech-lead review. List every changed question with before and after.
- **No change to scoring storage:** best score per set stays in the browser (`practiceLocal`), and the signed-in save (G0) keeps working. Results are keyed by question id, never by position.

## Part A — Shuffle (app code, small)
1. **Hydration:** the prerendered HTML keeps the stored order, so crawlers and the first paint are unchanged and there is no React #418 hydration mismatch. Shuffle only **after mount**, in a `useEffect`, using `crypto.getRandomValues` with a per-attempt seed held in component state.
2. **Question order:** shuffled per attempt. A **"New order"** button reshuffles and resets the attempt.
3. **Option order:** shuffled per question per attempt. Keep a per-question map from displayed position to original index, and score against the original `correct` index.
4. **Opt-out:** a question can set `fixedOptions: true` when its options must stay in order (for example "All of these", "Both A and B" or numeric ranges). Add a guard check: any option text that refers to another option's position must set `fixedOptions`, or be rewritten (preferred).
5. **Explanations:** an explanation must never say "option A" or "the first choice". The guard fails on these patterns.
6. **Prep mocks** (`/practice/prep-*-mock`) get the same shuffle. Their stored positions stay balanced for the printed version.
7. **Optional, if small:** "Practice 20 random" (draws from the full set), a domain filter, and "Retry the ones I got wrong" (in memory only).
8. Run the existing page-weight check. The runner must not grow the page by more than about 2 KB.

## Part B — Fair options (content)
1. **New guard `check:practice-quality`** in predeploy, over every practice set and prep mock:
   - the correct option is the longest in **at most 35%** of a set's questions (the strict longest; ties don't count);
   - the correct option is the shortest in at most 35%;
   - no position is correct more than 40% of the time in the stored order (the existing rule);
   - no "all/none of the above" unless `fixedOptions` is set;
   - each set's guard output lists its worst questions (correct-option length ÷ average distractor length).
2. **Fix the sets**, worst first (argo-capa, docker-dca, nodejs, statistics, typescript, ai-evals, ai-rag, content-email, cybersecurity mock, rhcsa…), until all pass:
   - rewrite distractors so they're as specific and as long as the right answer (plausible, wrong for a clear reason);
   - or tighten the correct option.

   Don't change what a question tests. Keep the explanation in step.
3. **Baseline file:** `data/practice-quality-baseline.json` starts with every failing set and must shrink to `[]` by the end of this task, the same ratchet as LESSON11b.

## Part C — More questions (content, in batches)
**Target:** every standalone set grows to **at least 60 questions**. The flagship sets for jobs and careers grow to **100**: statistics, home-health-icd10, oasis-poc, docker-dca, rhcsa-ex200, typescript, nodejs and prometheus-pca. Questions spread across the set's domains, with more scenario and "what would you do" items, and fewer definitions.

Each batch is one branch and one review:

| Batch | Sets |
|---|---|
| C1 | statistics → 100 (the owner's example), plus a domain filter shown on this set |
| C2 | home-health-icd10 + oasis-poc → 100 each (healthcare: FULL review; cite FY2027 ICD-10-CM / OASIS-E2 with dates) |
| C3 | docker-dca, rhcsa-ex200, prometheus-pca, argo-capa → 100 / 100 / 100 / 60 |
| C4 | typescript, nodejs → 100 each (run every code snippet; store the outputs as fixtures) |
| C5 | the remaining sets → 60 each |

For every batch:
- **numbers:** recomputed by a fixture script (like `scripts/test-stats-ml.mjs`);
- **code:** questions with code outputs are run;
- **sources:** facts that change carry a source and a date;
- **guards:** `check:prep`/overlap guards stay green (no 10-word runs copied from lessons or other sets);
- **position balance:** answer positions are balanced with `balanceAnswerPositions`;
- **set page:** the page shows the new count and "Last verified" date.

## Order and reports
1. **Part A + Part B** on `feat/prac1-practice-quality`. Report:
   - before and after "longest-correct %" per set;
   - a phone screenshot of the shuffled statistics set at 390 px (dark and light);
   - proof that the HTML order is unchanged and there's no hydration warning in the console;
   - page sizes.

   STOP.
2. **Then C1** (statistics → 100) on `feat/prac1-c1-statistics`. Report the counts per domain and the fixture results. STOP.
3. **C2–C5** one at a time, each with its own STOP.

Every guard runs on the `.nvmrc` Node version and Node 24. Update `docs/OPERATIONAL-GUIDE.md` (new guard; §9 entries). Stage new files before predeploy. Push and STOP before merge. No deploy.
