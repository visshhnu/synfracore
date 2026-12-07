import Link from "next/link";
export const metadata = { title: "Careers", description: "Join SynfraCore and help build the future of tech education in India." };
export default function CareersPage() {
  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "56px 24px" }}>
      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "16px" }}>Work at SynfraCore</h1>
      <p style={{ color: "var(--text-4)", fontSize: "17px", lineHeight: 1.7, marginBottom: "48px" }}>Help us build free, practical learning for tech, exams and job skills in India. We believe learning should be practical, accessible, and career-focused.</p>
      <div style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "16px", padding: "32px", textAlign: "center" }}>
        <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "18px", marginBottom: "8px" }}>We&apos;re not hiring right now</h3>
        <p style={{ color: "var(--text-4)", fontSize: "14px" }}>Follow SynfraCore on LinkedIn/Telegram for future openings.</p>
      </div>
    </div>
  );
}
