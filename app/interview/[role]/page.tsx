import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Mail, Map, Zap } from "lucide-react";
import { interviewRoles } from "@/lib/data/interview-bank";
import type { InterviewQuestion, Level, QuestionType } from "@/lib/data/interview-bank/types";
import { pageMetadata } from "@/lib/seo/metadata";
import { renderInline } from "@/lib/interview/renderInline";

type Props = { params: Promise<{ role: string }> };

const LEVEL_LABELS: Record<Level, string> = { fresher: "Fresher", mid: "Mid-Level", senior: "Senior" };
const LEVEL_ORDER: Level[] = ["fresher", "mid", "senior"];
const TYPE_LABELS: Record<QuestionType, string> = { concept: "Concepts", scenario: "Scenarios", task: "Hands-on tasks" };
const TYPE_ORDER: QuestionType[] = ["concept", "scenario", "task"];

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
    description: `${r.questions.length} ${r.title} interview questions with model answers, what interviewers look for, and linked lessons — fresher, mid-level, and senior.`,
    path: `/interview/${role}`,
  });
}

function groupByLevel(questions: InterviewQuestion[]): Record<Level, InterviewQuestion[]> {
  const grouped: Record<Level, InterviewQuestion[]> = { fresher: [], mid: [], senior: [] };
  for (const q of questions) grouped[q.level].push(q);
  return grouped;
}

