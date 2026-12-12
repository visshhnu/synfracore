// G0 server-side writes, used ONLY by app/api/progress/** route handlers.
// Every function takes the Clerk userId the route got from auth() — never a
// userId from the request body. All writes go through the service-role
// client (no INSERT policies on practice_results; see
// supabase/sql/2026-12-g0-progress.sql).
import type { SupabaseClient } from "@supabase/supabase-js";
import { ensureUserRowExists } from "@/lib/supabase/ensureUser";
import { recordActivity } from "@/lib/supabase/queries";
import { planSectionSync, dedupeResults, type ExistingRow } from "./merge";
import type { ActivityBody, ResultBody, SectionBody, SectionRef, SyncBody } from "./types";

const FK_VIOLATION = "23503";
const SECTION_CONFLICT = "user_id,academy_slug,technology_slug,section_slug";

/** Runs a write; on a users(id) foreign-key failure (first write ever for
 * this Clerk id) creates the users row and retries once. Cheaper than
 * calling ensureUserRowExists() before every write. */
async function withUserRow(userId: string, write: () => PromiseLike<{ error: { code?: string; message: string } | null }>): Promise<void> {
  let { error } = await write();
  if (error?.code === FK_VIOLATION) {
    await ensureUserRowExists(userId);
    ({ error } = await write());
  }
  if (error) throw new Error(`${error.code ?? ""} ${error.message}`.trim());
}

export async function writeSection(db: SupabaseClient, userId: string, body: SectionBody): Promise<void> {
  const now = new Date().toISOString();
  const row = {
    user_id: userId,
    academy_slug: body.academy,
    technology_slug: body.technology,
    section_slug: body.section,
    status: body.completed ? "completed" : "in_progress",
    completed_at: body.completed ? now : null,
    updated_at: now,
  };
  await withUserRow(userId, () => db.from("lesson_progress").upsert(row, { onConflict: SECTION_CONFLICT }));
  if (body.completed) {
    await recordActivity(db, userId, "lesson_completed", {
      academySlug: body.academy, technologySlug: body.technology, sectionSlug: body.section,
    });
  }
}

export async function writeResult(db: SupabaseClient, userId: string, body: ResultBody): Promise<void> {
  const row = {
    user_id: userId, kind: body.kind, item_id: body.itemId, score: body.score, total: body.total,
    detail: body.detail ?? null, client_ref: body.clientRef ?? null,
  };
  // With a clientRef a repeat is ignored (unique user_id+client_ref);
  // without one every finish is its own row.
  await withUserRow(userId, () =>
    body.clientRef
      ? db.from("practice_results").upsert(row, { onConflict: "user_id,client_ref", ignoreDuplicates: true })
      : db.from("practice_results").insert(row),
  );
  await recordActivity(db, userId, "practice_completed", {
    metadata: { kind: body.kind, itemId: body.itemId, score: body.score, total: body.total, ...(body.detail ? { detail: body.detail } : {}) },
  });
}

export async function writeActivity(db: SupabaseClient, userId: string, body: ActivityBody): Promise<void> {
  await withUserRow(userId, () =>
    db.from("recent_activity").insert({
      user_id: userId, activity_type: body.activityType,
      academy_slug: body.academy, technology_slug: body.technology, section_slug: body.section,
    }),
  );
}

export type SyncOutcome = {
  inserted: number; upgraded: number; unchanged: number; resultsSent: number;
  skipped: number; truncated: boolean; completed: SectionRef[];
};

/** Union-only merge of one browser's localStorage into the DB, then the
 * full list of completed sections so the browser can show every tick. */
export async function syncProgress(
  db: SupabaseClient, userId: string, body: SyncBody & { skipped: number; truncated: boolean }, cap: number,
): Promise<SyncOutcome> {
  const { data: existing, error: readErr } = await db
    .from("lesson_progress")
    .select("academy_slug, technology_slug, section_slug, status")
    .eq("user_id", userId)
    .limit(20000);
  if (readErr) throw new Error(`read lesson_progress: ${readErr.message}`);
  const existingRows: ExistingRow[] = (existing ?? []).map((r) => ({
    academy: r.academy_slug, technology: r.technology_slug, section: r.section_slug, status: r.status,
  }));

  const plan = planSectionSync(body.sections, existingRows, cap);
  const now = new Date().toISOString();
  const toWrite = [...plan.insert, ...plan.upgrade].map((s) => ({
    user_id: userId, academy_slug: s.academy, technology_slug: s.technology, section_slug: s.section,
    status: "completed", completed_at: now, updated_at: now,
  }));
  if (toWrite.length > 0) {
    // Only rows that are missing or in_progress are in toWrite, so this
    // upsert can only ADD a completion — never remove or downgrade one.
    await withUserRow(userId, () => db.from("lesson_progress").upsert(toWrite, { onConflict: SECTION_CONFLICT }));
  }

  const { keep } = dedupeResults(body.results, Math.max(0, cap - toWrite.length));
  if (keep.length > 0) {
    const rows = keep.map((r) => ({
      user_id: userId, kind: r.kind, item_id: r.itemId, score: r.score, total: r.total,
      detail: r.detail ?? null, client_ref: r.clientRef,
    }));
    await withUserRow(userId, () => db.from("practice_results").upsert(rows, { onConflict: "user_id,client_ref", ignoreDuplicates: true }));
  }
  if (toWrite.length > 0 || keep.length > 0) {
    await recordActivity(db, userId, "progress_synced", { metadata: { sections: toWrite.length, results: keep.length } });
  }

  const { data: done } = await db
    .from("lesson_progress")
    .select("academy_slug, technology_slug, section_slug")
    .eq("user_id", userId)
    .eq("status", "completed")
    .limit(20000);
  return {
    inserted: plan.insert.length, upgraded: plan.upgrade.length, unchanged: plan.unchanged,
    resultsSent: keep.length, skipped: body.skipped, truncated: body.truncated || plan.overCap > 0,
    completed: (done ?? []).map((r) => ({ academy: r.academy_slug, technology: r.technology_slug, section: r.section_slug })),
  };
}
