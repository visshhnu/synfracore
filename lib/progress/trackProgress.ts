// Track module ticks (SEC1, 2026-12-14). A career-track module
// (/roadmaps/<track>/<module>) is saved exactly like an academy section
// tick, under the pseudo-academy "roadmaps":
//   localStorage  synfra_progress_roadmaps_<track>_<module> = "1"
//   lesson_progress (academy_slug, technology_slug, section_slug)
//                 = ("roadmaps", <track>, <module>)
// so G0's ProgressTracker, useSaveProgress, the retry queue and the
// one-time browser sync all work unchanged. No new table, column or result
// kind is needed. "roadmaps" is not an academy in lib/data/academies.ts, so
// these rows never count towards an academy's % complete.
//
// Pure: no DOM, network or database. Works for any module count, so Level 3
// (or another track) needs no change here. Tested in scripts/test-progress.mjs.
import { tracks, getTrackModule } from "@/lib/data/tracks/cybersecurity";
import { percentComplete } from "./stats";

export const TRACK_ACADEMY = "roadmaps";

/** True only for a module that exists in a track's data. */
export function isTrackModuleSection(academy: string, technology: string, section: string): boolean {
  return academy === TRACK_ACADEMY && Boolean(getTrackModule(technology, section));
}

/** A content section OR a real track module — the route's section gate. */
export function withTrackModules(hasContent: (a: string, t: string, s: string) => boolean) {
  return (academy: string, technology: string, section: string) =>
    hasContent(academy, technology, section) || isTrackModuleSection(academy, technology, section);
}

export type TrackProgress = { done: number; total: number; pct: number; doneSlugs: string[] };

/** Counts only slugs that are modules of this track (stale or unknown
 * slugs, e.g. from a renamed module, are ignored), each at most once. */
export function trackProgress(track: { modules: { slug: string }[] }, completedSlugs: Iterable<string>): TrackProgress {
  const valid = new Set(track.modules.map((m) => m.slug));
  const done = new Set<string>();
  for (const s of completedSlugs) if (valid.has(s)) done.add(s);
  const total = track.modules.length;
  return { done: done.size, total, pct: percentComplete(done.size, total), doneSlugs: track.modules.map((m) => m.slug).filter((s) => done.has(s)) };
}

/** Rows (academy, technology, section) from lesson_progress -> progress for
 * every track the user has touched, in track order. */
export function trackProgressFromRows(rows: { academy_slug: string; technology_slug: string; section_slug: string }[]): (TrackProgress & { slug: string; title: string })[] {
  return tracks
    .map((t) => {
      const slugs = rows.filter((r) => r.academy_slug === TRACK_ACADEMY && r.technology_slug === t.slug).map((r) => r.section_slug);
      return { slug: t.slug, title: t.title, ...trackProgress(t, slugs) };
    })
    .filter((p) => p.done > 0);
}

/** "3 of 17 modules complete" */
export function trackProgressLabel(p: Pick<TrackProgress, "done" | "total">): string {
  return `${p.done} of ${p.total} module${p.total === 1 ? "" : "s"} complete`;
}
