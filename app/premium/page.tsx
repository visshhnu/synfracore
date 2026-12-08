import Link from "next/link";
import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { getSeoOverride } from "@/lib/data/seoOverrides";
import { pageMetadata } from "@/lib/seo/metadata";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { getPaperCatalog } from "@/lib/supabase/questionBank";
import { examTypeGroupMap } from "@/lib/data/navigation";
import { PREMIUM_FREE_DURING_LAUNCH, premiumLabel } from "@/lib/billing/config";
import { NewsletterSignup } from "@/components/growth/NewsletterSignup";

// CC-TASK-P1 Part 3 — what Premium is, and that it is free during launch.
//
// Static: prerendered at build time. It never calls auth()/headers()/
// cookies(), so it is listed in PUBLIC_STATIC_PREFIXES in proxy.ts. The one
// data read uses the anonymous Supabase client (lib/supabase/public.ts —
// no Clerk token, no request-bound API), the same way the academy pages do.
//
// The premium-paper count is therefore "as of the last build", not
// per-request: it refreshes on every deploy. Papers are only ever added
// through the authoring pipeline (docs/OPERATIONAL-GUIDE.md Section 6),
// which ends in a deploy, so the two stay in step.
//
// Only catalogue metadata is read (getPaperCatalog: title, exam_type,
// is_premium …) — never questions, options or answers.
//
// The wording below describes the launch period. When
// PREMIUM_FREE_DURING_LAUNCH is set to false this page must be rewritten.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  const override = getSeoOverride("/premium");
  return pageMetadata({
    title: override?.title ?? "Premium Practice",
    description: override?.description ?? "What SynfraCore Premium is, what is free, and what is planned.",
    path: "/premium",
  });
}

const FREE_FOREVER: { name: string; href: string }[] = [
  { name: "All lessons", href: "/academies" },
  { name: "Roadmaps", href: "/roadmaps" },
  { name: "Daily 5", href: "/daily" },
  { name: "Practice sets", href: "/practice" },
  { name: "Practice EMR (the current cases)", href: "/emr-practice" },
  { name: "The resume builder", href: "/resume-builder" },
  { name: "Interview Q&A", href: "/interview" },
];

const PLANNED = [
  "Full-length timed mock tests with section-wise scores",
  "Advanced Practice EMR cases and an OASIS review module",
  "An MIS Excel/SQL task desk",
  "Detailed PYQ explanations",
  "Downloadable revision notes",
];

const h2: CSSProperties = { fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "20px", fontWeight: 800, color: "var(--text-1)", margin: "0 0 10px" };
const p: CSSProperties = { color: "var(--text-2)", fontSize: "15px", lineHeight: 1.8, margin: "0 0 12px" };
const ul: CSSProperties = { color: "var(--text-2)", fontSize: "15px", lineHeight: 1.9, margin: "0 0 12px", paddingLeft: "22px" };
const link: CSSProperties = { color: "var(--text-1)", textDecoration: "underline", textUnderlineOffset: "2px" };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "14px", padding: "24px 26px", marginBottom: "18px" }}>
      <h2 style={h2}>{title}</h2>
      {children}
    </section>
  );
}

