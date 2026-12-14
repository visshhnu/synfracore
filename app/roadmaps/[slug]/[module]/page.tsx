import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { tracks, getTrack, getTrackModule } from "@/lib/data/tracks/cybersecurity";
import { getPracticeSet } from "@/lib/data/practice";
import { loadTrackLesson } from "@/lib/tracks/loadLesson";
import { pageMetadata } from "@/lib/seo/metadata";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import TrackLesson from "@/components/tracks/TrackLesson";
import PracticeRunner from "@/components/practice/PracticeRunner";
import TrustLine from "@/components/trust/TrustLine";
import ProgressTracker from "@/components/tech/ProgressTracker";
import { TRACK_ACADEMY } from "@/lib/progress/trackProgress";

// SEC1 Stage 2: one lesson page per career-track module, prerendered at
// build time like the roadmap page above it. Fully static: no auth(),
// headers() or cookies() — /roadmaps is in PUBLIC_STATIC_PREFIXES.
type Props = { params: Promise<{ slug: string; module: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return tracks.flatMap((t) => t.modules.map((m) => ({ slug: t.slug, module: m.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, module } = await params;
  const m = getTrackModule(slug, module);
  if (!m) return pageMetadata({ title: "Module", description: "Module not found.", path: `/roadmaps/${slug}/${module}` });
  return pageMetadata({ title: m.seoTitle, description: m.description, path: `/roadmaps/${slug}/${module}` });
}

const SCOPE_LINE = "Only test systems you own or have written permission to test.";
const COLOR = "#EF4444";

export default async function TrackModulePage({ params }: Props) {
  const { slug, module } = await params;
  const track = getTrack(slug);
  const m = getTrackModule(slug, module);
  if (!track || !m) notFound();

  const content = await loadTrackLesson(m.contentPath);
  if (!content) notFound();

  const levelModules = track.modules.filter((x) => x.level === m.level);
  const idx = track.modules.findIndex((x) => x.slug === m.slug);
  const prev = idx > 0 ? track.modules[idx - 1] : undefined;
  const next = idx < track.modules.length - 1 ? track.modules[idx + 1] : undefined;
  const setSlug = track.practiceSetByLevel[m.level];
  const set = setSlug ? getPracticeSet(setSlug) : undefined;
  const questions = set ? set.questions.filter((q) => q.domain === m.practiceDomain) : [];
  const path = `/roadmaps/${slug}/${m.slug}`;

  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "40px 24px" }}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://synfracore.com" },
          { name: "Roadmaps", url: "https://synfracore.com/roadmaps" },
          { name: track.title, url: `https://synfracore.com/roadmaps/${slug}` },
          { name: m.title, url: `https://synfracore.com${path}` },
        ]}
      />
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "20px", display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
        <Link href="/roadmaps" style={{ color: "var(--text-4)", textDecoration: "none" }}>Roadmaps</Link>
        <span>›</span>
        <Link href={`/roadmaps/${slug}`} style={{ color: "var(--text-4)", textDecoration: "none" }}>{track.title}</Link>
        <span>›</span>
        <span style={{ color: "var(--text-2)" }}>Module {m.num}</span>
      </nav>

      <div style={{ fontSize: "12px", fontWeight: 700, color: COLOR, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>
        Level {m.level} · Module {m.num}
      </div>
      <div
        role="note"
        style={{ margin: "12px 0 8px", padding: "12px 16px", borderRadius: "10px", border: `1px solid ${COLOR}40`, background: `${COLOR}0D`, fontSize: "14px", fontWeight: 600, color: "var(--text-1)" }}
      >
        {SCOPE_LINE}
      </div>
      <TrustLine path={path} />

      {/* Module tick: localStorage when signed out, saved to the account
          when signed in (G0 ProgressTracker, client-side only — the page
          stays static). Stored under the pseudo-academy "roadmaps". */}
      <ProgressTracker academy={TRACK_ACADEMY} technology={slug} section={m.slug} techName={`Module ${m.num}`} accentColor={COLOR} unit="module" />

      <TrackLesson content={content} />

      {questions.length > 0 && (
        <section style={{ marginTop: "40px" }}>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "20px", fontWeight: 700, margin: "0 0 6px", color: "var(--text-1)" }}>
            Practice: {questions.length} questions for this module
          </h2>
          <p style={{ fontSize: "13px", color: "var(--text-3)", margin: "0 0 16px" }}>
            Original practice questions written for SynfraCore, not real exam questions. All {levelModules.length} Level {m.level} modules together:{" "}
            {set && <Link href={`/practice/${set.slug}`} style={{ color: COLOR }}>{set.title}</Link>}.
          </p>
          <PracticeRunner questions={questions} setSlug={set?.slug} detail={{ module: m.num }} accentColor={COLOR} />
        </section>
      )}

      <nav style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginTop: "40px", flexWrap: "wrap" }}>
        {prev ? (
          <Link href={`/roadmaps/${slug}/${prev.slug}`} style={{ fontSize: "14px", color: "var(--text-2)", textDecoration: "none" }}>← Module {prev.num}: {prev.title}</Link>
        ) : <span />}
        {next ? (
          <Link href={`/roadmaps/${slug}/${next.slug}`} style={{ fontSize: "14px", color: "var(--text-2)", textDecoration: "none" }}>Module {next.num}: {next.title} →</Link>
        ) : (
          <Link href={`/roadmaps/${slug}`} style={{ fontSize: "14px", color: "var(--text-2)", textDecoration: "none" }}>Back to the track →</Link>
        )}
      </nav>
    </div>
  );
}
