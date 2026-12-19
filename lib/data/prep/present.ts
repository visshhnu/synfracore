// Display helpers shared by the /prep pages and check:prep. Pure.
import type { Block, PrepItem, PrepSection } from "./types";

/** Short label in front of an item title: "DB01", "C03", or "6 terms".
 * Named reading notes (e.g. "wf-chart-flow") get no label. */
export function itemLabel(item: PrepItem): string {
  if (item.type === "glossary") return `${item.terms.length} terms`;
  return /^[a-z]{1,3}\d{2}$/.test(item.id) ? item.id.toUpperCase() : "";
}

/** Plain text of note blocks: markdown paragraphs, and each table row as one line. */
export function blocksText(blocks: Block[]): string {
  return blocks.map((b) => ("md" in b ? b.md : [b.table.columns.join(" | "), ...b.table.rows.map((r) => r.join(" | "))].join("\n"))).join("\n");
}

/** The item's own text (no title or tags). */
export function itemBodyText(item: PrepItem): string {
  switch (item.type) {
    case "qa": return item.answer;
    case "glossary": return item.terms.map((t) => `${t.term} ${t.meaning}`).join(" ");
    case "note": return blocksText(item.body);
    case "chart": return [...item.chart, item.task, ...item.codes.map((c) => `${c.position} ${c.code ?? ""} ${c.why}`), ...item.findings, item.scoring].join("\n");
  }
}

/** Lowercase text the section search matches against. */
export function itemSearchText(item: PrepItem): string {
  return `${item.title} ${itemBodyText(item)} ${item.tags.join(" ")}`.replace(/[*_`#>|]/g, "").replace(/\s+/g, " ").toLowerCase();
}

/** "9 questions" / "6 groups, 55 terms" / "10 practice charts" / "5 topics". */
export function sectionCountLabel(section: PrepSection): string {
  if (section.countLabel) return section.countLabel;
  const n = section.items.length;
  const terms = section.items.reduce((t, i) => t + (i.type === "glossary" ? i.terms.length : 0), 0);
  if (terms > 0) return `${n} groups, ${terms} terms`;
  if (section.items.every((i) => i.type === "chart")) return `${n} practice chart${n === 1 ? "" : "s"}`;
  if (section.items.every((i) => i.type === "note")) return `${n} topic${n === 1 ? "" : "s"}`;
  return `${n} question${n === 1 ? "" : "s"}`;
}
