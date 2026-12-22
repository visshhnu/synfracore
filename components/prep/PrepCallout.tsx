// Phase 5: link cards into the prep workbooks from /interview, roadmap,
// academy and Practice EMR pages. Server components, no client JS.
import Link from "next/link";
import type { PrepCard } from "@/lib/data/prep/entryPoints";

const CARD = { display: "block", padding: "16px 18px", borderRadius: "14px", background: "var(--bg-2)", textDecoration: "none" } as const;

/** One workbook card: label, title, one line, item count. */
export function PrepWorkbookCard({ card, label = "Interview prep workbook" }: { card: PrepCard; label?: string }) {
  return (
    <Link href={`/prep/${card.slug}`} prefetch={false} style={{ ...CARD, border: `1px solid ${card.color}40` }}>
      <span style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: card.color, marginBottom: "4px" }}>{label}</span>
      <span style={{ display: "block", fontSize: "15px", fontWeight: 700, color: "var(--text-1)", marginBottom: "4px" }}>{card.title}</span>
      <span style={{ display: "block", fontSize: "13px", color: "var(--text-3)", lineHeight: 1.6 }}>{card.tagline}</span>
      <span style={{ display: "block", fontSize: "12px", fontWeight: 600, color: card.color, marginTop: "6px" }}>{card.items} items · free, no login →</span>
    </Link>
  );
}

/** The card wrapped with spacing, for a page section. */
export function PrepCallout({ cards, marginBottom = "32px" }: { cards: PrepCard[]; marginBottom?: string }) {
  if (!cards.length) return null;
  return <div style={{ marginBottom, display: "grid", gap: "12px" }}>{cards.map((card) => <PrepWorkbookCard key={card.slug} card={card} />)}</div>;
}
