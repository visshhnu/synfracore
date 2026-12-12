// Sync merge plan — UNION ONLY. Given the sections a browser has ticked and
// the rows already in lesson_progress, decide which rows to write. It never
// produces a delete and never turns a "completed" row back to anything else.
import type { SectionRef, SyncResult } from "./types";

export type ExistingRow = SectionRef & { status: string };

export type SectionPlan = {
  /** New rows, written as completed. */
  insert: SectionRef[];
  /** Rows that exist as in_progress (un-ticked elsewhere) and are ticked here. */
  upgrade: SectionRef[];
  /** Already completed in the DB, or repeated in the payload. */
  unchanged: number;
};

export const sectionKey = (s: SectionRef) => `${s.academy}/${s.technology}/${s.section}`;

export function planSectionSync(local: SectionRef[], existing: ExistingRow[], cap: number): SectionPlan & { overCap: number } {
  const byKey = new Map(existing.map((r) => [sectionKey(r), r.status]));
  const seen = new Set<string>();
  const plan: SectionPlan & { overCap: number } = { insert: [], upgrade: [], unchanged: 0, overCap: 0 };
  for (const s of local) {
    const k = sectionKey(s);
    if (seen.has(k)) { plan.unchanged++; continue; }
    seen.add(k);
    const status = byKey.get(k);
    if (status === "completed") { plan.unchanged++; continue; }
    if (plan.insert.length + plan.upgrade.length >= cap) { plan.overCap++; continue; }
    const ref = { academy: s.academy, technology: s.technology, section: s.section };
    if (status === undefined) plan.insert.push(ref);
    else plan.upgrade.push(ref);
  }
  return plan;
}

/** Results are deduplicated by clientRef inside the payload; the DB's
 * unique (user_id, client_ref) index ignores refs already stored. */
export function dedupeResults(results: SyncResult[], cap: number): { keep: SyncResult[]; duplicates: number; overCap: number } {
  const seen = new Set<string>();
  const keep: SyncResult[] = [];
  let duplicates = 0;
  let overCap = 0;
  for (const r of results) {
    if (seen.has(r.clientRef)) { duplicates++; continue; }
    seen.add(r.clientRef);
    if (keep.length >= cap) { overCap++; continue; }
    keep.push(r);
  }
  return { keep, duplicates, overCap };
}
