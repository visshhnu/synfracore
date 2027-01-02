// NAV1 (2027-01-02): workbook wayfinding. Pure: the section page, the
// workbook home and scripts/check-prep-nav.mjs share it, so the guard checks
// exactly what the pages render.
import type { PrepSection, PrepWorkbook } from "./types";

/** A banner longer than this collapses into "About the practice setup" on section pages. */
export const LONG_BANNER = 300;

/** Section pages ("<workbook>/<section>") that show no NAV1 elements (no top
 * strip, no "All sections" menu; the bottom Prev/Next stays): with them the
 * page goes over its page-weight limit, and the owner rule is never to raise
 * the limit for NAV1 (decision 2027-01-02, option e). check:prep-nav checks
 * the built HTML against this list both ways. */
export const NO_NAV1: ReadonlySet<string> = new Set(["hcc-em/v28-py2027"]);

export const hasNav1 = (workbook: string, section: string) => !NO_NAV1.has(`${workbook}/${section}`);

export type SectionPosition = { n: number; m: number; prev?: PrepSection; next?: PrepSection };

/** Where a section sits in its workbook: 1-based n of m, and its neighbours. */
export function sectionPosition(w: PrepWorkbook, slug: string): SectionPosition {
  const i = w.sections.findIndex((s) => s.slug === slug);
  return { n: i + 1, m: w.sections.length, prev: w.sections[i - 1], next: i < 0 ? undefined : w.sections[i + 1] };
}

/** "Section 4 of 21": the guard looks for exactly this text. */
export const positionLabel = (n: number, m: number) => `Section ${n} of ${m}`;

export type MockLink = { href: string; title: string };

/** The finish step on the last section: the workbook's /practice mock, then a
 * section whose title starts "Mock B" (a full-loop mock on its own page). */
export function finishMocks(w: PrepWorkbook): MockLink[] {
  const out: MockLink[] = [];
  if (w.mockTest) out.push({ href: `/practice/${w.mockTest.setSlug}`, title: w.mockTest.title });
  const b = w.sections.find((s) => /^Mock B\b/.test(s.title));
  if (b) out.push({ href: `/prep/${w.slug}/${b.slug}`, title: b.title });
  return out;
}

/** The workbook home's resume target from ticked item ids: the last section
 * with a tick if it still has unticked items, else the next unfinished one
 * after it (wrapping); "start" with section 1 when nothing is ticked; null
 * when everything is ticked. */
export function resumeTarget(sections: { slug: string; itemIds: string[] }[], done: Set<string>): { kind: "start" | "continue"; index: number } | null {
  const unfinished = (i: number) => sections[i].itemIds.some((id) => !done.has(id));
  let last = -1;
  sections.forEach((s, i) => { if (s.itemIds.some((id) => done.has(id))) last = i; });
  if (last < 0) return sections.length ? { kind: "start", index: 0 } : null;
  for (let k = 0; k < sections.length; k++) {
    const i = (last + k) % sections.length;
    if (unfinished(i)) return { kind: "continue", index: i };
  }
  return null;
}
