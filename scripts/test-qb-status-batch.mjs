// CC-TASK-QB-1 Fix 2 equivalence test: proves getAttemptStatusesForPapers()'s
// batched "pick latest per paper" reducer (pickAttemptStatuses(), exported
// pure from lib/supabase/questionBank.ts) returns exactly what calling
// getLatestSubmittedAttempt()/getLatestInProgressAttempt() once per paper
// would have returned — using fixture attempt rows, no live Supabase client.
//
// Run with: npm run test:qb-status

import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-qb-status-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { pickAttemptStatuses } = loadModule(join(ROOT, "lib/supabase/questionBank.ts"));

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log(`  ok - ${name}`);
  } else {
    failures++;
    console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`);
  }
}

// ── Fixture: paper_attempts rows for a single user across several papers ──
// Shape matches the real table closely enough for this test's purpose:
// id, paper_id, started_at, submitted_at (null = in-progress), score, total.
const ATTEMPTS = [
  // p1: a single submitted attempt, nothing else.
  { id: "a1", paper_id: "p1", started_at: "2026-12-01T10:00:00Z", submitted_at: "2026-12-01T10:20:00Z", score: 8, total: 10 },

  // p2: only an in-progress attempt, never submitted.
  { id: "a2", paper_id: "p2", started_at: "2026-12-02T09:00:00Z", submitted_at: null, score: null, total: null },

  // p3: a submitted attempt, then a LATER in-progress attempt started after
  // it — submitted must still win (precedence, not recency).
  { id: "a3a", paper_id: "p3", started_at: "2026-12-01T08:00:00Z", submitted_at: "2026-12-01T08:15:00Z", score: 5, total: 10 },
  { id: "a3b", paper_id: "p3", started_at: "2026-12-03T08:00:00Z", submitted_at: null, score: null, total: null },

  // p4: TWO submitted attempts at different times — the batched picker must
  // pick the one with the later submitted_at, not just any/the first.
  { id: "a4a", paper_id: "p4", started_at: "2026-11-01T08:00:00Z", submitted_at: "2026-11-01T08:10:00Z", score: 3, total: 10 },
  { id: "a4b", paper_id: "p4", started_at: "2026-12-04T08:00:00Z", submitted_at: "2026-12-04T08:10:00Z", score: 9, total: 10 },

  // p5: no attempts at all for this paper (not present in ATTEMPTS) —
  // handled implicitly by just not listing p5 here; checked below via
  // "no entry in the result map".

  // p6: a submitted attempt with a null score/total (shouldn't normally
  // happen, but the original per-paper caller code guarded for it) plus an
  // in-progress attempt — must fall through to "in_progress", not
  // "submitted" with a null score.
  { id: "a6a", paper_id: "p6", started_at: "2026-12-05T08:00:00Z", submitted_at: "2026-12-05T08:10:00Z", score: null, total: null },
  { id: "a6b", paper_id: "p6", started_at: "2026-12-06T08:00:00Z", submitted_at: null, score: null, total: null },

  // p7: two submitted attempts with the IDENTICAL submitted_at (a tie) but
  // identical score/total too, so which one "wins" the tie-break can't
  // change the observable result — proves ties don't crash the reducer.
  { id: "a7a", paper_id: "p7", started_at: "2026-12-01T08:00:00Z", submitted_at: "2026-12-01T09:00:00Z", score: 7, total: 10 },
  { id: "a7b", paper_id: "p7", started_at: "2026-12-01T08:30:00Z", submitted_at: "2026-12-01T09:00:00Z", score: 7, total: 10 },
];

const PAPER_IDS = ["p1", "p2", "p3", "p4", "p5", "p6", "p7"];

// ── Reference implementations: exactly what getLatestSubmittedAttempt() /
// getLatestInProgressAttempt() would return for ONE paper at a time, plus
// the original caller-side precedence logic both page.tsx call sites had
// before this fix (check submitted first, only check in-progress if no
// qualifying submitted attempt was found). ──
function referenceLatestSubmitted(paperId) {
  const matches = ATTEMPTS.filter((r) => r.paper_id === paperId && r.submitted_at !== null);
  matches.sort((a, b) => (a.submitted_at < b.submitted_at ? 1 : a.submitted_at > b.submitted_at ? -1 : 0));
  const top = matches[0];
  return top ? { score: top.score, total: top.total } : null;
}
function referenceLatestInProgress(paperId) {
  const matches = ATTEMPTS.filter((r) => r.paper_id === paperId && r.submitted_at === null);
  matches.sort((a, b) => (a.started_at < b.started_at ? 1 : a.started_at > b.started_at ? -1 : 0));
  return matches.length > 0;
}
function referenceStatusForPaper(paperId) {
  const submitted = referenceLatestSubmitted(paperId);
  if (submitted && submitted.score !== null && submitted.total !== null) {
    return { kind: "submitted", score: submitted.score, total: submitted.total };
  }
  if (referenceLatestInProgress(paperId)) return { kind: "in_progress" };
  return null;
}

// ── Build the two batched-query inputs exactly as getAttemptStatusesForPapers()'s
// two Supabase queries would return them: pre-sorted, filtered to the
// relevant submitted_at null-ness. ──
const submittedRows = ATTEMPTS.filter((r) => r.submitted_at !== null)
  .sort((a, b) => (a.submitted_at < b.submitted_at ? 1 : a.submitted_at > b.submitted_at ? -1 : 0))
  .map((r) => ({ paper_id: r.paper_id, score: r.score, total: r.total }));

const inProgressRows = ATTEMPTS.filter((r) => r.submitted_at === null)
  .sort((a, b) => (a.started_at < b.started_at ? 1 : a.started_at > b.started_at ? -1 : 0))
  .map((r) => ({ paper_id: r.paper_id }));

const batched = pickAttemptStatuses(submittedRows, inProgressRows);

// ── Compare batched result against the per-paper reference, for every paper ──
for (const paperId of PAPER_IDS) {
  const expected = referenceStatusForPaper(paperId);
  const actual = batched.get(paperId) ?? null;

  if (expected === null) {
    check(`${paperId}: no status (no attempts, or nothing qualifying)`, actual === null, JSON.stringify(actual));
    continue;
  }
  check(`${paperId}: status kind matches ("${expected.kind}")`, actual?.kind === expected.kind, JSON.stringify({ expected, actual }));
  if (expected.kind === "submitted") {
    check(
      `${paperId}: submitted score/total match`,
      actual?.kind === "submitted" && actual.score === expected.score && actual.total === expected.total,
      JSON.stringify({ expected, actual })
    );
  }
}

// ── Specific named assertions for the trickier cases, spelled out so a
// future regression here fails with an obvious message, not just "p3/p4/p6
// mismatch". ──
check("p3: submitted attempt wins over a LATER in-progress attempt (precedence, not recency)", batched.get("p3")?.kind === "submitted");
check("p4: the LATER of two submitted attempts is picked (9/10, not 3/10)", batched.get("p4")?.score === 9 && batched.get("p4")?.total === 10);
check("p5: a paper with zero attempt rows has no entry at all", !batched.has("p5"));
check("p6: a null-score submitted attempt falls through to in_progress, not a null-score 'submitted'", batched.get("p6")?.kind === "in_progress");
check("p7: a tie on submitted_at between two identical-outcome rows doesn't crash and still returns the right score", batched.get("p7")?.kind === "submitted" && batched.get("p7")?.score === 7);

if (failures > 0) {
  console.error(`\n${failures} failure(s).`);
  process.exit(1);
}
console.log("\ntest:qb-status — the batched picker matches the per-paper reference logic exactly, all checks passed.");
