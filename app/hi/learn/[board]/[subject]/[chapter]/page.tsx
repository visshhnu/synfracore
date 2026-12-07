import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Noto_Sans_Devanagari } from "next/font/google";
import matter from "gray-matter";
import { getBoard, getSubject, getChapter } from "@/lib/data/education";
import { hindiPilotPages, findHindiPilotPage } from "@/lib/data/hindiPilot";
import SectionContent from "@/components/tech/SectionContent";
import TrustLine from "@/components/trust/TrustLine";

type Props = { params: Promise<{ board: string; subject: string; chapter: string }> };

// Phase D4 — loaded ONLY on this /hi route, never on the English pages:
// subsetted to devanagari alone (no latin glyphs needed here, Navbar/Footer
// chrome around this route stays in the site's normal Latin fonts) and
// display:swap for the same CLS-avoidance reasoning as the self-hosted fonts
// in app/layout.tsx. next/font/google self-hosts the file at build time —
// no runtime Google Fonts request — and automatically scopes its generated
// class to wherever it's actually applied, so importing it here has no
// effect on any other route's bundle.
const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  display: "swap",
  variable: "--font-noto-devanagari",
});

// Build-time-only static pages (same reasoning as every other /learn page —
// 2026-11-25 CPU-limit fix): never calls auth()/headers()/cookies(). Only
// ever renders the 8 pilot (board, subject, chapter) triplets that actually
// have a .hi.md file — anything else 404s (checked in the component below,
// not just relied on via generateStaticParams, since a stale/misconfigured
// deploy should still 404 rather than silently fall through to notFound()
// deep inside a render).
export function generateStaticParams() {
  return hindiPilotPages.map((p) => ({ board: p.board, subject: p.subject, chapter: p.chapter }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { board, subject, chapter } = await params;
  const pilot = findHindiPilotPage(board, subject, chapter);
  if (!pilot) return { title: "Learn (Hindi)" };

  const hiPath = `/hi/learn/${board}/${subject}/${chapter}`;
  const enPath = `/learn/${board}/${subject}/${chapter}`;

  return {
    title: pilot.hiTitle,
    description: pilot.hiDescription,
    alternates: {
      canonical: `https://synfracore.com${hiPath}`,
      languages: {
        en: `https://synfracore.com${enPath}`,
        hi: `https://synfracore.com${hiPath}`,
        "x-default": `https://synfracore.com${enPath}`,
      },
    },
  };
}

// Reads the .hi.md file straight from public/content at request/build time —
// deliberately NOT routed through lib/content/index.ts's contentRegistry
// (that file is regenerated in full by scripts/generate-content-registry.mjs
// on every pages:build, per CLAUDE.md's generated-file invariant, and this
// 8-page pilot isn't part of that generator's template).
//
// This route is fully static (generateStaticParams, no dynamicParams) — in
// production on Cloudflare it's served as a prerendered asset and this
// function only ever runs at build time, inside real Node.js, where
// node:fs/promises always works. It's tried FIRST (unlike
// fetchContentEdge's own build/runtime split in lib/content/index.ts, which
// gates the fs read behind an inStaticGeneration check) specifically so
// `npm run dev` also works for manual testing — plain `next dev` is real
// Node.js too, but getCloudflareContext() throws there without
// initOpenNextCloudflareForDev() wired into next.config.ts (confirmed: the
// English chapter page hits the exact same throw in dev and silently
// degrades to a client-side fetch instead; this page has no such client
// fallback, so hitting that throw here means a hard 404 instead). The
// ASSETS-binding branch below is kept only as a defensive fallback for a
// render that somehow isn't build-time static generation or plain Node dev.
async function fetchHindiContent(board: string, subject: string, chapter: string): Promise<string | null> {
  const relPath = `education/${board}/${subject}/${chapter}.hi.md`;

  try {
    const { readFile } = await import(/* webpackIgnore: true */ "node:fs/promises");
    const { join } = await import(/* webpackIgnore: true */ "node:path");
    return await readFile(join(process.cwd(), "public", "content", relPath), "utf8");
  } catch (fsErr) {
    try {
      const { getCloudflareContext } = await import("@opennextjs/cloudflare");
      const { env } = getCloudflareContext();
      const res = await env.ASSETS.fetch(new Request(`https://assets.local/content/${relPath}`));
      if (!res.ok) return null;
      return await res.text();
    } catch (assetsErr) {
      console.error(`fetchHindiContent failed for ${relPath} (fs: ${String(fsErr)}; ASSETS: ${String(assetsErr)})`);
      return null;
    }
  }
}

export default async function HindiChapterPage({ params }: Props) {
  const { board, subject, chapter } = await params;
  const pilot = findHindiPilotPage(board, subject, chapter);
  if (!pilot) notFound();

  const boardData = getBoard(board);
  const subjectData = getSubject(board, subject);
  const chapterData = getChapter(board, subject, chapter);
  if (!boardData || !subjectData || !chapterData) notFound();

  const rawFile = await fetchHindiContent(board, subject, chapter);
  if (!rawFile) notFound();

  // Strip the `reviewedBy: null` front-matter (Part 5) before handing the
  // body to SectionContent — it renders raw markdown text and has no
  // front-matter awareness, so an unstripped "---" block would render as
  // literal content instead of being parsed as metadata.
  const { content: hindiBody } = matter(rawFile);

  const enPath = `/learn/${board}/${subject}/${chapter}`;
  const hiPath = `/hi/learn/${board}/${subject}/${chapter}`;

  return (
    <div className={notoSansDevanagari.variable} style={{ maxWidth: "860px", margin: "0 auto", padding: "24px 28px" }}>
      <article lang="hi" style={{ fontFamily: "var(--font-noto-devanagari), 'Inter', sans-serif" }}>

        {/* Breadcrumb */}
        <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "16px", display: "flex", flexWrap: "wrap", gap: "4px", alignItems: "center" }}>
          <Link href="/learn" style={{ color: "var(--text-4)", textDecoration: "none" }}>Learn</Link>
          <span>›</span>
          <Link href={`/learn/${board}`} style={{ color: "var(--text-4)", textDecoration: "none" }}>{boardData.shortName}</Link>
          <span>›</span>
          <span style={{ color: "var(--text-2)" }}>{pilot.hiTitle}</span>
        </nav>

        {/* T1 Part 3 — trust line (English labels, lang="en" set inside) */}
        <TrustLine path={hiPath} />

        {/* Read in English → (Part 3) */}
        <div style={{ marginBottom: "16px" }}>
          <Link href={enPath} prefetch={false} style={{ fontSize: "13px", color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}>
            Read in English →
          </Link>
        </div>

        <h1 style={{
          fontFamily: "var(--font-noto-devanagari), 'Plus Jakarta Sans', sans-serif",
          fontWeight: 800, fontSize: "26px",
          marginBottom: "8px", lineHeight: 1.3, color: "var(--text-1)"
        }}>{pilot.hiTitle}</h1>
        <p style={{ color: "var(--text-3)", fontSize: "14px", marginBottom: "20px", lineHeight: 1.7 }}>
          {pilot.hiDescription}
        </p>

        <SectionContent
          academy="education"
          technology={`${board}/${subject}`}
          section={chapter}
          techName={chapterData.title}
          techIcon={subjectData.icon}
          sectionLabel={chapterData.title}
          accentColor={boardData.color}
          initialContent={hindiBody}
          pageUrl={`https://synfracore.com${hiPath}`}
        />

        {/* Review-tracking note (Part 5) — reviewedBy: null in this file's
            front-matter is the structured flag scripts/check-hindi-pages.mjs
            checks for; this is the human-facing version of the same signal. */}
        <div style={{
          marginTop: "32px", padding: "14px 16px", borderRadius: "10px",
          background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)",
          fontSize: "13px", color: "var(--text-3)", lineHeight: 1.7,
        }}>
          यह पेज हिंदी में नया है। कोई गलती दिखे तो हमें बताएं।{" "}
          <Link href="/contact" style={{ color: "var(--accent)", fontWeight: 600, textDecoration: "none" }}>संपर्क करें →</Link>
        </div>

      </article>
    </div>
  );
}
