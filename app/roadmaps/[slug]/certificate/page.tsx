import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { tracks, getTrack } from "@/lib/data/tracks/cybersecurity";
import { pageMetadata } from "@/lib/seo/metadata";
import CertificateView from "@/components/tracks/CertificateView";
import { CERTIFICATE_DISCLAIMER } from "@/lib/tracks/mockExam";

// SEC1 Stage 3: a career track's course completion certificate. A static
// shell (no auth(), headers() or cookies() — /roadmaps is in
// PUBLIC_STATIC_PREFIXES); the signed-in check, the eligibility call and
// the name all happen in the client component. The URL holds only the
// track slug, never anything about the learner. Not indexed: the page is
// different for every visitor.
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return tracks.filter((t) => t.mockExam).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const track = getTrack(slug);
  const base = pageMetadata({
    title: "Course Completion Certificate",
    description: track ? `Your ${track.title} course completion certificate from SynfraCore — not an industry certification.` : "Certificate not found.",
    path: `/roadmaps/${slug}/certificate`,
  });
  return { ...base, robots: { index: false, follow: true } };
}

const COLOR = "#EF4444";

export default async function CertificatePage({ params }: Props) {
  const { slug } = await params;
  const track = getTrack(slug);
  if (!track?.mockExam) notFound();

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 24px" }}>
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "20px", display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
        <Link href="/roadmaps" style={{ color: "var(--text-4)", textDecoration: "none" }}>Roadmaps</Link>
        <span>›</span>
        <Link href={`/roadmaps/${slug}`} style={{ color: "var(--text-4)", textDecoration: "none" }}>{track.title}</Link>
        <span>›</span>
        <span style={{ color: "var(--text-2)" }}>Certificate</span>
      </nav>

      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(24px,3.2vw,32px)", fontWeight: 800, margin: "0 0 8px", color: "var(--text-1)" }}>
        Course Completion Certificate
      </h1>
      <p style={{ color: "var(--text-3)", fontSize: "14px", lineHeight: 1.7, margin: "0 0 20px" }}>
        {CERTIFICATE_DISCLAIMER}. Earn it by ticking all {track.modules.length} modules of the {track.title} track and scoring{" "}
        {track.mockExam.passPct}% or more on the <Link href={`/roadmaps/${slug}/mock-exam`} style={{ color: COLOR }}>mock exam</Link>.
      </p>

      <CertificateView trackSlug={slug} trackTitle={track.title} modulesTotal={track.modules.length} passPct={track.mockExam.passPct} color={COLOR} />
    </div>
  );
}
