// Server component: the printable view of a workbook, or of one part of it
// (app/prep/[workbook]/print and .../print/[part]). Every item open, for
// printing or saving as PDF. The site-wide print block in app/globals.css
// (`body * { display: none }`) is lifted on these pages only, by
// <PrintException> below: printing the workbook is part of the approved
// design (Phase 0 c). Navbar/footer and anything marked .no-print stay
// hidden in print.
import Link from "next/link";
import type { PrepSection, PrepWorkbook } from "@/lib/data/prep/types";
import { itemLabel } from "@/lib/data/prep/present";
import { Banner, Crumbs, PrepHeading } from "./PrepChrome";
import PrepItemBody from "./PrepItemBody";
import { bannerText, itemReviewLine } from "@/lib/data/prep/review";
import PrintButton from "./PrintButton";
import PrintException from "@/components/print/PrintException";
import PremiumBadge from "@/components/question-bank/PremiumBadge";

// The print exception itself is shared (components/print/PrintException);
// these rules only set the printed colours and keep items whole.
const PRINT_EXTRA_CSS = `@media print {
  html body .prep-print, html body .prep-print * { color: #111 !important; background: #fff !important; }
  html body .prep-print .prep-item { break-inside: avoid; }
}`;

type Props = {
  w: PrepWorkbook;
  /** The sections to print (a part), or all of them. */
  sections: PrepSection[];
  /** Set on a part page: its title, and links to the other parts. */
  part?: { slug: string; title: string };
};

export default function PrepPrintView({ w, sections, part }: Props) {
  const pageIds = sections.flatMap((s) => s.items.map((i) => i.id));
  return (
    <div className="prep-print" style={{ maxWidth: "860px", margin: "0 auto", padding: "32px 20px 80px" }}>
      <PrintException scope=".prep-print" />
      <style>{PRINT_EXTRA_CSS}</style>
      <Crumbs
        trail={[
          { label: "Prep workbooks", href: "/prep" },
          { label: w.title, href: `/prep/${w.slug}` },
          ...(part ? [{ label: "Printable", href: `/prep/${w.slug}/print` }, { label: part.title }] : [{ label: "Printable" }]),
        ]}
      />
      <PrepHeading>{part ? `${w.title}: ${part.title}` : w.title}</PrepHeading>
      {/* Premium option B (owner, 2026-12-18): label only, no gating. */}
      <div style={{ marginBottom: "14px" }}><PremiumBadge size="md" /></div>
      <Banner text={bannerText(w, pageIds)} color={w.color} />
      <PrintButton color={w.color} />
      {part && w.printParts && (
        <p className="no-print" style={{ fontSize: "13px", color: "var(--text-3)", margin: "0 0 18px" }}>
          Other parts:{" "}
          {w.printParts.filter((p) => p.slug !== part.slug).map((p, i) => (
            <span key={p.slug}>{i > 0 && " · "}<Link href={`/prep/${w.slug}/print/${p.slug}`} prefetch={false} style={{ color: w.color }}>{p.title}</Link></span>
          ))}
        </p>
      )}
      {sections.map((s) => (
        <section key={s.slug} style={{ marginBottom: "28px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 800, color: "var(--text-1)", margin: "0 0 12px" }}>{s.title}</h2>
          {s.items.map((i) => (
            <div key={i.id} className="prep-item">
              <div className="prep-item-title">
                {itemLabel(i) && <span className="prep-dim" style={{ marginRight: "8px" }}>{itemLabel(i)}</span>}{i.title} <span className="prep-dim">({i.level})</span>
              </div>
              <PrepItemBody item={i} expanded review={itemReviewLine(w, i, pageIds)} />
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
