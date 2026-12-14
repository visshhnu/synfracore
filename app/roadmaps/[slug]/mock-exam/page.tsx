import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { tracks, getTrack } from "@/lib/data/tracks/cybersecurity";
import { getMockExamSet } from "@/lib/data/practice";
import { pageMetadata } from "@/lib/seo/metadata";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import MockExamRunner from "@/components/tracks/MockExamRunner";

// SEC1 Stage 3: a career track's timed mock exam. Prerendered and fully
// static — no auth(), headers() or cookies(); /roadmaps is in
// PUBLIC_STATIC_PREFIXES. The clock, scoring and saving all happen in the
// client component.
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return tracks.filter((t) => t.mockExam && getMockExamSet(t.mockExam.setSlug)).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const track = getTrack(slug);
  if (!track?.mockExam) return pageMetadata({ title: "Mock exam", description: "Mock exam not found.", path: `/roadmaps/${slug}/mock-exam` });
  return pageMetadata({
    title: "Cybersecurity Track Mock Exam",
    description: `A free, timed ${track.mockExam.minutes}-minute mock exam across all three levels of the ${track.title} track, with a score by level and module and an explanation for every question.`,
    path: `/roadmaps/${slug}/mock-exam`,
  });
}

const SCOPE_LINE = "Only test systems you own or have written permission to test.";
const COLOR = "#EF4444";

export default async function MockExamPage({ params }: Props) {
  const { slug } = await params;
  const track = getTrack(slug);
  const mock = track?.mockExam;
  const set = mock ? getMockExamSet(mock.setSlug) : undefined;
  if (!track || !mock || !set) notFound();

  const modules = track.modules.map((m) => ({ num: m.num, title: m.title, level: m.level, practiceDomain: m.practiceDomain }));
  const path = `/roadmaps/${slug}/mock-exam`;

  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "40px 24px" }}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://synfracore.com" },
          { name: "Roadmaps", url: "https://synfracore.com/roadmaps" },
          { name: track.title, url: `https://synfracore.com/roadmaps/${slug}` },
          { name: "Mock exam", url: `https://synfracore.com${path}` },
        ]}
      />
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "20px", display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
        <Link href="/roadmaps" style={{ color: "var(--text-4)", textDecoration: "none" }}>Roadmaps</Link>
        <span>›</span>
        <Link href={`/roadmaps/${slug}`} style={{ color: "var(--text-4)", textDecoration: "none" }}>{track.title}</Link>
        <span>›</span>
        <span style={{ color: "var(--text-2)" }}>Mock exam</span>
      </nav>

      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(24px,3.2vw,32px)", fontWeight: 800, margin: "0 0 8px", color: "var(--text-1)" }}>
        {track.title}: Mock Exam
      </h1>
      <p style={{ color: "var(--text-3)", fontSize: "14px", lineHeight: 1.7, margin: "0 0 12px" }}>
        {set.questions.length} original practice questions written by SynfraCore for this track — not real exam questions, and not the
        same questions as the module practice sets. It checks what you learned across all {track.modules.length} modules.
      </p>
      <div
        role="note"
        style={{ margin: "0 0 20px", padding: "12px 16px", borderRadius: "10px", border: `1px solid ${COLOR}40`, background: `${COLOR}0D`, fontSize: "14px", fontWeight: 600, color: "var(--text-1)" }}
      >
        {SCOPE_LINE}
      </div>

      <MockExamRunner
        questions={set.questions}
        modules={modules}
        setSlug={set.slug}
        trackSlug={slug}
        minutes={mock.minutes}
        passPct={mock.passPct}
        color={COLOR}
      />

      <div style={{ fontSize: "11px", color: "var(--text-4)", marginTop: "28px" }}>
        Sources: {set.sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ", "}
            <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-4)" }}>{s.label}</a>
          </span>
        ))}
        {" · "}Last verified {set.lastVerified}
      </div>
    </div>
  );
}
