// DASH2 (2026-12-19): everything /dashboard shows, computed from the data
// loadDashboard() already returns. Pure (no I/O), so the page, the fixture
// render (app/fixture/dashboard, local builds only) and the tests share one function.
import { academies } from "@/lib/data/academies";
import { prepWorkbooks } from "@/lib/data/prep";
import type { DashboardData } from "./dashboard";
import { continueItems } from "./present";
import { percentComplete, streakDays } from "./stats";
import { trackProgressFromRows } from "./trackProgress";
import { prepProgressFromRows } from "./prepProgress";
import { ACTIVITY_LOG_LIMIT, PRACTICE_RESULTS_LIMIT } from "./readLimits";
import { PREP_ACADEMY } from "./prepAcademy";
import {
  activityDays, activeDaysTrend, aiProgressPrompt, capLabel, capOldest, windowCapped, windowStart, nextBestStep, NON_LESSON_ACADEMIES, practiceAreas,
  practiceStats, prepSections, QUESTION_KINDS, recentTargets, scoreSeries, trend7,
} from "./insights";

export type DashboardViewInput = Pick<DashboardData, "progressSummary" | "recentActivity" | "practiceResults" | "activityTimes" | "activityLog" | "trackRows" | "prepRows" | "completedKeys" | "completionTimes"> & {
  nowIso: string;
  /** Registered sections per academy (lib/content getSectionTotalsByAcademy). */
  sectionTotals: Record<string, number>;
};

export function buildDashboardView(d: DashboardViewInput) {
  const lessonRows = d.progressSummary.filter((p) => !NON_LESSON_ACADEMIES.has(p.academySlug));
  const domains = academies
    .map((a) => {
      const s = lessonRows.find((p) => p.academySlug === a.slug);
      if (!s) return null;
      const total = d.sectionTotals[a.slug] ?? 0;
      return { slug: a.slug, title: a.title, icon: a.icon, color: a.color, completed: s.completed, total, pct: percentComplete(s.completed, total) };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  const lessonsCompleted = domains.reduce((n, x) => n + x.completed, 0);

  const streak = streakDays(d.activityTimes, d.nowIso);
  // Capped reads (DASH2 review): a figure is labelled only when its window
  // reaches back past the oldest row a capped read returned.
  const resultsCap = d.practiceResults.length >= PRACTICE_RESULTS_LIMIT ? PRACTICE_RESULTS_LIMIT : null;
  const activityOldest = capOldest(d.activityTimes, ACTIVITY_LOG_LIMIT);
  const caps = {
    /** Practice tile, practice trend, weakest-area reason, AI prompt. */
    practice: resultsCap !== null,
    /** The 30-day chart. */
    chart: windowCapped(activityOldest, windowStart(d.nowIso, 30)),
    /** The active-days 7-day trend (from the activity log). The lessons and
     * prep trends come from lesson_progress.completed_at: never capped. */
    activeDays: windowCapped(activityOldest, windowStart(d.nowIso, 14)),
    /** The streak, if it runs back to the oldest row read. */
    streak: activityOldest !== null && streak > 0 && Date.parse(windowStart(d.nowIso, streak + 1)) <= Date.parse(activityOldest),
  };
  const capText = { practice: capLabel(PRACTICE_RESULTS_LIMIT), activity: capLabel(ACTIVITY_LOG_LIMIT, "activities") };
  const practice = practiceStats(d.practiceResults);
  const prepList = prepProgressFromRows(d.prepRows);
  const tracks = trackProgressFromRows(d.trackRows);
  const trends = {
    // DASH2 fix 3: lessons and prep from lesson_progress.completed_at (read
    // without a limit, counts synced ticks), not lesson_completed activity rows.
    lessons: trend7(d.completionTimes.filter((r) => !NON_LESSON_ACADEMIES.has(r.academy_slug)), (r) => r.completed_at, d.nowIso),
    activeDays: activeDaysTrend(d.activityTimes, d.nowIso),
    practice: trend7(d.practiceResults.filter((r) => QUESTION_KINDS.has(r.kind)), (r) => r.created_at, d.nowIso, (r) => r.total),
    prep: trend7(d.completionTimes.filter((r) => r.academy_slug === PREP_ACADEMY), (r) => r.completed_at, d.nowIso),
  };
  const nextStep = nextBestStep({
    recent: recentTargets(d.recentActivity, 10),
    completedKeys: new Set(d.completedKeys),
    results: d.practiceResults,
    trackSlugs: tracks.map((t) => t.slug),
    prep: prepSections(d.prepRows, prepWorkbooks.map((w) => w.slug)),
    resultsCap,
  });
  const aiPrompt = aiProgressPrompt({
    lessonsCompleted,
    academies: domains.map((x) => x.title),
    streak,
    practice,
    resultsCap,
    weakest: practiceAreas(d.practiceResults)[0],
    prep: prepList,
    tracks,
  });
  const isNew = d.activityTimes.length === 0 && d.practiceResults.length === 0 && d.progressSummary.length === 0;

  return {
    caps, capText,
    lessonsCompleted, streak, practice, prepTicked: prepList.reduce((n, w) => n + w.done, 0), trends,
    activity: activityDays(d.activityTimes, d.nowIso, 30),
    scores: scoreSeries(d.practiceResults),
    domains, prepList, tracks, nextStep, aiPrompt, isNew,
    continueList: continueItems(d.recentActivity, 3),
    latestResults: d.practiceResults.slice(0, 5),
  };
}
