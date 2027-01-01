import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { allPrepWorkbooks, getWorkbook } from "@/lib/data/prep";
import { REVIEW_ROBOTS, visibleLinks } from "@/lib/data/prep/visibility";
import { sectionCountLabel } from "@/lib/data/prep/present";
import { pageMetadata } from "@/lib/seo/metadata";
import { Banner, Crumbs, PrepHeading } from "@/components/prep/PrepChrome";
import PrepWorkbookProgress from "@/components/prep/PrepWorkbookProgress";
import PremiumBadge from "@/components/question-bank/PremiumBadge";
import { getPracticeSet } from "@/lib/data/practice";
import { bannerText } from "@/lib/data/prep/review";
import SuggestCorrection from "@/components/prep/SuggestCorrection";

type Props = { params: Promise<{ workbook: string }> };

const size = (bytes: number) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

// Static, prerendered (see app/prep/page.tsx). Unknown slugs 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return allPrepWorkbooks.map((w) => ({ workbook: w.slug })); // review workbooks too (noindex)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = getWorkbook((await params).workbook);
  const meta = pageMetadata({ title: w?.title ?? "Prep workbook", description: w?.summary ?? "Interview prep workbook.", path: `/prep/${w?.slug ?? ""}` });
  return w?.status ? { ...meta, robots: REVIEW_ROBOTS } : meta;
}

export default async function WorkbookPage({ params }: Props) {
  const w = getWorkbook((await params).workbook);
  if (!w) notFound();
  const mock = w.mockTest ? getPracticeSet(w.mockTest.setSlug) : undefined;
  const sections = w.sections.map((s) => ({ slug: s.slug, title: s.title, itemIds: s.items.map((i) => i.id), countLabel: sectionCountLabel(s) }));

  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "32px 20px 80px" }}>
      <Crumbs trail={[{ label: "Prep workbooks", href: "/prep" }, { label: w.title }]} />
      <PrepHeading>{w.title}</PrepHeading>
      <p style={{ color: "var(--text-3)", fontSize: "15px", lineHeight: 1.7, marginBottom: "14px" }}>{w.summary}</p>
      <Banner text={bannerText(w, w.sections.flatMap((s) => s.items.map((i) => i.id)))} color={w.color} />
      <PrepWorkbookProgress workbook={w.slug} color={w.color} sections={sections} />
      {w.mockTest && mock && (
        <div style={{ marginTop: "16px", border: "1px solid var(--border)", borderRadius: "12px", background: "var(--bg-2)", padding: "14px 16px", display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <Link href={`/practice/${mock.slug}`} style={{ fontSize: "15px", fontWeight: 700, color: w.color }}>{w.mockTest.title} →</Link>
            <div style={{ fontSize: "12px", color: "var(--text-4)", marginTop: "4px" }}>{mock.questions.length} questions with explanations. Free, no login.</div>
          </div>
          {mock.premiumLabel && <PremiumBadge size="md" />}
        </div>
      )}
      {w.downloads && w.downloads.length > 0 && (
        <div style={{ marginTop: "16px", border: "1px solid var(--border)", borderRadius: "12px", background: "var(--bg-2)", padding: "14px 16px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-1)" }}>Practice files ({w.downloads.length} files, {size(w.downloads.reduce((t, d) => t + d.bytes, 0))})</div>
            <PremiumBadge size="md" />
          </div>
          <details style={{ marginTop: "6px" }}>
            <summary style={{ cursor: "pointer", fontSize: "13px", color: w.color, fontWeight: 600 }}>Show the files</summary>
            <ul style={{ margin: "8px 0 0", paddingLeft: "18px", fontSize: "13px", lineHeight: 1.8, color: "var(--text-3)" }}>
              {w.downloads.map((d) => (
                <li key={d.file}>
                  {/* Static files (public/downloads/prep/<wb>/), not pages: a plain link with download. */}
                  <a href={`/downloads/prep/${w.slug}/${d.file.split("/").map(encodeURIComponent).join("/")}`} download style={{ color: w.color }}>{d.file}</a> ({size(d.bytes)}): {d.use}
                </li>
              ))}
            </ul>
          </details>
          <div style={{ fontSize: "12px", color: "var(--text-4)", marginTop: "6px" }}>Fictional practice data. Free during launch, no login.</div>
        </div>
      )}
      <div style={{ marginTop: "26px", fontSize: "13px", color: "var(--text-3)", lineHeight: 1.9 }}>
        <Link href={`/prep/${w.slug}/print`} style={{ color: w.color, fontWeight: 600 }}>{w.printParts ? `Printable version in ${w.printParts.length} parts (all answers open)` : "Printable version (all answers open)"}</Link>
        <div style={{ marginTop: "8px" }}>
          Also on SynfraCore:{" "}
          {visibleLinks(w.links, Boolean(w.status)).map((l, i) => (
            <span key={l.href}>{i > 0 && " · "}<Link href={l.href} style={{ color: "var(--text-3)" }}>{l.label}</Link></span>
          ))}
        </div>
      </div>
      <SuggestCorrection path={`/prep/${w.slug}`} />
    </div>
  );
}
