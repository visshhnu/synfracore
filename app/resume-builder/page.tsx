import Link from "next/link";
import { pageMetadata } from "@/lib/seo/metadata";
import ResumeBuilderClient from "@/components/resume-builder/ResumeBuilderClient";

// Static, prerendered shell (IP-7 Part F) — same convention as every other
// public catalog page (see CLAUDE.md's "Deploying to production" section).
// All real work happens client-side in ResumeBuilderClient: no AI call, no
// network request, nothing server-rendered that depends on a request.
export const metadata = pageMetadata({
  title: "Standard Resume Builder — Free, No AI, Nothing Uploaded",
  description: "Build an ATS-safe resume with sample starters for every role, a rule-based paste importer, a two-layer JD keyword check, and PDF/DOCX/TXT/JSON export — entirely in your browser, nothing sent anywhere.",
  path: "/resume-builder",
});

export default function ResumeBuilderPage() {
  return (
    <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "40px 24px 80px" }}>
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "20px", display: "flex", gap: "6px" }}>
        <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>›
        <span style={{ color: "var(--text-2)" }}>Resume Builder</span>
      </nav>
      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(26px,3.5vw,38px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "10px" }}>
        Standard Resume Builder
      </h1>
      <p style={{ color: "var(--text-4)", fontSize: "15px", lineHeight: 1.7, marginBottom: "28px", maxWidth: "720px" }}>
        No AI, no network calls, nothing uploaded — every step below runs in your browser and autosaves to this browser&rsquo;s local storage only. Start from a role sample or paste an existing resume, check it against a job description, and export to PDF, DOCX, TXT, or JSON.
      </p>
      <ResumeBuilderClient />
    </div>
  );
}