export default async function PremiumPage() {
  const papers = await getPaperCatalog(createSupabasePublicClient());
  const premiumPapers = papers.filter((paper) => paper.is_premium);
  const premiumCount = premiumPapers.length;

  // Exam types that have at least one premium paper, in the same order the
  // question bank lists them. Labels come from examTypeGroupMap — nothing
  // beyond what /question-bank already shows publicly.
  const premiumExamTypes = new Set(premiumPapers.map((paper) => paper.exam_type));
  const examLabels = Object.keys(examTypeGroupMap)
    // Owner decision (P1 follow-up): BCHHC exam types are not named in
    // this list. Their papers still count in the total above.
    .filter((examType) => premiumExamTypes.has(examType) && !examType.toLowerCase().startsWith("bchhc"))
    .map((examType) => examTypeGroupMap[examType].label);

  const label = premiumLabel();

  return (
    <div style={{ maxWidth: "820px", margin: "0 auto", padding: "48px 24px 64px" }}>
      <nav style={{ fontSize: "12px", color: "var(--text-3)", marginBottom: "20px", display: "flex", gap: "6px" }}>
        <Link href="/" style={{ color: "var(--text-3)", textDecoration: "none" }}>Home</Link>›
        <span style={{ color: "var(--text-2)" }}>Premium</span>
      </nav>

      <div style={{ display: "inline-block", fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "20px", background: "rgba(245,158,11,0.12)", color: "var(--amber-text)", marginBottom: "14px" }}>
        {label.badge}
      </div>
      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(28px,4vw,40px)", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--text-1)", margin: "0 0 14px" }}>
        {PREMIUM_FREE_DURING_LAUNCH ? "Premium practice papers — free during launch" : "Premium practice papers"}
      </h1>
      <p style={{ ...p, fontSize: "17px", marginBottom: "28px" }}>{label.note}</p>

      <Section title="What is free forever">
        <p style={p}>These are free now and will stay free. Most of them need no account.</p>
        <ul style={ul}>
          {FREE_FOREVER.map((item) => (
            <li key={item.href}><Link href={item.href} prefetch={false} style={link}>{item.name}</Link></li>
          ))}
        </ul>
      </Section>

      <Section title="What is Premium (free during launch)">
        <p style={p}>
          Premium is the set of full practice papers in our question bank that are marked Premium.
          {premiumCount > 0 ? (
            <> Right now that is <strong>{premiumCount} paper{premiumCount === 1 ? "" : "s"}</strong>.</>
          ) : (
            <> You can see which papers are marked Premium in the question bank.</>
          )}
          {" "}Each one has shuffled questions, a score at the end and an explanation for every answer.
        </p>
        {examLabels.length > 0 && (
          <>
            <p style={{ ...p, marginBottom: "6px" }}>Exams with Premium papers today:</p>
            <ul style={ul}>
              {examLabels.map((examLabel) => <li key={examLabel}>{examLabel}</li>)}
            </ul>
          </>
        )}
        <p style={p}>
          During our launch period these papers cost nothing. You only need to sign in, and signing in is free.
        </p>
        <Link href="/question-bank" prefetch={false} className="btn-primary">Open the question bank</Link>
      </Section>

      <Section title="Coming to Premium">
        <p style={p}>These are planned. They are not built yet, and we have no dates to promise.</p>
        <ul style={ul}>
          {PLANNED.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </Section>

      <Section title="Why free now?">
        <p style={{ ...p, marginBottom: 0 }}>
          We&apos;re in our launch period. We want learners to use it, tell us what helps, and help us improve it.
          When paid plans start, we&apos;ll announce it here first. Nothing you&apos;ve already done will be lost.
        </p>
      </Section>

      <Section title="Tell me when Premium plans start">
        <p style={p}>
          Enter your email and we&apos;ll add you to our Weekly Digest. That is where we will announce paid plans, as well as on this page.
          It is the same weekly email everyone gets, not a separate list.
        </p>
        <NewsletterSignup variant="compact" context="premium-plans" />
        <p style={{ color: "var(--text-3)", fontSize: "13px", lineHeight: 1.7, margin: "12px 0 0" }}>
          You can leave at any time. See <Link href="/unsubscribe" prefetch={false} style={link}>how to unsubscribe</Link> and
          our <Link href="/privacy" prefetch={false} style={link}>Privacy Policy</Link>.
        </p>
      </Section>

      <p style={{ color: "var(--text-3)", fontSize: "13px", lineHeight: 1.7, margin: "20px 0 0" }}>
        See also <Link href="/terms" prefetch={false} style={link}>Terms of Service</Link> and{" "}
        <Link href="/about" prefetch={false} style={link}>how our content is made and checked</Link>.
      </p>
    </div>
  );
}
