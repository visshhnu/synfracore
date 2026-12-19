// G0 dashboard reads. Called from app/dashboard/page.tsx (already dynamic)
// with the signed-in user's own RLS-scoped client — never the service role.
// Defensive like lib/supabase/queries.ts: a missing table (SQL not run yet)
// returns an empty value, never throws.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ResultLike } from "./present";
import { summarizeProgressRows, getDomainPreferences, getRecentActivity, getBookmarks, getQuizSummary } from "@/lib/supabase/queries";
import type { AcademyProgressSummary, ActivityRow, BookmarkRow, QuizSummary, Profile } from "@/lib/supabase/queries";
import { PREP_ACADEMY } from "./prepAcademy";
import { ACTIVITY_LOG_LIMIT, PRACTICE_RESULTS_LIMIT } from "./readLimits";
import type { ActivityLogRow } from "./insights";

export type PracticeResultRow = ResultLike & { id: string; created_at: string };

export async function getPracticeResults(supabase: SupabaseClient, userId: string, limit = 5): Promise<PracticeResultRow[]> {
  try {
    const { data, error } = await supabase
      .from("practice_results")
      .select("id, kind, item_id, score, total, detail, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as PracticeResultRow[];
  } catch (err) {
    console.error("getPracticeResults failed:", err);
    return [];
  }
}

/** Completed career-track module ticks (pseudo-academy "roadmaps", see
 * lib/progress/trackProgress.ts). */
export async function getTrackModuleRows(supabase: SupabaseClient, userId: string): Promise<{ academy_slug: string; technology_slug: string; section_slug: string }[]> {
  try {
    const { data, error } = await supabase
      .from("lesson_progress")
      .select("academy_slug, technology_slug, section_slug")
      .eq("user_id", userId)
      .eq("academy_slug", "roadmaps")
      .eq("status", "completed");
    if (error) throw error;
    return (data ?? []) as { academy_slug: string; technology_slug: string; section_slug: string }[];
  } catch (err) {
    console.error("getTrackModuleRows failed:", err);
    return [];
  }
}

/** DASH2: the activity log the dashboard reads (the same one query as
 * getActivityTimes, plus two columns): streak, 30-day chart, active-days
 * trend. The lessons/prep trends use lesson_progress.completed_at (fix 3). */
export async function getActivityLog(supabase: SupabaseClient, userId: string, limit = ACTIVITY_LOG_LIMIT): Promise<ActivityLogRow[]> {
  try {
    const { data, error } = await supabase
      .from("recent_activity")
      .select("created_at, activity_type, academy_slug")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as ActivityLogRow[];
  } catch (err) {
    console.error("getActivityLog failed:", err);
    return [];
  }
}

/** DASH2: practice_results rows read for the stats, score chart and next
 * step (the list still shows the newest 5). Same query, larger limit.
 * The limits live in ./readLimits so the view can label capped figures. */
export { PRACTICE_RESULTS_LIMIT, ACTIVITY_LOG_LIMIT };

/** created_at of the newest activity rows — enough to count any streak
 * the dashboard can show (one row per day minimum). */
export async function getActivityTimes(supabase: SupabaseClient, userId: string, limit = 1000): Promise<string[]> {
  try {
    const { data, error } = await supabase
      .from("recent_activity")
      .select("created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []).map((r) => r.created_at as string);
  } catch (err) {
    console.error("getActivityTimes failed:", err);
    return [];
  }
}

// ---------------------------------------------------------------------------
// PERF4 (2026-12-17): the dashboard's whole server-side read path, in one
// place so its ordering can be tested (scripts/test-dashboard-speed.mjs).
//
// Before: Clerk currentUser() -> users upsert -> 8 queries, strictly one
// after another, and 8 parallel fetches exceed a Worker's 6 connections
// waiting for headers (https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections),
// so the 8 ran as two waves: Clerk + 3 Supabase round trips in a row.
// Now: the reads start at once, keyed by the session's user id (local JWT
// check, no network); Clerk -> upsert runs beside them; the two
// lesson_progress reads are one. Same rows, same screen.

export type TrackModuleRow = { academy_slug: string; technology_slug: string; section_slug: string };
/** DASH2 fix 3: when each completed lesson_progress row was completed. */
export type CompletionTime = { academy_slug: string; completed_at: string };

export type DashboardData = {
  domainPrefs: string[];
  progressSummary: AcademyProgressSummary[];
  recentActivity: ActivityRow[];
  bookmarks: BookmarkRow[];
  quizSummary: QuizSummary;
  practiceResults: PracticeResultRow[];
  activityTimes: string[];
  trackRows: TrackModuleRow[];
  /** Phase 5: completed prep-workbook ticks, from the same read. */
  prepRows: TrackModuleRow[];
  /** DASH2: "academy|technology|section" of every completed row, same read. */
  completedKeys: string[];
  /** DASH2 fix 3: completed_at of every completed row, same read (no limit;
   * includes ticks synced from the browser, which write no activity row). */
  completionTimes: CompletionTime[];
  /** DASH2: the activity rows activityTimes comes from (type + academy). */
  activityLog: ActivityLogRow[];
};

export const EMPTY_DASHBOARD_DATA: DashboardData = {
  domainPrefs: [], progressSummary: [], recentActivity: [], bookmarks: [],
  quizSummary: { totalAttempts: 0, averageScorePct: 0, weakTopics: [] },
  practiceResults: [], activityTimes: [], trackRows: [], prepRows: [], completedKeys: [], completionTimes: [], activityLog: [],
};

/** One lesson_progress read feeding both getProgressSummary's grouping and
 * getTrackModuleRows' filter (roadmaps + completed), with the same output. */
export async function getLessonProgressParts(supabase: SupabaseClient, userId: string): Promise<{ progressSummary: AcademyProgressSummary[]; trackRows: TrackModuleRow[]; prepRows: TrackModuleRow[]; completedKeys: string[]; completionTimes: CompletionTime[] }> {
  try {
    const { data, error } = await supabase
      .from("lesson_progress")
      .select("academy_slug, technology_slug, section_slug, status, completed_at")
      .eq("user_id", userId);
    if (error) throw error;
    const rows = (data ?? []) as (TrackModuleRow & { status: string; completed_at: string | null })[];
    const completed = (academy: string) => rows
      .filter((r) => r.academy_slug === academy && r.status === "completed")
      .map((r) => ({ academy_slug: r.academy_slug, technology_slug: r.technology_slug, section_slug: r.section_slug }));
    return {
      progressSummary: summarizeProgressRows(rows),
      trackRows: completed("roadmaps"),
      // Phase 5: the dashboard's "Prep workbooks" card. No new query.
      prepRows: completed(PREP_ACADEMY),
      completedKeys: rows.filter((r) => r.status === "completed").map((r) => `${r.academy_slug}|${r.technology_slug}|${r.section_slug}`),
      // DASH2 fix 3: the lessons and prep 7-day trends. Same read, one more column.
      completionTimes: rows
        .filter((r) => r.status === "completed" && r.completed_at)
        .map((r) => ({ academy_slug: r.academy_slug, completed_at: r.completed_at as string })),
    };
  } catch (err) {
    console.error("getLessonProgressParts failed:", err);
    return { progressSummary: [], trackRows: [], prepRows: [], completedKeys: [], completionTimes: [] };
  }
}

/** The dashboard's 7 reads, all in parallel (was 8). */
export async function getDashboardData(supabase: SupabaseClient, userId: string): Promise<DashboardData> {
  const [domainPrefs, lessonParts, recentActivity, bookmarks, quizSummary, practiceResults, activityLog] = await Promise.all([
    getDomainPreferences(supabase, userId),
    getLessonProgressParts(supabase, userId),
    // 20, not 6: "Continue" needs 3 DISTINCT places; the feed shows 6.
    getRecentActivity(supabase, userId, 20),
    getBookmarks(supabase, userId, 5),
    getQuizSummary(supabase, userId),
    getPracticeResults(supabase, userId, PRACTICE_RESULTS_LIMIT),
    getActivityLog(supabase, userId),
  ]);
  return { domainPrefs, ...lessonParts, recentActivity, bookmarks, quizSummary, practiceResults, activityTimes: activityLog.map((r) => r.created_at), activityLog };
}

export type DashboardDeps<U extends { id: string }> = {
  /** Clerk currentUser(); must resolve null on failure, never reject. */
  getClerkUser: () => Promise<U | null>;
  /** Session user id from the already-verified JWT (no network); null if unknown. */
  getSessionUserId: () => Promise<string | null>;
  /** ensureUserRecord(); never rejects. relinked = rows were re-pointed to this id. */
  ensureUser: (user: U | null) => Promise<{ profile: Profile | null; errorMessage: string | null; relinked?: boolean }>;
  /** getDashboardData() for this id; must resolve EMPTY_DASHBOARD_DATA on failure. */
  fetchData: (userId: string) => Promise<DashboardData>;
};

export async function loadDashboard<U extends { id: string }>(deps: DashboardDeps<U>) {
  const clerkP = deps.getClerkUser();
  let sessionUserId: string | null = null;
  try {
    sessionUserId = await deps.getSessionUserId();
  } catch {
    sessionUserId = null;
  }
  const earlyP = sessionUserId ? deps.fetchData(sessionUserId) : Promise.resolve(EMPTY_DASHBOARD_DATA);
  const ensuredP = clerkP.then((u) => deps.ensureUser(u));
  const [clerkUser, ensured, early] = await Promise.all([clerkP, ensuredP, earlyP]);

  // Same rule as before: no Clerk user -> empty state. Re-read (the old,
  // sequential order) only if the early read can't be trusted: a different
  // id, or a relink that re-pointed rows to this id after it started.
  const userId = clerkUser?.id ?? "";
  let data = EMPTY_DASHBOARD_DATA;
  if (userId) data = userId === sessionUserId && !ensured.relinked ? early : await deps.fetchData(userId);
  return { clerkUser, profile: ensured.profile, syncError: ensured.errorMessage, data };
}
