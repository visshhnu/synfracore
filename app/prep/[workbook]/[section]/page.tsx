import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { allPrepWorkbooks, getSection, getWorkbook } from "@/lib/data/prep";
import { REVIEW_ROBOTS } from "@/lib/data/prep/visibility";
import { itemLabel, itemSearchText } from "@/lib/data/prep/present";
import { pageMetadata } from "@/lib/seo/metadata";
import { Banner, Crumbs, PrepHeading } from "@/components/prep/PrepChrome";
import PrepItemBody from "@/components/prep/PrepItemBody";
import { bannerText, itemReviewLine } from "@/lib/data/prep/review";
import PrepSectionList from "@/components/prep/PrepSectionList";
import ReactMarkdown from "react-markdown";
import SuggestCorrection from "@/components/prep/SuggestCorrection";
import PrepSectionMenu from "@/components/prep/PrepSectionMenu";
import { LONG_BANNER, finishMocks, hasNav1, positionLabel, sectionPosition } from "@/lib/data/prep/nav";

type Props = { params: Promise<{ workbook: string; section: string }> };

// Static, prerendered (see app/prep/page.tsx). Unknown slugs 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return allPrepWorkbooks.flatMap((w) => w.sections.map((s) => ({ workbook: w.slug, section: s.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { workbook, section } = await params;
  const w = getWorkbook(workbook), s = getSection(workbook, section);
  const meta = pageMetadata({
    title: s && w ? `${s.title} — ${w.title}` : "Prep workbook",
    description: s ? s.intro.replace(/[*_`]/g, "") : "Interview prep workbook section.",
    path: `/prep/${workbook}/${section}`,
  });
  return w?.status ? { ...meta, robots: REVIEW_ROBOTS } : meta;
}

export default async function SectionPage({ params }: Props) {
  const { workbook, section } = await params;
  const w = getWorkbook(workbook), s = getSection(workbook, section);
  if (!w || !s) notFound();
  const { n, m, prev, next } = sectionPosition(w, s.slug);
  const nav1 = hasNav1(w.slug, s.slug);
  const banner = bannerText(w, s.items.map((i) => i.id));
  const mocks = next ? [] : finishMocks(w);
  const menu = w.sections.map((x): [string, string] => [x.slug, x.title]);

  const items = s.items.map((i) => ({ id: i.id, level: i.level, title: i.title, label: itemLabel(i), searchText: itemSearchText(i), read: i.type === "note" }));
  const pageIds = s.items.map((i) => i.id);
  const bodies = Object.fromEntries(s.items.map((i) => [i.id, <PrepItemBody key={i.id} item={i} review={itemReviewLine(w, i, pageIds)} />]));

  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "32px 20px 80px", ...(nav1 || !next ? { ["--wb" as string]: w.color } : {}) }}>
      <Crumbs trail={[{ label: "Prep workbooks", href: "/prep" }, { label: w.title, href: `/prep/${w.slug}` }, { label: s.title }]} />
      {/* NAV1: where you are, and a way on, before the long page starts (not on NO_NAV1 pages). */}
      {nav1 && (
        <>
          <nav aria-label="Sections" className="pn-strip no-print">
            <span>{`${positionLabel(n, m)} · ${w.title}`}</span>
            <span className="pn-pn">
              {prev && <Link href={`/prep/${w.slug}/${prev.slug}`} prefetch={false}>← Prev</Link>}
              {next && <Link href={`/prep/${w.slug}/${next.slug}`} prefetch={false}>Next →</Link>}
            </span>
          </nav>
          <PrepSectionMenu workbook={w.slug} current={s.slug} sections={menu} />
        </>
      )}
      <PrepHeading>{s.title}</PrepHeading>
      <div style={{ color: "var(--text-3)", fontSize: "15px", lineHeight: 1.7, marginBottom: "14px" }}><ReactMarkdown>{s.intro}</ReactMarkdown></div>
      {banner.length > LONG_BANNER
        ? <details className="pn-about"><summary>About the practice setup</summary><Banner text={banner} color={w.color} /></details>
        : <Banner text={banner} color={w.color} />}
      <PrepSectionList workbook={w.slug} section={s.slug} sectionTitle={s.title} color={w.color} items={items} bodies={bodies} />
      <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginTop: "28px", fontSize: "14px", fontWeight: 600 }}>
        {prev ? <Link href={`/prep/${w.slug}/${prev.slug}`} style={{ color: w.color }}>← {prev.title}</Link> : <Link href={`/prep/${w.slug}`} style={{ color: w.color }}>← {w.title}</Link>}
        {next && <Link href={`/prep/${w.slug}/${next.slug}`} style={{ color: w.color }}>{next.title} →</Link>}
      </div>
      {!next && (
        <div className="pn-finish">
          {mocks.length === 1
            ? <Link href={mocks[0].href} prefetch={false}>Next: take the mock test →</Link>
            : <><strong>Next: take the mock test</strong>{mocks.map((mk) => <Link key={mk.href} href={mk.href} prefetch={false}>{`${mk.title} →`}</Link>)}</>}
          <Link href={`/prep/${w.slug}`} prefetch={false} className="pn-home">Back to workbook home</Link>
        </div>
      )}
      <SuggestCorrection path={`/prep/${w.slug}/${s.slug}`} />
    </div>
  );
}
