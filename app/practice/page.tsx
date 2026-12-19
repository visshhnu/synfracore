import Link from "next/link";
import { premiumLabel } from "@/lib/billing/config";
import { practiceSets } from "@/lib/data/practice";
import { getAcademy } from "@/lib/data/academies";
import { pageMetadata } from "@/lib/seo/metadata";

// Static, prerendered hub — no login, no network call. Lists every
// practice set grouped by academy. See CLAUDE.md's middleware invariant:
// /practice is listed in PUBLIC_STATIC_PREFIXES for exactly this reason.
export const metadata = pageMetadata({
  title: "Free Practice Questions — No Login Required",
  description: "Original, free practice question sets for certifications and languages — Prometheus PCA, Argo CAPA, Docker DCA, RHCSA, TypeScript, Node.js, and home health coding. No login, no time limit.",
  path: "/practice",
});

export default function PracticeHubPage() {
  const byAcademy = new Map<string, typeof practiceSets>();
  for (const set of practiceSets) {
    if (!byAcademy.has(set.academy)) byAcademy.set(set.academy, []);
    byAcademy.get(set.academy)!.push(set);
  }

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "40px 24px 80px" }}>
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "20px", display: "flex", gap: "6px" }}>
        <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>›
        <span style={{ color: "var(--text-2)" }}>Practice</span>
      </nav>

      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(26px,3.5vw,38px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "10px", color: "var(--text-1)" }}>
        Free Practice Questions
      </h1>
      <p style={{ color: "var(--text-4)", fontSize: "15px", lineHeight: 1.7, marginBottom: "32px", maxWidth: "720px" }}>
        Original practice questions, written by SynfraCore — not real exam questions, not from any dump. No login, no time limit, no tracking: check an answer, see the explanation, move on.
      </p>

      {[...byAcademy.entries()].map(([academySlug, sets]) => {
        const academy = getAcademy(academySlug);
        return (
          <div key={academySlug} style={{ marginBottom: "32px" }}>
            <h2 style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-2)", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              {academy?.title ?? academySlug}
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "14px" }}>
              {sets.map((set) => (
                <Link
                  key={set.slug}
                  href={`/practice/${set.slug}`}
                  style={{
                    display: "block", padding: "18px 20px", borderRadius: "14px",
                    border: "1px solid var(--border)", background: "var(--bg-2)",
                    textDecoration: "none", color: "var(--text-1)",
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "6px" }}>{set.title}</div>
                  {/* A label, not a link: the whole card is already a link. */}
                  {set.premiumLabel && <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--amber-text)", marginBottom: "6px" }}>{premiumLabel().badge}</div>}
                  <div style={{ fontSize: "12px", color: "var(--text-4)" }}>{set.questions.length} free questions · {set.level}</div>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
