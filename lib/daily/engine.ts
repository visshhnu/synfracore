// Phase-D3 Part 2/3: pure, deterministic logic for the Daily 5 quiz and its
// streak tracking. No DOM, no localStorage, no Date.now() defaults — every
// function takes the current instant/date explicitly, so scripts/test-
// daily.mjs can exercise it with fixed inputs. See lib/daily/storage.ts for
// the localStorage wrapper that calls these, and app/daily/DailyClient.tsx
// for the UI that calls that.

export const DAILY_EPOCH_IST = "2026-12-01"; // dayIndex 0 — Part 1's launch day.

/** "YYYY-MM-DD" for the given instant, in Asia/Kolkata (IST, UTC+5:30) —
 * computed from the instant's own UTC epoch ms, so it's independent of the
 * host machine's own timezone (that's what makes this testable with a
 * fixed `new Date("...Z")` and the exact answer in any CI timezone). */
export function getISTDateString(instant: Date): string {
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  const shifted = new Date(instant.getTime() + IST_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Milliseconds until the next IST midnight, for the "come back in Xh Ym" countdown. */
export function msUntilNextISTMidnight(instant: Date): number {
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  const shifted = new Date(instant.getTime() + IST_OFFSET_MS);
  const nextMidnightShifted = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate() + 1);
  return nextMidnightShifted - shifted.getTime();
}

function parseISODate(dateStr: string): { y: number; m: number; d: number } {
  const [y, m, d] = dateStr.split("-").map(Number);
  return { y, m, d };
}

/** Integer day offset of `dateStr` (an IST "YYYY-MM-DD") from DAILY_EPOCH_IST. Can be negative. */
export function dayIndexSinceEpoch(dateStr: string, epoch: string = DAILY_EPOCH_IST): number {
  const t = parseISODate(dateStr);
  const e = parseISODate(epoch);
  const tMs = Date.UTC(t.y, t.m - 1, t.d);
  const eMs = Date.UTC(e.y, e.m - 1, e.d);
  return Math.round((tMs - eMs) / 86_400_000);
}

/** `dateStr` (an IST "YYYY-MM-DD") shifted by `deltaDays` (may be negative). */
export function addDaysToDateString(dateStr: string, deltaDays: number): string {
  const t = parseISODate(dateStr);
  const shifted = new Date(Date.UTC(t.y, t.m - 1, t.d + deltaDays));
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// ── Seeded shuffle ──────────────────────────────────────────────────────
// mulberry32: small, fast, deterministic PRNG. Seeded from a simple string
// hash of the track name, so "the same track always shuffles the pool the
// same way" with no external randomness source.
function hashStringToSeed(s: string): number {
  let h = 2166136261 >>> 0; // FNV-1a basis
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic Fisher-Yates shuffle, seeded by `seedStr` — same input array (by
 * length/content) and seedStr always produce the same output order. */
export function seededShuffle<T>(arr: readonly T[], seedStr: string): T[] {
  const rand = mulberry32(hashStringToSeed(seedStr));
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Today's 5 picks for `track`'s `pool`, deterministic for a given IST
 * `dateStr` — everyone sees the same 5 for the same track and day. Starts
 * at `dayIndex * 5` into a track-seeded shuffle of the pool and wraps
 * around at the end, so a question doesn't repeat until the whole pool
 * has been used (modulo the wrap boundary itself, where a cycle that
 * doesn't divide evenly into 5s can repeat 1-4 items a little early). */
export function getTodaysFive<T>(pool: readonly T[], track: string, dateStr: string): T[] {
  const n = pool.length;
  if (n === 0) return [];
  const shuffled = seededShuffle(pool, track);
  const rawIndex = dayIndexSinceEpoch(dateStr);
  const dayIndex = rawIndex < 0 ? 0 : rawIndex;
  const start = (dayIndex * 5) % n;
  const take = Math.min(5, n);
  const result: T[] = [];
  for (let i = 0; i < take; i++) {
    result.push(shuffled[(start + i) % n]);
  }
  return result;
}

// ── Streaks ─────────────────────────────────────────────────────────────
export type StreakState = {
  lastCompletedDate: string | null; // IST "YYYY-MM-DD"
  currentStreak: number;
  bestStreak: number;
  last30: Record<string, number>; // IST date -> score (0-5)
};

export const EMPTY_STREAK_STATE: StreakState = {
  lastCompletedDate: null,
  currentStreak: 0,
  bestStreak: 0,
  last30: {},
};

/** Called on every visit (not just completion): if a full IST day was
 * missed since the last completion, the current streak resets to 0 now,
 * rather than waiting for the next completion to notice. Same-day or
 * one-day-old (still "alive, pending today") states pass through unchanged. */
export function reconcileStreakOnVisit(state: StreakState, todayIST: string): StreakState {
  if (!state.lastCompletedDate) return state;
  if (state.lastCompletedDate === todayIST) return state;
  if (state.lastCompletedDate === addDaysToDateString(todayIST, -1)) return state;
  return { ...state, currentStreak: 0 };
}

function pruneLast30(last30: Record<string, number>, todayIST: string): Record<string, number> {
  const cutoff = addDaysToDateString(todayIST, -29);
  const out: Record<string, number> = {};
  for (const [date, score] of Object.entries(last30)) {
    if (date >= cutoff && date <= todayIST) out[date] = score;
  }
  return out;
}

/** Called when the user finishes today's 5 (any score counts). Consecutive
 * days (yesterday -> today) increment the streak; a same-day replay leaves
 * the streak unchanged (only the stored score for today is updated); any
 * other gap resets to a fresh streak of 1. bestStreak only ever grows. */
export function recordCompletion(state: StreakState, todayIST: string, score: number): StreakState {
  const reconciled = reconcileStreakOnVisit(state, todayIST);

  let newStreak: number;
  if (reconciled.lastCompletedDate === todayIST) {
    newStreak = reconciled.currentStreak; // same-day replay -> no change
  } else if (reconciled.lastCompletedDate === addDaysToDateString(todayIST, -1)) {
    newStreak = reconciled.currentStreak + 1; // consecutive day
  } else {
    newStreak = 1; // first-ever completion, or a gap -> fresh streak
  }

  const last30 = pruneLast30({ ...reconciled.last30, [todayIST]: score }, todayIST);

  return {
    lastCompletedDate: todayIST,
    currentStreak: newStreak,
    bestStreak: Math.max(reconciled.bestStreak, newStreak),
    last30,
  };
}
