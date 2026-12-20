// Phase 8 (2026-12-20): this browser's best score per /practice set, so a
// static page (a learning path) can show a mock test as done without a
// network call. Kept OUTSIDE the "synfra_progress_" prefix: the G0 sync
// never reads it (a signed-in finish already goes to the account via
// POST /api/progress). Every storage access is wrapped.
export const PRACTICE_BEST_PREFIX = "synfra_practice_best_";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type PracticeBest = { score: number; total: number };

export function readPracticeBest(slug: string): PracticeBest | null {
  try {
    const raw = window.localStorage.getItem(PRACTICE_BEST_PREFIX + slug);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<PracticeBest>;
    const score = Number(v.score), total = Number(v.total);
    if (!Number.isInteger(score) || !Number.isInteger(total) || total <= 0 || score < 0 || score > total) return null;
    return { score, total };
  } catch {
    return null;
  }
}

/** Keeps the higher score. A set that changed size keeps the newest finish. */
export function writePracticeBest(slug: string, score: number, total: number): void {
  if (!SLUG.test(slug) || !Number.isInteger(score) || !Number.isInteger(total) || total <= 0 || score < 0 || score > total) return;
  const prev = readPracticeBest(slug);
  if (prev && prev.total === total && prev.score >= score) return;
  try {
    window.localStorage.setItem(PRACTICE_BEST_PREFIX + slug, JSON.stringify({ score, total }));
  } catch {
    // Storage blocked: the path just shows the mock as not taken.
  }
}
