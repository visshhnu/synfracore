// Phase-D3 Part 3: tests for lib/daily/engine.ts's pure functions — the
// deterministic daily-5 selection and the streak logic. No DOM, no
// localStorage, no real clock: every case passes fixed Date/string inputs.
// Run with: npm run test:daily

import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-test-daily-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const engine = loadModule(join(ROOT, "lib/daily/engine.ts"));
const {
  getISTDateString,
  dayIndexSinceEpoch,
  addDaysToDateString,
  seededShuffle,
  getTodaysFive,
  reconcileStreakOnVisit,
  recordCompletion,
  EMPTY_STREAK_STATE,
} = engine;

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log(`  ok - ${name}`);
  } else {
    failures++;
    console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`);
  }
}

function sameArray(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

// ── IST boundary ──────────────────────────────────────────────────────
check(
  "IST boundary: 2026-12-10T18:29Z is still 10 Dec IST",
  getISTDateString(new Date("2026-12-10T18:29:00Z")) === "2026-12-10"
);
check(
  "IST boundary: 2026-12-10T18:31Z is 11 Dec IST",
  getISTDateString(new Date("2026-12-10T18:31:00Z")) === "2026-12-11"
);
check(
  "IST boundary: exactly 18:30Z is the first instant of the next IST day",
  getISTDateString(new Date("2026-12-10T18:30:00Z")) === "2026-12-11"
);

// ── dayIndexSinceEpoch / addDaysToDateString ───────────────────────────
check("dayIndexSinceEpoch: the epoch date itself is day 0", dayIndexSinceEpoch("2026-12-01") === 0);
check("dayIndexSinceEpoch: one day after epoch is day 1", dayIndexSinceEpoch("2026-12-02") === 1);
check("addDaysToDateString: +1 day rolls over a month boundary", addDaysToDateString("2026-11-30", 1) === "2026-12-01");
check("addDaysToDateString: -1 day rolls back over a month boundary", addDaysToDateString("2026-12-01", -1) === "2026-11-30");

// ── getTodaysFive: determinism + distinctness ──────────────────────────
const pool20 = Array.from({ length: 20 }, (_, i) => ({ id: `q${i}` }));

const fiveA = getTodaysFive(pool20, "healthcare", "2026-12-07");
const fiveB = getTodaysFive(pool20, "healthcare", "2026-12-07");
check(
  "getTodaysFive: the same date and track always give the same 5 questions",
  sameArray(fiveA.map((q) => q.id), fiveB.map((q) => q.id)),
  `A=${JSON.stringify(fiveA.map((q) => q.id))} B=${JSON.stringify(fiveB.map((q) => q.id))}`
);
check(
  "getTodaysFive: the 5 are distinct",
  new Set(fiveA.map((q) => q.id)).size === 5,
  JSON.stringify(fiveA.map((q) => q.id))
);

const fiveDifferentTrack = getTodaysFive(pool20, "marketing", "2026-12-07");
check(
  "getTodaysFive: a different track gives a different 5 (seeded shuffle actually depends on the track name)",
  !sameArray(fiveA.map((q) => q.id), fiveDifferentTrack.map((q) => q.id))
);

const fiveNextDay = getTodaysFive(pool20, "healthcare", "2026-12-08");
check(
  "getTodaysFive: the next day gives a different 5 from today",
  !sameArray(fiveA.map((q) => q.id), fiveNextDay.map((q) => q.id))
);

// ── getTodaysFive: no repeats within one pass of the pool ──────────────
// pool20 has 20 items -> exactly 4 days (4*5=20) make up one full pass.
const seenAcrossOnePass = [];
for (let i = 0; i < 4; i++) {
  const dateStr = addDaysToDateString("2026-12-01", i);
  const five = getTodaysFive(pool20, "all", dateStr);
  for (const q of five) seenAcrossOnePass.push(q.id);
}
check(
  "getTodaysFive: no repeats across one full pass of a pool whose size is a multiple of 5",
  new Set(seenAcrossOnePass).size === 20 && seenAcrossOnePass.length === 20,
  JSON.stringify(seenAcrossOnePass)
);

// ── streak logic ────────────────────────────────────────────────────────
const day1 = "2026-12-01";
const day2 = "2026-12-02";
const day3 = "2026-12-03";
const day5 = "2026-12-05"; // a gap after day2 (day3/day4 skipped)

let s = recordCompletion(EMPTY_STREAK_STATE, day1, 5);
check("streak: first-ever completion sets currentStreak to 1", s.currentStreak === 1, JSON.stringify(s));
check("streak: first-ever completion sets bestStreak to 1", s.bestStreak === 1);

s = recordCompletion(s, day2, 3);
check("streak: consecutive day -> +1", s.currentStreak === 2, JSON.stringify(s));
check("streak: bestStreak follows currentStreak upward", s.bestStreak === 2);

const sBeforeReplay = s;
s = recordCompletion(s, day2, 4);
check("streak: same-day replay -> currentStreak unchanged", s.currentStreak === sBeforeReplay.currentStreak, JSON.stringify(s));
check("streak: same-day replay -> lastCompletedDate unchanged", s.lastCompletedDate === day2);
check("streak: same-day replay -> the stored score for that day is updated", s.last30[day2] === 4);

s = recordCompletion(s, day3, 1);
check("streak: consecutive day after a replay -> +1", s.currentStreak === 3, JSON.stringify(s));

const bestBeforeGap = s.bestStreak;
s = recordCompletion(s, day5, 5);
check("streak: a one-day-plus gap -> reset to 1", s.currentStreak === 1, JSON.stringify(s));
check("streak: bestStreak is kept (never decreases) across a reset", s.bestStreak === bestBeforeGap, JSON.stringify(s));

// ── reconcileStreakOnVisit: a missed day resets on the NEXT VISIT, even without a completion ──
const liveState = { lastCompletedDate: day2, currentStreak: 4, bestStreak: 4, last30: {} };
const stillAliveYesterday = reconcileStreakOnVisit(liveState, day3); // day2 -> day3 is a 1-day-old streak, still alive
check("reconcileStreakOnVisit: visiting the day right after lastCompletedDate doesn't reset", stillAliveYesterday.currentStreak === 4);
const brokenAfterGap = reconcileStreakOnVisit(liveState, "2026-12-05"); // 3 days later -> missed at least one full day
check("reconcileStreakOnVisit: visiting after a missed day resets currentStreak to 0", brokenAfterGap.currentStreak === 0, JSON.stringify(brokenAfterGap));
check("reconcileStreakOnVisit: a reset on visit doesn't touch bestStreak", brokenAfterGap.bestStreak === 4);

// ── seededShuffle sanity (used directly by getTodaysFive above, checked once more in isolation) ──
const shuffled1 = seededShuffle(["a", "b", "c", "d", "e"], "tech-ai");
const shuffled2 = seededShuffle(["a", "b", "c", "d", "e"], "tech-ai");
check("seededShuffle: same input + seed -> same output order", sameArray(shuffled1, shuffled2));
check("seededShuffle: output is a permutation of the input (same elements)", [...shuffled1].sort().join() === ["a", "b", "c", "d", "e"].sort().join());

if (failures > 0) {
  console.error(`\n${failures} failure(s).`);
  process.exit(1);
}
console.log("\ntest:daily — all checks passed.");
