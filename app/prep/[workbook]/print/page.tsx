import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { allPrepWorkbooks, getWorkbook } from "@/lib/data/prep";
import { REVIEW_ROBOTS } from "@/lib/data/prep/visibility";
import { pageMetadata } from "@/lib/seo/metadata";
import { Banner, Crumbs, PrepHeading } from "@/components/prep/PrepChrome";
import { bannerText } from "@/lib/data/prep/review";
import PrepPrintView from "@/components/prep/PrepPrintView";

type Props = { params: Promise<{ workbook: string }> };

// Static, prerendered. A workbook with `printParts` (MIS, Phase 3) is too
// heavy to print as one page (page weight = Worker CPU), so this page lists
// its parts (/prep/<wb>/print/<part>); any other workbook prints whole here.
export const dynamicParams = false;
export function generateStaticParams() {
  return allPrepWorkbooks.map((w) => ({ workbook: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = getWorkbook((await params).workbook);
  return { ...pageMetadata({ title: `${w?.title ?? "Prep workbook"} — printable`, description: w?.summary ?? "", path: `/prep/${w?.slug ?? ""}/print` }), robots: w?.status ? REVIEW_ROBOTS : { index: false, follow: true } };
}

export default async function PrintPage({ params }: Props) {
  const w = getWorkbook((await params).workbook);
  if (!w) notFound();
  if (!w.printParts) return <PrepPrintView w={w} sections={w.sections} />;
  const titles = new Map(w.sections.map((s) => [s.slug, s.title]));
  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "32px 20px 80px" }}>
      <Crumbs trail={[{ label: "Prep workbooks", href: "/prep" }, { label: w.title, href: `/prep/${w.slug}` }, { label: "Printable" }]} />
      <PrepHeading>{w.title}: printable</PrepHeading>
      <Banner text={bannerText(w, w.sections.flatMap((s) => s.items.map((i) => i.id)))} color={w.color} />
      <p style={{ fontSize: "14px", color: "var(--text-3)", lineHeight: 1.7 }}>This workbook prints in {w.printParts.length} parts, every answer open. Open a part, then print it or save it as PDF.</p>
      <ul style={{ paddingLeft: "20px", lineHeight: 1.9 }}>
        {w.printParts.map((p) => (
          <li key={p.slug}>
            <Link href={`/prep/${w.slug}/print/${p.slug}`} prefetch={false} style={{ color: w.color, fontWeight: 600 }}>{p.title}</Link>
            <span style={{ fontSize: "12px", color: "var(--text-4)" }}> — {p.sections.map((s) => titles.get(s) ?? s).join(", ")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
