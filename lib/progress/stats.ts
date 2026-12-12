// Dashboard maths (G0). Pure, UTC-based, fixture-tested in
// scripts/test-progress.mjs.

/** Whole-number % complete, clamped 0–100. 0 when the total is unknown. */
export function percentComplete(completed: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const pct = Math.floor((Math.max(0, completed) / total) * 100);
  return Math.min(100, pct);
}

export function utcDay(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}

function prevDay(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Days in a row (UTC) with at least one activity.
 * - Counts back from today. If there is nothing yet today, the streak is
 *   still alive and counts back from yesterday (you have until 23:59 UTC).
 * - A full UTC day with no activity resets it to 0.
 */
export const STREAK_RULE =
  "Days in a row (UTC) with at least one activity. Today counts once you do something; if you haven't yet, yesterday's streak still stands until midnight UTC. A whole day with nothing resets it.";

export function streakDays(activityIsoTimes: string[], nowIso: string): number {
  const days = new Set(activityIsoTimes.map(utcDay));
  const today = utcDay(nowIso);
  let day = days.has(today) ? today : prevDay(today);
  let streak = 0;
  while (days.has(day)) {
    streak++;
    day = prevDay(day);
  }
  return streak;
}
