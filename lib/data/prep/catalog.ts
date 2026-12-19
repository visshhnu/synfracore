// Phase 7 (2026-12-19): what the /prep hub shows per workbook — estimated
// hours, time bucket, last-updated date — computed from the data, never
// typed by hand. Pure (no DOM); server-side only (the date map is large).
import type { PrepItem, PrepWorkbook } from "./types";
import { getSourceDate } from "@/lib/content/source-dates";

/** Minutes to study one item, by type (documented in
 * docs/PREP-WORKBOOK-METHOD.md §10). A first estimate: change it here only,
 * with a reason, and re-run the hub tests. */
export const MINUTES_PER_ITEM: Record<PrepItem["type"], number> = {
  qa: 4, // read the question, try it, check the answer
  glossary: 6, // one group of terms
  note: 6, // a reading page: a table, a rule, an item card
  chart: 20, // a practice chart: code it, then check the key
  task: 15, // a practice task: try it in the tool, then check the output
};
/** Minutes per mock-test question (answer + read the explanation). */
export const MINUTES_PER_MOCK_QUESTION = 1.5;

/** Estimated hours, rounded to the nearest half hour. */
export function estimateHours(w: PrepWorkbook, mockQuestions = 0): number {
  const minutes = w.sections.reduce((t, s) => t + s.items.reduce((m, i) => m + MINUTES_PER_ITEM[i.type], 0), 0)
    + mockQuestions * MINUTES_PER_MOCK_QUESTION;
  return Math.round((minutes / 60) * 2) / 2;
}

/** Hub "time to finish" buckets. */
export const TIME_BUCKETS = [
  { id: "under-10", label: "Under 10 hours", max: 10 },
  { id: "10-20", label: "10–20 hours", max: 20 },
  { id: "over-20", label: "Over 20 hours", max: Infinity },
] as const;
export type TimeBucket = (typeof TIME_BUCKETS)[number]["id"];

export function timeBucket(hours: number): TimeBucket {
  return TIME_BUCKETS.find((b) => hours < b.max)!.id;
}

/** Last updated: the newest git date of the workbook's data files
 * (lib/content/source-dates.ts, regenerated from git on every production
 * build), else the newest date the content was checked. */
export function lastUpdated(w: PrepWorkbook): string | null {
  const files = [`lib/data/prep/${w.slug}/index.ts`, ...w.sections.map((s) => `lib/data/prep/${w.slug}/${s.slug}.ts`)];
  const dates = files.map((f) => getSourceDate(f)).filter((d): d is string => Boolean(d));
  if (dates.length) return dates.sort().at(-1)!;
  const checked = w.sections.flatMap((s) => s.items.map((i) => i.verification.checkedOn)).filter(Boolean).sort();
  return checked.at(-1) ?? null;
}
