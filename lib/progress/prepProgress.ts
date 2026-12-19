// Prep workbook ticks (Phase 1, 2026-12-18). An item tick ("I can do
// this") is saved exactly like a career-track module tick
// (lib/progress/trackProgress.ts), under the pseudo-academy "prep":
//   localStorage  synfra_progress_prep_<workbook>_<itemId> = "1"
//   lesson_progress (academy_slug, technology_slug, section_slug)
//                 = ("prep", <workbook>, <itemId>)
// so G0's useSaveProgress, the retry queue and the one-time browser sync
// work unchanged. No new table, column or result kind. "prep" is not an
// academy in lib/data/academies.ts, so these rows never count towards an
// academy's % complete. Pure; tested in scripts/test-progress.mjs.
import { getWorkbook, findItem, prepWorkbooks, workbookItemIds } from "@/lib/data/prep";
import { percentComplete } from "./stats";

import { PREP_ACADEMY } from "./prepAcademy";
export { PREP_ACADEMY };

/** True only for an item that exists in a workbook's data. */
export function isPrepItemSection(academy: string, technology: string, section: string): boolean {
  return academy === PREP_ACADEMY && Boolean(findItem(technology, section));
}

/** Adds prep items to a route's section gate. */
export function withPrepItems(hasSection: (a: string, t: string, s: string) => boolean) {
  return (academy: string, technology: string, section: string) =>
    hasSection(academy, technology, section) || isPrepItemSection(academy, technology, section);
}

/** Counts only ids that are items of these (stale/unknown ids ignored), each once. */
export function prepProgress(itemIds: string[], completedIds: Iterable<string>): { done: number; total: number; pct: number } {
  const valid = new Set(itemIds);
  const done = new Set<string>();
  for (const id of completedIds) if (valid.has(id)) done.add(id);
  return { done: done.size, total: valid.size, pct: percentComplete(done.size, valid.size) };
}

/** /prep/<workbook>/<section>#<item>, or the workbook page for an unknown item. */
export function prepItemHref(workbook: string, itemId: string): string {
  const found = findItem(workbook, itemId);
  if (found) return `/prep/${workbook}/${found.section.slug}#${itemId}`;
  return getWorkbook(workbook) ? `/prep/${workbook}` : "/prep";
}

/** "Glossary: People" style label for the dashboard's Continue list. */
export function prepItemLabel(workbook: string, itemId: string): string | null {
  const found = findItem(workbook, itemId);
  return found ? `${found.section.title}: ${found.item.title}` : null;
}

/** Phase 5 dashboard card: ticked/total for every workbook, from the
 * completed "prep" rows the dashboard's one lesson_progress read already
 * returns (lib/progress/dashboard.ts). Unknown ids are ignored. */
export function prepProgressFromRows(rows: { academy_slug: string; technology_slug: string; section_slug: string }[]): { slug: string; title: string; done: number; total: number; pct: number }[] {
  return prepWorkbooks.map((w) => ({
    slug: w.slug,
    title: w.title,
    ...prepProgress(workbookItemIds(w), rows.filter((r) => r.academy_slug === PREP_ACADEMY && r.technology_slug === w.slug).map((r) => r.section_slug)),
  }));
}
