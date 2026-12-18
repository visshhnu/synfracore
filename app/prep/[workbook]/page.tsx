import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getWorkbook, prepWorkbooks } from "@/lib/data/prep";
import { sectionCountLabel } from "@/lib/data/prep/present";
import { pageMetadata } from "@/lib/seo/metadata";
import { Banner, Crumbs, PrepHeading } from "@/components/prep/PrepChrome";
import PrepWorkbookProgress from "@/components/prep/PrepWorkbookProgress";

type Props = { params: Promise<{ workbook: string }> };

// Static, prerendered (see app/prep/page.tsx). Unknown slugs 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return prepWorkbooks.map((w) => ({ workbook: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = getWorkbook((await params).workbook);
  return pageMetadata({ title: w?.title ?? "Prep workbook", description: w?.summary ?? "Interview prep workbook.", path: `/prep/${w?.slug ?? ""}` });
}

export default async function WorkbookPage({ params }: Props) {
  const w = getWorkbook((await params).workbook);
  if (!w) notFound();
  const sections = w.sections.map((s) => ({ slug: s.slug, title: s.title, itemIds: s.items.map((i) => i.id), countLabel: sectionCountLabel(s) }));

  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "32px 20px 80px" }}>
      <Crumbs trail={[{ label: "Prep workbooks", href: "/prep" }, { label: w.title }]} />
      <PrepHeading>{w.title}</PrepHeading>
      <p style={{ color: "var(--text-3)", fontSize: "15px", lineHeight: 1.7, marginBottom: "14px" }}>{w.summary}</p>
      <Banner text={w.banner} color={w.color} />
      <PrepWorkbookProgress workbook={w.slug} color={w.color} sections={sections} />
      <div style={{ marginTop: "26px", fontSize: "13px", color: "var(--text-3)", lineHeight: 1.9 }}>
        <Link href={`/prep/${w.slug}/print`} style={{ color: w.color, fontWeight: 600 }}>Printable version (all answers open)</Link>
        <div style={{ marginTop: "8px" }}>
          Also on SynfraCore:{" "}
          {w.links.map((l, i) => (
            <span key={l.href}>{i > 0 && " · "}<Link href={l.href} style={{ color: "var(--text-3)" }}>{l.label}</Link></span>
          ))}
        </div>
      </div>
    </div>
  );
}
