import type { Metadata } from "next";
import Link from "next/link";
import { getBoard, getSubject, getChapter, educationBoards } from "@/lib/data/education";
import { redirect } from "next/navigation";
import { hasContent, fetchContentEdge } from "@/lib/content";
import SectionContent from "@/components/tech/SectionContent";
import SectionQuiz from "@/components/quiz/SectionQuiz";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSeoOverride } from "@/lib/data/seoOverrides";
import { findHindiPilotPage } from "@/lib/data/hindiPilot";
import TrustLine from "@/components/trust/TrustLine";

type Props = { params: Promise<{ board: string; subject: string; chapter: string }> };

// Prerendered at build time (2026-11-25) — keeps this page off the Worker's per-request CPU budget.
export function generateStaticParams() {
  return educationBoards.flatMap((b) =>
    b.subjects.flatMap((s) => s.chapters.map((c) => ({ board: b.slug, subject: s.slug, chapter: c.slug })))
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { board: bSlug, subject: sSlug, chapter: cSlug } = await params;
  const board = getBoard(bSlug);
  const subject = getSubject(bSlug, sSlug);
  const chapter = getChapter(bSlug, sSlug, cSlug);
  if (!board || !subject || !chapter) return pageMetadata({ title: "Learn", description: "Chapter not found.", path: `/learn/${bSlug}/${sSlug}/${cSlug}` });

  // Phase-B1 Part 1: see lib/data/seoOverrides.ts — exact-path override only,
  // everything else below (keywords, path, ogImageParams) stays as today.
  const override = getSeoOverride(`/learn/${bSlug}/${sSlug}/${cSlug}`);

  // Phase D4 Part 2: only the 8 Hindi pilot chapters get a `languages`
  // alternate — every other chapter has no Hindi twin yet, so adding this
  // unconditionally would advertise hreflang="hi" URLs that 404.
  const hindiPilot = findHindiPilotPage(bSlug, sSlug, cSlug);
  const enUrl = `https://synfracore.com/learn/${bSlug}/${sSlug}/${cSlug}`;
  const alternates = hindiPilot
    ? {
        canonical: enUrl,
        languages: {
          en: enUrl,
          hi: `https://synfracore.com/hi/learn/${bSlug}/${sSlug}/${cSlug}`,
          "x-default": enUrl,
        },
      }
    : undefined;

  const meta = pageMetadata({
    title: override?.title ?? `${chapter.title} — ${subject.name} | ${board.shortName}`,
    description: override?.description ?? `${chapter.description}. Topics: ${chapter.topics.join(", ")}. Free study material with PYQs, MCQs, and revision notes.`,
    keywords: [chapter.title, subject.name, board.shortName, "CBSE", "Class 10", "JEE", "GATE", "SynfraCore"],
    path: `/learn/${bSlug}/${sSlug}/${cSlug}`,
    ogImageParams: { title: chapter.title, subtitle: `${subject.name} · ${board.shortName}` },
  });
  return alternates ? { ...meta, alternates } : meta;
}

export default async function ChapterPage({ params }: Props) {
  const { board: bSlug, subject: sSlug, chapter: cSlug } = await params;
  const board = getBoard(bSlug);
  const subject = getSubject(bSlug, sSlug);
  const chapter = getChapter(bSlug, sSlug, cSlug);
  if (!board || !subject || !chapter) redirect(`/learn/${bSlug}/${sSlug}`);

  const chapters = subject.chapters;
  const idx = chapters.findIndex(c => c.slug === cSlug);
  const prev = idx > 0 ? chapters[idx - 1] : null;
  const next = idx < chapters.length - 1 ? chapters[idx + 1] : null;

  // Phase D4 Part 3: only renders when a .hi.md actually exists for this
  // chapter (one of the 8 pilot pages) — never a dead link to a Hindi page
  // that 404s.
  const hindiPilot = findHindiPilotPage(bSlug, sSlug, cSlug);

  // Resolve lesson content server-side, same fix applied to
  // app/academies/[academy]/[technology]/[section]/page.tsx — without this,
  // real chapter text only appears after a client-side fetch, so crawlers
  // and slow-JS clients only ever see the loading skeleton.
  const contentAcademy = "education";
  const contentTechnology = `${bSlug}/${sSlug}`;
  let initialContent: string | null = null;
  if (hasContent(contentAcademy, contentTechnology, cSlug)) {
    initialContent = await fetchContentEdge(contentAcademy, contentTechnology, cSlug);
  }

  return (
    <div style={{ display: "flex", minHeight: "80vh" }}>

      {/* Sidebar — chapter list (desktop only) */}
      <aside className="sidebar-desktop" style={{
        width: "220px", flexShrink: 0,
        borderRight: "1px solid var(--border)",
        background: "var(--bg-1)",
        padding: "16px 10px",
        top: "60px", height: "calc(100vh - 60px)",
      }}>
        <div style={{ marginBottom: "10px", paddingBottom: "10px", borderBottom: "1px solid var(--border)" }}>
          <Link href={`/learn/${bSlug}/${sSlug}`} style={{ color: "var(--text-4)", fontSize: "11px", textDecoration: "none", display: "flex", alignItems: "center", gap: "4px" }}>
            ← {subject.name}
          </Link>
        </div>
        <div style={{ fontSize: "10px", color: "var(--text-4)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "6px" }}>
          {subject.chapters.length} Chapters
        </div>
        {chapters.map((c, i) => (
          <Link key={c.slug} href={`/learn/${bSlug}/${sSlug}/${c.slug}`} style={{ textDecoration: "none" }}>
            <div style={{
              display: "flex", gap: "6px", alignItems: "flex-start",
              padding: "6px 8px", borderRadius: "6px", marginBottom: "1px",
              background: c.slug === cSlug ? board.color + "15" : "transparent",
              borderLeft: c.slug === cSlug ? `2px solid ${board.color}` : "2px solid transparent",
              color: c.slug === cSlug ? board.color : "var(--text-3)",
              fontWeight: c.slug === cSlug ? 600 : 400,
              fontSize: "12px", lineHeight: 1.4,
            }}>
              <span style={{ opacity: 0.5, minWidth: "16px", fontSize: "10px", paddingTop: "1px" }}>{i + 1}</span>
              <span>{c.title}</span>
            </div>
          </Link>
        ))}
      </aside>

      {/* Main content */}
      <main className="learn-chapter-main" style={{ flex: 1, minWidth: 0, padding: "24px 28px", maxWidth: "860px" }}>

        {/* Breadcrumb */}
        <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "16px", display: "flex", flexWrap: "wrap", gap: "4px", alignItems: "center" }}>
          <Link href="/learn" style={{ color: "var(--text-4)", textDecoration: "none" }}>Learn</Link>
          <span>›</span>
          <Link href={`/learn/${bSlug}`} style={{ color: "var(--text-4)", textDecoration: "none" }}>{board.shortName}</Link>
          <span>›</span>
          <Link href={`/learn/${bSlug}/${sSlug}`} style={{ color: "var(--text-4)", textDecoration: "none" }}>{subject.name}</Link>
          <span>›</span>
          <span style={{ color: "var(--text-2)" }}>{chapter.title}</span>
        </nav>

        {/* T1 Part 3 — renders only for paths listed in data/page-trust.json */}
        <TrustLine path={`/learn/${bSlug}/${sSlug}/${cSlug}`} />

        {/* Phase D4 Part 3: हिंदी में पढ़ें → — only when a .hi.md exists */}
        {hindiPilot && (
          <div style={{ marginBottom: "12px" }}>
            <Link href={`/hi/learn/${bSlug}/${sSlug}/${cSlug}`} prefetch={false} style={{ fontSize: "13px", color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}>
              हिंदी में पढ़ें →
            </Link>
          </div>
        )}

        {/* Chapter header */}
        <h1 style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: 800, fontSize: "28px",
          marginBottom: "8px", lineHeight: 1.2, color: "var(--text-1)"
        }}>{chapter.title}</h1>
        <p style={{ color: "var(--text-3)", fontSize: "15px", marginBottom: "14px", lineHeight: 1.6 }}>
          {chapter.description}
        </p>

        {/* Topic tags */}
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "16px" }}>
          {chapter.topics.map(t => (
            <span key={t} style={{
              fontSize: "11px", padding: "3px 10px", borderRadius: "20px",
              background: board.color + "15", color: board.color,
              fontWeight: 600, border: `1px solid ${board.color}25`
            }}>{t}</span>
          ))}
        </div>

        {/* PYQ badge */}
        {chapter.pyqYears && chapter.pyqYears.length > 0 && (
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            marginBottom: "24px", padding: "8px 14px", borderRadius: "8px",
            background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)"
          }}>
            <span style={{ color: "#10B981", fontWeight: 700, fontSize: "12px" }}>📋 PYQs Available:</span>
            <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
              {chapter.pyqYears.map(y => (
                <span key={y} style={{
                  fontSize: "11px", padding: "1px 6px", borderRadius: "4px",
                  background: "rgba(16,185,129,0.15)", color: "#10B981", fontWeight: 600
                }}>{y}</span>
              ))}
            </div>
          </div>
        )}

        {/* Mobile chapter navigation */}
        <div className="mobile-chapter-nav" style={{ marginBottom: "20px", display: "none" }}>
          <details style={{ border: "1px solid var(--border)", borderRadius: "10px", padding: "10px 14px" }}>
            <summary style={{ cursor: "pointer", fontSize: "13px", fontWeight: 600, color: "var(--text-2)", userSelect: "none" }}>
              📚 All chapters in {subject.name} ({chapters.length})
            </summary>
            <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "2px" }}>
              {chapters.map((c, i) => (
                <Link key={c.slug} href={`/learn/${bSlug}/${sSlug}/${c.slug}`} style={{ textDecoration: "none" }}>
                  <div style={{
                    padding: "6px 10px", borderRadius: "6px", fontSize: "13px",
                    background: c.slug === cSlug ? board.color + "15" : "transparent",
                    color: c.slug === cSlug ? board.color : "var(--text-3)",
                    fontWeight: c.slug === cSlug ? 600 : 400,
                  }}>
                    {i + 1}. {c.title}
                  </div>
                </Link>
              ))}
            </div>
          </details>
        </div>

        <style>{`.mobile-chapter-nav { display: none; } @media(max-width:768px){.mobile-chapter-nav{display:block!important;}}`}</style>

        {/* Chapter content — rendered from pre-written markdown */}
        <SectionContent
          academy={contentAcademy}
          technology={contentTechnology}
          section={cSlug}
          techName={chapter.title}
          techIcon={subject.icon}
          sectionLabel={chapter.title}
          accentColor={board.color}
          initialContent={initialContent}
          pageUrl={`https://synfracore.com/learn/${bSlug}/${sSlug}/${cSlug}`}
        />

        {/* Verification quiz — real, DB-backed questions, invisible until a chapter has some */}
        <SectionQuiz academy={contentAcademy} technology={contentTechnology} section={cSlug} techName={chapter.title} accentColor={board.color} />

        {/* Prev / Next navigation */}
        <div style={{
          display: "flex", justifyContent: "space-between",
          marginTop: "48px", paddingTop: "20px",
          borderTop: "1px solid var(--border)"
        }}>
          {prev ? (
            <Link href={`/learn/${bSlug}/${sSlug}/${prev.slug}`} style={{
              textDecoration: "none", color: "var(--text-3)", fontSize: "14px",
              display: "flex", alignItems: "center", gap: "6px"
            }}>← {prev.title}</Link>
          ) : <div />}
          {next ? (
            <Link href={`/learn/${bSlug}/${sSlug}/${next.slug}`} style={{
              textDecoration: "none", color: board.color,
              fontWeight: 600, fontSize: "14px",
              display: "flex", alignItems: "center", gap: "6px"
            }}>{next.title} →</Link>
          ) : <div />}
        </div>

      </main>
    </div>
  );
}
