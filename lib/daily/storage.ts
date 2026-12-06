// Phase-D3 Part 3: localStorage is wrapped in try/catch everywhere it's
// touched — private-browsing mode or any environment where storage access
// throws must still let the user play the Daily 5, just without a saved
// streak (DailyClient.tsx shows a one-line note when this happens).
import { addDaysToDateString, EMPTY_STREAK_STATE, type StreakState } from "./engine";
import { DEFAULT_TRACK, isTrackId, type TrackId } from "./tracks";

const KEY = "synfracore-daily:v1";

export type DailyStorageState = {
  track: TrackId;
  streak: StreakState;
  /** `${track}:${date}` -> score, so "today's 5 already done" gating is
   * per track+day, independent of the global streak (which counts the
   * first completion of the day in ANY track). Pruned alongside streak.last30. */
  completions: Record<string, number>;
};

export const EMPTY_DAILY_STATE: DailyStorageState = {
  track: DEFAULT_TRACK,
  streak: EMPTY_STREAK_STATE,
  completions: {},
};

export type StorageAvailability = "ok" | "unavailable";

export function loadDailyState(): { state: DailyStorageState; availability: StorageAvailability } {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { state: EMPTY_DAILY_STATE, availability: "ok" };
    const parsed = JSON.parse(raw);
    const track = typeof parsed.track === "string" && isTrackId(parsed.track) ? parsed.track : DEFAULT_TRACK;
    return {
      state: {
        track,
        streak: { ...EMPTY_STREAK_STATE, ...parsed.streak },
        completions: parsed.completions ?? {},
      },
      availability: "ok",
    };
  } catch {
    return { state: EMPTY_DAILY_STATE, availability: "unavailable" };
  }
}

export function saveDailyState(state: DailyStorageState): StorageAvailability {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
    return "ok";
  } catch {
    return "unavailable";
  }
}

export function completionKey(track: TrackId, dateIST: string): string {
  return `${track}:${dateIST}`;
}

/** Keeps `completions` bounded the same way engine.ts's pruneLast30 keeps
 * the streak's last30 bounded — a `track:date` key is dropped once its
 * date is more than 30 days before `todayIST`. */
export function pruneCompletions(completions: Record<string, number>, todayIST: string): Record<string, number> {
  const cutoff = addDaysToDateString(todayIST, -29);
  const out: Record<string, number> = {};
  for (const [key, score] of Object.entries(completions)) {
    const date = key.slice(key.lastIndexOf(":") + 1);
    if (date >= cutoff && date <= todayIST) out[key] = score;
  }
  return out;
}
