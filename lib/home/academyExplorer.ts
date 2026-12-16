import type { Academy } from "@/lib/data/academies";

// PERF2 (2026-12-16): only the fields this component renders cross the
// server→client boundary. Passing whole Academy objects (every domain →
// every technology with description, level and tags) put ~34 KB of unused
// JSON into the homepage's RSC payload, which every cache hit on the
// Worker parses (docs/perf/slow-pages-2026-12.md).
export type AcademyExplorerItem = Pick<Academy, "slug" | "title" | "subtitle" | "icon" | "color" | "description"> & {
  domainCount: number;
};

export function toAcademyExplorerItem(a: Academy): AcademyExplorerItem {
  return { slug: a.slug, title: a.title, subtitle: a.subtitle, icon: a.icon, color: a.color, description: a.description, domainCount: a.domains.length };
}
