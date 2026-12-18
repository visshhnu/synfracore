import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getWorkbook, prepWorkbooks } from "@/lib/data/prep";
import { itemLabel } from "@/lib/data/prep/present";
import { pageMetadata } from "@/lib/seo/metadata";
import { Banner, Crumbs, PrepHeading } from "@/components/prep/PrepChrome";
import PrepItemBody from "@/components/prep/PrepItemBody";
import PrintButton from "@/components/prep/PrintButton";
import PremiumBadge from "@/components/question-bank/PremiumBadge";

type Props = { params: Promise<{ workbook: string }> };

// Static, prerendered. Every item open, for printing or saving as PDF.
// The site-wide print block in app/globals.css (`body * { display: none }`)
// is lifted on THIS page only, by the scoped <style> below: printing the
// workbook is part of the approved design (Phase 0 c). Navbar/footer and
// anything marked .prep-no-print stay hidden in print.
export const dynamicParams = false;
export function generateStaticParams() {
  return prepWorkbooks.map((w) => ({ workbook: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = getWorkbook((await params).workbook);
  return { ...pageMetadata({ title: `${w?.title ?? "Prep workbook"} — printable`, description: w?.summary ?? "", path: `/prep/${w?.slug ?? ""}/print` }), robots: { index: false, follow: true } };
}

// Only the workbook (and the elements that contain it) come back; the
// navbar, footer and everything else stay hidden by the site-wide rule.
const PRINT_CSS = `@media print {
  html body *:has(.prep-print), html body .prep-print, html body .prep-print * { display: revert !important; }
  html body .prep-print .prep-no-print { display: none !important; }
  html body::after { content: none !important; display: none !important; }
  html body .prep-print, html body .prep-print * { color: #111 !important; background: #fff !important; }
  html body .prep-print .prep-item { break-inside: avoid; }
}`;

export default async function PrintPage({ params }: Props) {
  const w = getWorkbook((await params).workbook);
  if (!w) notFound();
  return (
    <div className="prep-print" style={{ maxWidth: "860px", margin: "0 auto", padding: "32px 20px 80px" }}>
      <style>{PRINT_CSS}</style>
      <Crumbs trail={[{ label: "Prep workbooks", href: "/prep" }, { label: w.title, href: `/prep/${w.slug}` }, { label: "Printable" }]} />
      <PrepHeading>{w.title}</PrepHeading>
      {/* Premium option B (owner, 2026-12-18): label only, no gating. */}
      <div style={{ marginBottom: "14px" }}><PremiumBadge size="md" /></div>
      <Banner text={w.banner} color={w.color} />
      <PrintButton color={w.color} />
      {w.sections.map((s) => (
        <section key={s.slug} style={{ marginBottom: "28px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 800, color: "var(--text-1)", margin: "0 0 12px" }}>{s.title}</h2>
          {s.items.map((i) => (
            <div key={i.id} className="prep-item" style={{ borderTop: "1px solid var(--border)", padding: "12px 0" }}>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-1)", marginBottom: "6px" }}>
                <span style={{ fontSize: "11px", color: "var(--text-4)", marginRight: "8px" }}>{itemLabel(i)}</span>{i.title} <span style={{ fontSize: "11px", color: "var(--text-4)" }}>({i.level})</span>
              </div>
              <PrepItemBody item={i} />
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
