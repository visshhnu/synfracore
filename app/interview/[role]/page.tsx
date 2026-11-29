import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, BookOpen } from "lucide-react";
import { interviewRoles } from "@/lib/data/interview-bank";
import type { InterviewQuestion, Level } from "@/lib/data/interview-bank/types";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ role: string }> };

const LEVEL_LABELS: Record<Level, string> = { fresher: "Fresher", mid: "Mid-Level", senior: "Senior" };
const LEVEL_ORDER: Level[] = ["fresher", "mid", "senior"];

// Prerendered at build time, same as every other public catalog page — see
// CLAUDE.md's "Deploying to production" section. No auth()/headers()/
// cookies() anywhere in this file; the role data is static, imported
// server-side from lib/data/interview-bank.
export function generateStaticParams() {
  return Object.keys(interviewRoles).map((role) => ({ role }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { role } = await params;
  const r = interviewRoles[role];
  if (!r) return pageMetadata({ title: "Interview Questions", description: "Role not found.", path: `/interview/${role}` });
  return pageMetadata({
    title: `${r.title} Interview Questions — Fresher to Senior`,
    description: `${r.questions.length}+ ${r.title} interview questions with model answers, what interviewers look for, and linked lessons — fresher, mid-level, and senior.`,
    path: `/interview/${role}`,
  });
}

function groupByLevel(questions: InterviewQuestion[]): Record<Level, InterviewQuestion[]> {
  const grouped: Record<Level, InterviewQuestion[]> = { fresher: [], mid: [], senior: [] };
  for (const q of questions) grouped[q.level].push(q);
  return grouped;
}

// Server-safe inline-code rendering for plain strings that use backtick
// spans (` `terraform apply` `, ` `kubectl describe pod` `, etc.) without
// pulling in a markdown library or dangerouslySetInnerHTML — this content
// is our own authored data (lib/data/interview-bank), not user input, but
// there's no reason to render it as raw HTML when a plain split/wrap is
// enough. Splitting on "`" alternates plain text and code: even indices are
// plain, odd indices are what was between a pair of backticks.
function renderInline(text: string) {
  return text.split("`").map((segment, i) =>
    i % 2 === 1 ? (
      <code
        key={i}
        style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.92em", background: "var(--bg-2)", padding: "1px 5px", borderRadius: "4px" }}
      >
        {segment}
      </code>
    ) : (
      <span key={i}>{segment}</span>
    )
  );
}

export default async function InterviewRolePage({ params }: Props) {
  const { role } = await params;
  const r = interviewRoles[role];
  if (!r) notFound();

  const grouped = groupByLevel(r.questions);

  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "56px 24px" }}>
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "24px", display: "flex", gap: "6px" }}>
        <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>›
        <Link href="/interview" style={{ color: "var(--text-4)", textDecoration: "none" }}>Interview</Link>›
        <span style={{ color: "var(--text-2)" }}>{r.title}</span>
      </nav>

      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "16px" }}>
        {r.title} Interview Questions
      </h1>
      <p style={{ color: "var(--text-4)", fontSize: "17px", lineHeight: 1.7, marginBottom: "24px" }}>{r.summary}</p>

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "48px" }}>
        {LEVEL_ORDER.map((level) => (
          <span key={level} style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "20px", padding: "6px 14px", fontSize: "13px", color: "var(--text-3)", fontWeight: 600 }}>
            {grouped[level].length} {LEVEL_LABELS[level]}
          </span>
        ))}
      </div>

      {LEVEL_ORDER.map((level) =>
        grouped[level].length === 0 ? null : (
          <section key={level} style={{ marginBottom: "48px" }}>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "20px", marginBottom: "20px" }}>
              {LEVEL_LABELS[level]}
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {grouped[level].map((q) => (
                <details key={q.id} id={q.id} style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px 20px" }}>
                  <summary style={{ cursor: "pointer", fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "15px", color: "var(--text-1)" }}>
                    {renderInline(q.question)}
                  </summary>
                  <div style={{ marginTop: "16px", color: "var(--text-3)", fontSize: "14px", lineHeight: 1.7 }}>
                    {renderInline(q.answer)}
                  </div>
                  <div style={{ marginTop: "16px" }}>
                    <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-4)", textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: "8px" }}>
                      What interviewers look for
                    </div>
                    <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-3)", fontSize: "13px", lineHeight: 1.7 }}>
                      {q.lookFor.map((item, i) => (
                        <li key={i}>{renderInline(item)}</li>
                      ))}
                    </ul>
                  </div>
                  {q.followUp && (
                    <div style={{ marginTop: "14px", fontSize: "13px", color: "var(--text-4)" }}>
                      <strong style={{ color: "var(--text-3)" }}>Likely follow-up:</strong> {renderInline(q.followUp)}
                    </div>
                  )}
                  <div style={{ marginTop: "16px" }}>
                    <Link
                      href={`/academies/${q.lesson.academy}/${q.lesson.technology}/${q.lesson.section}`}
                      style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#3B82F6", fontSize: "13px", fontWeight: 700, textDecoration: "none" }}
                    >
                      <BookOpen size={13} /> Study this <ArrowRight size={12} />
                    </Link>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )
      )}
    </div>
  );
}
