// Phase 5 (2026-12-19): where the prep workbooks are linked from outside
// /prep. Pure data + lookups, no DOM; scripts/check-prep.mjs checks that
// every path here is a real page and every workbook slug exists.
import { getWorkbook, prepWorkbooks, workbookItemIds } from "./index";

/** Site page → the workbook its callout card links to. */
export const PREP_ENTRY_LINKS: Record<string, string> = {
  "/roadmaps/healthcare-coder": "home-health",
  "/academies/healthcare/home-health-coding": "home-health",
  "/roadmaps/data-analyst": "mis",
  "/roadmaps/mis-executive": "mis",
  "/academies/data/mis-overview": "mis",
  "/academies/data/mis-executive": "mis",
  "/academies/data/excel": "excel-vba",
};

export type PrepCard = { slug: string; title: string; tagline: string; items: number; color: string };

export function prepCard(slug: string): PrepCard | undefined {
  const w = getWorkbook(slug);
  return w && { slug: w.slug, title: w.title, tagline: w.tagline, items: workbookItemIds(w).length, color: w.color };
}

export function prepCardForPath(path: string): PrepCard | undefined {
  const slug = PREP_ENTRY_LINKS[path];
  return slug ? prepCard(slug) : undefined;
}

export function allPrepCards(): PrepCard[] {
  return prepWorkbooks.map((w) => prepCard(w.slug)!);
}

/** The Home Health practice chart whose emrCase is this Practice EMR case
 * (c01–c10 ↔ case-01–case-10, read from the chart data, not a second list). */
export function practiceChartForEmrCase(caseId: string): { href: string; title: string; related: boolean } | undefined {
  for (const section of getWorkbook("home-health")?.sections ?? []) {
    for (const item of section.items) {
      if (item.type === "chart" && item.emrCase.id === caseId) {
        return { href: `/prep/home-health/${section.slug}#${item.id}`, title: item.title, related: Boolean(item.emrCase.related) };
      }
    }
  }
  return undefined;
}
