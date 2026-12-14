// G0 dashboard reads. Called from app/dashboard/page.tsx (already dynamic)
// with the signed-in user's own RLS-scoped client — never the service role.
// Defensive like lib/supabase/queries.ts: a missing table (SQL not run yet)
// returns an empty value, never throws.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ResultLike } from "./present";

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