export default async function InterviewRolePage({ params }: Props) {
  const { role } = await params;
  const r = interviewRoles[role];
  if (!r) notFound();

  const grouped = groupByLevel(r.questions);
  const levelLabel = (level: Level) => r.levelLabels?.[level] ?? LEVEL_LABELS[level];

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
      {r.disclaimer && (
        <p style={{ color: "var(--text-4)", fontSize: "13px", fontStyle: "italic", marginBottom: "16px" }}>{r.disclaimer}</p>
      )}
      <p style={{ color: "var(--text-4)", fontSize: "17px", lineHeight: 1.7, marginBottom: r.relatedLinks?.length ? "8px" : "24px" }}>{r.summary}</p>
      {r.relatedLinks && r.relatedLinks.length > 0 && (
        <p style={{ marginBottom: "24px", display: "flex", gap: "16px", flexWrap: "wrap" }}>
          {r.relatedLinks.map((link) => (
            <Link key={link.href} href={link.href} style={{ fontSize: "14px", color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}>
              Related: {link.label}
            </Link>
          ))}
        </p>
      )}

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px" }}>
        {LEVEL_ORDER.map((level) => (
          <span key={level} style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "20px", padding: "6px 14px", fontSize: "13px", color: "var(--text-3)", fontWeight: 600 }}>
            {grouped[level].length} {levelLabel(level)}
          </span>
        ))}
      </div>

      <div style={{ marginBottom: "32px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <Link
          href={`/interview/${role}/practice`}
          style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "linear-gradient(135deg, #3B82F6, #8B5CF6)", color: "#fff", padding: "12px 22px", borderRadius: "10px", fontSize: "14px", fontWeight: 700, textDecoration: "none" }}
        >
          <Zap size={15} /> Start mock interview <ArrowRight size={14} />
        </Link>
        {r.journey && r.journey.length > 0 && (
          <Link
            href={`/interview/${role}/journey`}
            style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "var(--bg-1)", border: "1px solid var(--border)", color: "var(--text-1)", padding: "12px 22px", borderRadius: "10px", fontSize: "14px", fontWeight: 700, textDecoration: "none" }}
          >
            <Map size={15} /> Your interview journey <ArrowRight size={14} />
          </Link>
        )}
        {role !== "hr-behavioural" && (
          <Link
            href="/interview/hr-behavioural"
            style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "var(--bg-1)", border: "1px solid var(--border)", color: "var(--text-1)", padding: "12px 22px", borderRadius: "10px", fontSize: "14px", fontWeight: 700, textDecoration: "none" }}
          >
            HR round <ArrowRight size={14} />
          </Link>
        )}
      </div>

      {r.rubric && r.rubric.length > 0 && (
        <section style={{ marginBottom: "48px" }}>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "20px", marginBottom: "16px" }}>
            How interviewers score you
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {r.rubric.map((dim) => (
              <div key={dim.dimension} style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px 20px" }}>
                <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "14px", color: "var(--text-1)", marginBottom: "10px" }}>
                  {dim.dimension}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "8px", fontSize: "13px", lineHeight: 1.6 }}>
                  <div style={{ color: "var(--text-4)" }}><strong style={{ color: "#EF4444" }}>1 —</strong> {renderInline(dim.one)}</div>
                  <div style={{ color: "var(--text-4)" }}><strong style={{ color: "#F59E0B" }}>3 —</strong> {renderInline(dim.three)}</div>
                  <div style={{ color: "var(--text-4)" }}><strong style={{ color: "#10B981" }}>5 —</strong> {renderInline(dim.five)}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CSS-only type filter — stays a static Server Component. Radio
          inputs double as the filter control; :has() on the root scopes
          which [data-qtype] cards are hidden, with no client JS involved. */}
      <style>{`
        .qtype-filter-root input[type="radio"] { position: absolute; opacity: 0; pointer-events: none; }
        .qtype-filter-root label.qtype-pill { cursor: pointer; }
        .qtype-filter-root:has(#f-concept:checked) [data-qtype]:not([data-qtype="concept"]) { display: none; }
        .qtype-filter-root:has(#f-scenario:checked) [data-qtype]:not([data-qtype="scenario"]) { display: none; }
        .qtype-filter-root:has(#f-task:checked) [data-qtype]:not([data-qtype="task"]) { display: none; }
        .qtype-filter-root:has(#f-concept:checked) label[for="f-concept"],
        .qtype-filter-root:has(#f-scenario:checked) label[for="f-scenario"],
        .qtype-filter-root:has(#f-task:checked) label[for="f-task"],
        .qtype-filter-root:has(#f-all:checked) label[for="f-all"] { background: #3B82F6; color: #fff; border-color: #3B82F6; }
      `}</style>
      <div className="qtype-filter-root">
        <input type="radio" name="qtype" id="f-all" defaultChecked />
        <input type="radio" name="qtype" id="f-concept" />
        <input type="radio" name="qtype" id="f-scenario" />
        <input type="radio" name="qtype" id="f-task" />
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "32px" }}>
          <label htmlFor="f-all" className="qtype-pill" style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "20px", padding: "6px 14px", fontSize: "13px", fontWeight: 600, color: "var(--text-3)" }}>All</label>
          {TYPE_ORDER.map((t) => (
            <label key={t} htmlFor={`f-${t}`} className="qtype-pill" style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "20px", padding: "6px 14px", fontSize: "13px", fontWeight: 600, color: "var(--text-3)" }}>
              {TYPE_LABELS[t]}
            </label>
          ))}
        </div>

        <div>
          {LEVEL_ORDER.map((level) =>
            grouped[level].length === 0 ? null : (
              <section key={level} style={{ marginBottom: "48px" }}>
                <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "20px", marginBottom: "20px" }}>
                  {levelLabel(level)}
                </h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {grouped[level].map((q) => (
                    <details key={q.id} id={q.id} data-qtype={q.type ?? "concept"} style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px 20px" }}>
                      <summary style={{ cursor: "pointer", fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "15px", color: "var(--text-1)" }}>
                        {renderInline(q.question)}
                      </summary>
                      <div style={{ marginTop: "16px", color: "var(--text-3)", fontSize: "14px", lineHeight: 1.7 }}>
                        {renderInline(q.answer)}
                      </div>
                      {q.code && (
                        <pre style={{ marginTop: "14px", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "10px", padding: "14px 16px", fontSize: "12.5px", lineHeight: 1.6, whiteSpace: "pre-wrap", overflowWrap: "anywhere", overflowX: "auto", color: "var(--text-2)", fontFamily: "'JetBrains Mono', monospace" }}>
                          {q.code}
                        </pre>
                      )}
                      {q.steps && q.steps.length > 0 && (
                        <ol style={{ marginTop: "14px", paddingLeft: "22px", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "10px", padding: "14px 16px 14px 36px", fontSize: "13px", lineHeight: 1.7, color: "var(--text-2)" }}>
                          {q.steps.map((step, i) => (
                            <li key={i}>{renderInline(step)}</li>
                          ))}
                        </ol>
                      )}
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
                      {q.redFlags && q.redFlags.length > 0 && (
                        <div style={{ marginTop: "14px" }}>
                          <div style={{ fontSize: "12px", fontWeight: 700, color: "#EF4444", textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: "8px" }}>
                            Red flags interviewers notice
                          </div>
                          <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-3)", fontSize: "13px", lineHeight: 1.7 }}>
                            {q.redFlags.map((item, i) => (
                              <li key={i}>{renderInline(item)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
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
      </div>

      <div style={{ marginTop: "40px", paddingTop: "24px", borderTop: "1px solid var(--border)" }}>
        <a
          href={`mailto:hello@synfracore.com?subject=${encodeURIComponent(`${r.title} interview question we don't cover`)}`}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "var(--text-4)", fontSize: "13px", fontWeight: 600, textDecoration: "none" }}
        >
          <Mail size={13} /> Asked something we don&rsquo;t cover? Tell us
        </a>
      </div>
    </div>
  );
}
