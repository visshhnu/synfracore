// Display helpers shared by the /prep pages and check:prep. Pure.
import type { PrepItem, PrepSection } from "./types";

/** Short label in front of an item title: "DB01", or "6 terms". */
export function itemLabel(item: PrepItem): string {
  return item.type === "glossary" ? `${item.terms.length} terms` : item.id.toUpperCase();
}

/** Lowercase text the section search matches against. */
export function itemSearchText(item: PrepItem): string {
  const body = item.type === "qa" ? item.answer : item.terms.map((t) => `${t.term} ${t.meaning}`).join(" ");
  return `${item.title} ${body} ${item.tags.join(" ")}`.replace(/[*_`#>]/g, "").toLowerCase();
}

/** "9 questions" / "6 groups, 55 terms". */
export function sectionCountLabel(section: PrepSection): string {
  const terms = section.items.reduce((n, i) => n + (i.type === "glossary" ? i.terms.length : 0), 0);
  if (terms > 0) return `${section.items.length} groups, ${terms} terms`;
  return `${section.items.length} question${section.items.length === 1 ? "" : "s"}`;
}
