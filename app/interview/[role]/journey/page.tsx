import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { interviewRoles } from "@/lib/data/interview-bank";
import { pageMetadata } from "@/lib/seo/metadata";
import { renderInline } from "@/lib/interview/renderInline";

type Props = { params: Promise<{ role: string }> };

// Prerendered at build time, same as app/interview/[role]/page.tsx — see
// CLAUDE.md's "Deploying to production" section. Only roles that actually
// define a `journey` get a static page here; a role without one 404s
// rather than rendering an empty stage list.
export function generateStaticParams() {
  return Object.keys(interviewRoles)
    .filter((role) => (interviewRoles[role].journey?.length ?? 0) > 0)
    .map((role) => ({ role }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { role } = await params;
  const r = interviewRoles[role];
  if (!r || !r.journey) return pageMetadata({ title: "Interview Journey", description: "Role not found.", path: `/interview/${role}/journey` });
  return pageMetadata({
    title: `${r.title} — Your Interview Journey`,
    description: `Every stage of the ${r.title} hiring process, from application to offer, with what each stage tests and how to prepare.`,
    path: `/interview/${role}/journey`,
  });
}

export default async function InterviewJourneyPage({ params }: Props) {
  const { role } = await params;
  const r = interviewRoles[role];
  if (!r || !r.journey || r.journey.length === 0) notFound();

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto", padding: "56px 24px" }}>
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "24px", display: "flex", gap: "6px" }}>
        <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>›
        <Link href="/interview" style={{ color: "var(--text-4)", textDecoration: "none" }}>Interview</Link>›
        <Link href={`/interview/${role}`} style={{ color: "var(--text-4)", textDecoration: "none" }}>{r.title}</Link>›
        <span style={{ color: "var(--text-2)" }}>Journey</span>
      </nav>

      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(28px,4vw,40px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "16px" }}>
        Your interview journey: {r.title}
      </h1>
      <p style={{ color: "var(--text-4)", fontSize: "16px", lineHeight: 1.7, marginBottom: "36px" }}>
        The real stages this hiring process usually runs through, in order — what each one tests, how to prepare, and where to practice it on this site.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
        {r.journey.map((stage, i) => (
          <div key={stage.id} style={{ display: "flex", gap: "18px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "linear-gradient(135deg, #3B82F6, #8B5CF6)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 700, flexShrink: 0 }}>
                {i + 1}
              </div>
              {i < r.journey!.length - 1 && <div style={{ width: "2px", flex: 1, background: "var(--border)", margin: "4px 0" }} />}
            </div>
            <div style={{ paddingBottom: "32px", flex: 1 }}>
              <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "17px", marginBottom: "8px", marginTop: "4px" }}>
                {stage.title}
              </h2>
              <p style={{ color: "var(--text-3)", fontSize: "14px", lineHeight: 1.6, marginBottom: "8px" }}>
                <strong style={{ color: "var(--text-2)" }}>What it tests:</strong> {renderInline(stage.whatItTests)}
              </p>
              <p style={{ color: "var(--text-3)", fontSize: "14px", lineHeight: 1.6, marginBottom: "12px" }}>
                <strong style={{ color: "var(--text-2)" }}>How to prepare:</strong> {renderInline(stage.howToPrepare)}
              </p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {stage.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    style={{ display: "inline-flex", alignItems: "center", gap: "5px", background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "8px", padding: "7px 12px", fontSize: "13px", fontWeight: 600, color: "#3B82F6", textDecoration: "none" }}
                  >
                    {link.label} <ArrowRight size={12} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
