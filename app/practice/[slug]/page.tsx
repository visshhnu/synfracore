import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPracticeSet, getAllPracticeSlugs } from "@/lib/data/practice";
import { REVIEW_ROBOTS } from "@/lib/data/prep/visibility";
import { getAcademy } from "@/lib/data/academies";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSeoOverride } from "@/lib/data/seoOverrides";
import PracticeRunner from "@/components/practice/PracticeRunner";
import PremiumBadge from "@/components/question-bank/PremiumBadge";

type Props = { params: Promise<{ slug: string }> };

// Static, prerendered — same convention as every other free public tool on
// this platform (see CLAUDE.md's middleware invariant). No login, no
// Supabase, no network call anywhere in this route.
export function generateStaticParams() {
  return getAllPracticeSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const set = getPracticeSet(slug);
  if (!set) return pageMetadata({ title: "Practice", description: "Practice set not found.", path: `/practice/${slug}` });

  const override = getSeoOverride(`/practice/${slug}`);
  const defaultDescription = `${set.questions.length} original, free practice questions on ${set.examName ?? set.title}. No login, no time limit — check your answer and see the explanation instantly.`;

  const meta = pageMetadata({
    title: override?.title ?? set.title,
    description: override?.description ?? defaultDescription,
    path: `/practice/${slug}`,
  });
  return set.status ? { ...meta, robots: REVIEW_ROBOTS } : meta;
}

export default async function PracticeSetPage({ params }: Props) {
  const { slug } = await params;
  const set = getPracticeSet(slug);
  if (!set) notFound();

  const academy = getAcademy(set.academy);
  const accentColor = academy?.color ?? "#8B5CF6";

  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "32px 20px 80px" }}>
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "16px", display: "flex", flexWrap: "wrap", gap: "4px", alignItems: "center" }}>
        <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>
        <span>›</span>
        <Link href="/practice" style={{ color: "var(--text-4)", textDecoration: "none" }}>Practice</Link>
        <span>›</span>
        <span style={{ color: "var(--text-2)" }}>{set.title}</span>
      </nav>

      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(24px,3.2vw,32px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "8px", color: "var(--text-1)" }}>
        {set.title}
      </h1>

      <p style={{ color: "var(--text-4)", fontSize: "14px", lineHeight: 1.7, marginBottom: "14px" }}>
        Original practice questions written by SynfraCore, not real exam questions. {set.questions.length} questions, free, no login required. The best score of a finished set is kept in this browser; the current attempt resets if you reload.
      </p>

      {set.premiumLabel && <div style={{ marginBottom: "12px" }}><PremiumBadge size="md" /></div>}

      {set.examName && (
        <div style={{ fontSize: "12px", color: "var(--text-3)", marginBottom: "10px" }}>
          Target: <strong>{set.examName}</strong>
        </div>
      )}

      {set.officialDomains && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "14px" }}>
          {set.officialDomains.map((d) => (
            <span key={d.name} style={{ fontSize: "11px", padding: "4px 10px", borderRadius: "20px", background: `${accentColor}14`, color: accentColor, fontWeight: 600, border: `1px solid ${accentColor}25` }}>
              {d.name} — {d.weightPct}%
            </span>
          ))}
        </div>
      )}

      <div style={{ fontSize: "11px", color: "var(--text-4)", marginBottom: "24px" }}>
        Sources: {set.sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ", "}
            <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-4)" }}>{s.label}</a>
          </span>
        ))}
        {" · "}Last verified {set.lastVerified}
      </div>

      <PracticeRunner questions={set.questions} setSlug={set.slug} accentColor={accentColor} domainFilter={set.domainFilter} />
    </div>
  );
}
