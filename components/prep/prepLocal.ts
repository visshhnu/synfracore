// Phase 7 (2026-12-19): browser-only helpers for the /prep hub. No network,
// no new table: ticks are the existing G0 localStorage keys (a signed-in
// learner's account ticks are written back into them by ProgressSync), and
// "where you left off" is one small record this browser keeps.
import { SECTION_PREFIX } from "@/lib/progress/local";
import { PREP_ACADEMY } from "@/lib/progress/prepAcademy";

/** Deliberately NOT under SECTION_PREFIX, so the progress sync never reads it. */
export const PREP_LAST_KEY = "synfra_prep_last";

export type LastVisit = { workbook: string; section: string; sectionTitle: string; at: string };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function writeLastVisit(v: Omit<LastVisit, "at">): void {
  try {
    window.localStorage.setItem(PREP_LAST_KEY, JSON.stringify({ ...v, at: new Date().toISOString() }));
  } catch {
    // Storage blocked: nothing to resume, nothing breaks.
  }
}

export function readLastVisit(): LastVisit | null {
  try {
    const raw = window.localStorage.getItem(PREP_LAST_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<LastVisit>;
    if (typeof v.workbook !== "string" || !SLUG.test(v.workbook) || typeof v.section !== "string" || !SLUG.test(v.section)) return null;
    return { workbook: v.workbook, section: v.section, sectionTitle: typeof v.sectionTitle === "string" ? v.sectionTitle.slice(0, 120) : "", at: typeof v.at === "string" ? v.at : "" };
  } catch {
    return null;
  }
}

/** Ticked items per workbook slug, from the G0 keys
 * ("synfra_progress_prep_<workbook>_<item>" = "1"). Slugs never contain
 * "_", so the prefix is unambiguous. */
export function tickCounts(): Record<string, number> {
  const out: Record<string, number> = {};
  const prefix = `${SECTION_PREFIX}${PREP_ACADEMY}_`;
  try {
    const ls = window.localStorage;
    for (let i = 0; i < ls.length; i++) {
      const key = ls.key(i);
      if (!key || !key.startsWith(prefix) || ls.getItem(key) !== "1") continue;
      const wb = key.slice(prefix.length).split("_")[0];
      if (wb) out[wb] = (out[wb] ?? 0) + 1;
    }
  } catch {
    // Storage blocked: show nothing ticked.
  }
  return out;
}

export const pctOf = (n: number, total: number) => (total > 0 ? Math.min(100, Math.floor((n / total) * 100)) : 0);
