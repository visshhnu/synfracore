import type { Metadata } from "next";
import Link from "next/link";
import { getBoard, educationBoards } from "@/lib/data/education";
import { redirect } from "next/navigation";
import { getSeoOverride } from "@/lib/data/seoOverrides";
import { hasContent, fetchContentEdge } from "@/lib/content";
import SectionContent from "@/components/tech/SectionContent";
import ExamCountdownCard from "@/components/daily/ExamCountdownCard";
import { hindiPilotPagesForBoard } from "@/lib/data/hindiPilot";
import { getChapter } from "@/lib/data/education";

// Phase-D3 Part 4: only these 5 boards get a countdown card (or the
// "check the official site" fallback) — every other board has no
// exam-dates.json entry and no fallback, so the card renders nothing there.
const COUNTDOWN_BOARDS = new Set(["upsc", "ssc", "police", "railway", "teaching"]);

type Props = { params: Promise<{ board: string }> };

// Prerendered at build time (2026-11-25) — keeps this page off the Worker's per-request CPU budget.
export function generateStaticParams() {
  return educationBoards.map((b) => ({ board: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { board: slug } = await params;
  const board = getBoard(slug);
  if (!board) return { title: "Learn" };

  // Phase-C5 Part 5: same exact-path override layer already wired into the
  // academies and /learn chapter pages — see lib/data/seoOverrides.ts.
  const override = getSeoOverride(`/learn/${slug}`);

  return {
    title: override?.title ?? `${board.name} Preparation`,
    description: override?.description ?? board.description,
    alternates: { canonical: `https://synfracore.com/learn/${slug}` },
  };
}

export default async function BoardPage({ params }: Props) {
  const { board: slug } = await params;
  const board = getBoard(slug);
  if (!board) redirect("/learn");

  // CC-TASK-PHASE-C5-FIX Part 2: render the board's overview.md, if one
  // exists, below the existing subject grid — same server-side content
  // resolution the chapter page already uses. Purely additive: a board
  // with no overview file (most of them, today) renders exactly as before,
  // since hasContent() is false and the block below never mounts.
  const hasOverview = hasContent("education", slug, "overview");
  const overviewContent = hasOverview ? await fetchContentEdge("education", slug, "overview") : null;

  // Phase D4 Part 3: only railway/teaching/police currently have any Hindi
  // pilot pages — every other board's list is empty and this renders nothing.
  const hindiPages = hindiPilotPagesForBoard(slug);

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "40px 24px" }}>

      {/* Breadcrumb */}
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "24px" }}>
        <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link> {" / "}
        <Link href="/learn" style={{ color: "var(--text-4)", textDecoration: "none" }}>Learn</Link> {" / "}
        <span style={{ color: "var(--text-2)" }}>{board.shortName}</span>
      </nav>

      {/* Header */}
      <div style={{ marginBottom: "40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "12px" }}>
          <span style={{ fontSize: "44px" }}>{board.icon}</span>
          <div>
            <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: "30px", marginBottom: "4px" }}>{board.name}</h1>
            <span style={{ background: board.color + "20", color: board.color, fontSize: "13px", fontWeight: 600, padding: "3px 10px", borderRadius: "6px" }}>{board.tagline}</span>
          </div>
        </div>
        <p style={{ color: "var(--text-3)", fontSize: "15px", maxWidth: "680px", lineHeight: 1.7 }}>{board.description}</p>

        {COUNTDOWN_BOARDS.has(slug) && <ExamCountdownCard path={`/learn/${slug}`} />}

        {/* Study Phases */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "16px" }}>
          {board.phases.map((p, i) => (
            <span key={p} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", padding: "5px 12px", borderRadius: "20px", background: "var(--bg-2)", color: "var(--text-3)", border: "1px solid var(--border)" }}>
              <span style={{ color: board.color, fontWeight: 700 }}>{i + 1}.</span> {p}
            </span>
          ))}
        </div>

        {/* Phase D4 Part 3: "कुछ पेज अब हिंदी में भी" — only on boards that
            actually have a pilot page (railway/teaching/police today). */}
        {hindiPages.length > 0 && (
          <div style={{ marginTop: "16px", fontSize: "13px", color: "var(--text-3)" }}>
            कुछ पेज अब हिंदी में भी:{" "}
            {hindiPages.map((p, i) => (
              <span key={`${p.subject}/${p.chapter}`}>
                <Link href={`/hi/learn/${p.board}/${p.subject}/${p.chapter}`} prefetch={false} style={{ color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}>
                  {getChapter(p.board, p.subject, p.chapter)?.title ?? p.hiTitle}
                </Link>
                {i < hindiPages.length - 1 ? ", " : ""}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Subjects */}
      <div>
        <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "18px", marginBottom: "16px" }}>Subjects</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "14px" }}>
          {board.subjects.map(subject => (
            <Link key={subject.slug} href={`/learn/${slug}/${subject.slug}`} style={{ textDecoration: "none" }}>
              <div style={{ padding: "20px", borderRadius: "12px", border: "1px solid var(--border)", background: "var(--bg-1)", cursor: "pointer" }} className="card-hover">
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                  <span style={{ fontSize: "26px" }}>{subject.icon}</span>
                  <span style={{ fontWeight: 700, fontSize: "15px" }}>{subject.name}</span>
                </div>
                <p style={{ color: "var(--text-4)", fontSize: "13px", margin: "0 0 10px", lineHeight: 1.5 }}>{subject.description}</p>
                <div style={{ fontSize: "12px", color: "var(--text-4)" }}>
                  {subject.chapters.length} chapters
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Board overview — only renders when education/<board>/overview.md actually exists */}
      {hasOverview && (
        <div style={{ marginTop: "40px" }}>
          <SectionContent
            academy="education"
            technology={slug}
            section="overview"
            techName={board.name}
            techIcon={board.icon}
            sectionLabel="Overview"
            accentColor={board.color}
            initialContent={overviewContent}
            pageUrl={`https://synfracore.com/learn/${slug}`}
          />
        </div>
      )}

    </div>
  );
}
