import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPaperBySlug, getLatestInProgressAttempt, getLatestSubmittedAttempt } from "@/lib/supabase/questionBank";
import AttemptStatusButtons from "@/components/question-bank/AttemptStatusButtons";
import PremiumBadge from "@/components/question-bank/PremiumBadge";
import PremiumSignInPrompt from "@/components/question-bank/PremiumSignInPrompt";
import { premiumLabel, PREMIUM_INFO_PATH } from "@/lib/billing/config";

type Props = { params: Promise<{ paperSlug: string }>; searchParams: Promise<{ error?: string; locked?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { paperSlug } = await params;
  const supabase = createSupabaseServerClient();
  const paper = await getPaperBySlug(supabase, paperSlug);
  if (!paper) return { title: "Practice Paper" };
  return {
    title: paper.title,
    description: `${paper.question_count}-question practice exam — ${paper.focus_tags.join(", ")}.`,
    alternates: { canonical: `https://synfracore.com/question-bank/${paperSlug}` },
  };
}

// Public landing page — full description visible and the "Start" control
// clickable regardless of auth state (no separate signed-out branch here);
// StartButton's own /api/question-bank/start call handles the sign-in
// redirect if needed. Shows "Continue attempt" / "View last results" for a
// signed-in user who already has attempt history for this paper.
export default async function PaperLandingPage({ params, searchParams }: Props) {
  const { paperSlug } = await params;
  const { error, locked } = await searchParams;

  const supabase = createSupabaseServerClient();
  const paper = await getPaperBySlug(supabase, paperSlug);
  if (!paper) notFound();

  // auth() only reads the session token already on the request, unlike
  // currentUser() (a Clerk Backend API call) — this page only ever needs
  // the user id, never name/email/any other profile field. Degrade to
  // "signed out" on any failure so a thrown auth() can't 500 this public
  // page — same behavior as the currentUser().catch(() => null) it replaces.
  let userId: string | null = null;
  try {
    const result = await auth();
    userId = result.userId;
  } catch (err) {
    console.error(`auth() failed on /question-bank/${paperSlug} — rendering as signed-out:`, err);
  }

  const [inProgress, lastSubmitted] = userId
    ? await Promise.all([
        getLatestInProgressAttempt(supabase, userId, paper.id),
        getLatestSubmittedAttempt(supabase, userId, paper.id),
      ])
    : [null, null];

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto", padding: "40px 24px" }}>
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "24px", display: "flex", gap: "6px" }}>
        <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>›
        <Link prefetch={false} href={`/question-bank?examType=${paper.exam_type}`} style={{ color: "var(--text-4)", textDecoration: "none" }}>Question Bank</Link>›
        <span style={{ color: "var(--text-2)" }}>{paper.title}</span>
      </nav>

      <div style={{ padding: "32px", borderRadius: "14px", border: "1px solid var(--border)", background: "var(--bg-1)" }}>
        <div style={{ marginBottom: "14px" }}>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "24px", fontWeight: 800 }}>{paper.title}</h1>
        </div>

        {paper.is_premium && (
          <div style={{ marginBottom: "14px" }}>
            <PremiumBadge size="md" />
          </div>
        )}

        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "16px" }}>
          {paper.focus_tags.map((tag) => (
            <span key={tag} style={{ fontSize: "11px", padding: "3px 10px", borderRadius: "20px", background: "var(--bg-2)", color: "var(--text-4)" }}>{tag}</span>
          ))}
        </div>

        <p style={{ color: "var(--text-3)", fontSize: "14px", marginBottom: "24px" }}>
          {paper.question_count} questions · {paper.difficulty} difficulty · questions and options are shuffled per attempt.
        </p>

        {/* CC-TASK-P1: wording only — access is unchanged. premiumLabel()
            follows the launch-period flag in lib/billing/config.ts. */}
        {paper.is_premium && (
          <p style={{ color: "var(--text-3)", fontSize: "13px", lineHeight: 1.7, marginBottom: "16px", padding: "10px 14px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--bg-2)" }}>
            {premiumLabel().note}{" "}
            <Link href={PREMIUM_INFO_PATH} prefetch={false} style={{ color: "var(--text-1)", textDecoration: "underline" }}>What is Premium?</Link>
          </p>
        )}
        {paper.is_premium && <PremiumSignInPrompt initialSignedIn={!!userId} />}

        {error === "1" && (
          <p style={{ fontSize: "13px", color: "#F87171", marginBottom: "16px" }}>⚠️ Something went wrong starting your attempt — please try again.</p>
        )}
        {locked === "1" && (
          // Only reachable once the launch period is over (the start route sends
          // ?locked=1 when hasActivePremiumAccess() is false). It cannot appear
          // today, so it always uses the "payments are live" wording.
          <p style={{ fontSize: "13px", color: "var(--amber-text)", marginBottom: "16px" }}>{premiumLabel(false).note}</p>
        )}

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
          <AttemptStatusButtons paperSlug={paperSlug} initial={{ inProgress, lastSubmitted }} />
        </div>
      </div>
    </div>
  );
}
