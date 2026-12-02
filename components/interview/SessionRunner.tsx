"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Copy, RotateCcw } from "lucide-react";
import type { InterviewQuestion } from "@/lib/data/interview-bank/types";
import { renderInline } from "@/lib/interview/renderInline";

type Screen = "question" | "results";
type Rating = 0 | 1 | 2;

// "devops" -> "Devops" isn't desired for multi-word slugs like
// "github-actions" -> "Github Actions" / "real-world-scenarios" ->
// "Real World Scenarios" — title-case each hyphen-separated word.
function titleCaseSlug(slug: string): string {
  return slug
    .split("-")
    .map((word) => (word.length === 0 ? word : word[0].toUpperCase() + word.slice(1)))
    .join(" ");
}

function lessonLabel(lesson: { technology: string; section: string }): string {
  return `${titleCaseSlug(lesson.technology)} · ${titleCaseSlug(lesson.section)}`;
}

export interface SessionRunnerProps {
  /** The fixed set of questions for this run — SessionRunner doesn't shuffle or filter it itself. */
  session: InterviewQuestion[];
  breadcrumb: ReactNode;
  heading: ReactNode;
  /** Renders the context line under the big percentage on the results screen (e.g. "10 questions · Mid-Level · Best (Mid): 80%"). */
  scoreMeta: (pct: number) => ReactNode;
  shareText: (pct: number) => string;
  /** Called when "Try again" is clicked; returns the next session to run (a fresh shuffle, or a newly matched set). */
  onRestart: () => InterviewQuestion[];
  /** The role-practice page uses this for "Change level"; the JD match page uses it for "Back to analysis". */
  secondaryAction: { label: string; icon: ReactNode; onClick: () => void };
  /** Fired once, the first time the results screen for a given run is shown — role practice uses this to persist a best score. JD match doesn't pass it. */
  onResultsShown?: (pct: number) => void;
}

export default function SessionRunner({
  session: initialSession,
  breadcrumb,
  heading,
  scoreMeta,
  shareText,
  onRestart,
  secondaryAction,
  onResultsShown,
}: SessionRunnerProps) {
  const [session, setSession] = useState<InterviewQuestion[]>(initialSession);
  const [screen, setScreen] = useState<Screen>("question");
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [ratings, setRatings] = useState<Record<string, Rating>>({});
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const reportedForRef = useRef<InterviewQuestion[] | null>(null);

  function handleReveal() {
    setRevealed(true);
  }

  function handleRate(rating: Rating) {
    const q = session[index];
    const nextRatings = { ...ratings, [q.id]: rating };
    setRatings(nextRatings);
    if (index + 1 < session.length) {
      setIndex(index + 1);
      setRevealed(false);
    } else {
      setScreen("results");
    }
  }

  const pct = useMemo(() => {
    if (session.length === 0) return 0;
    const sum = session.reduce((s, q) => s + (ratings[q.id] ?? 0), 0);
    return Math.round((sum / (2 * session.length)) * 100);
  }, [session, ratings]);

  // Reports the final score exactly once per run — comparing the session
  // reference (not a boolean flag) means a genuine restart with a new
  // session array correctly reports again, without needing a key reset.
  // A ref, not state, tracks this: the comparison only gates a side effect
  // (an external callback, possibly writing to localStorage), so it has
  // no business being part of render output.
  useEffect(() => {
    if (screen !== "results" || !onResultsShown) return;
    if (reportedForRef.current === session) return;
    reportedForRef.current = session;
    onResultsShown(pct);
  }, [screen, session, pct, onResultsShown]);

  const topicStats = useMemo(() => {
    const map = new Map<string, { sum: number; max: number }>();
    for (const q of session) {
      const rating = ratings[q.id] ?? 0;
      const entry = map.get(q.topic) ?? { sum: 0, max: 0 };
      entry.sum += rating;
      entry.max += 2;
      map.set(q.topic, entry);
    }
    return map;
  }, [session, ratings]);

  // Map<topic, Map<href, label>> — the inner Map dedupes by href (several
  // questions in the same topic can point at the same lesson) while still
  // keeping each href's own display label.
  const focusTopics = useMemo(() => {
    const map = new Map<string, Map<string, string>>();
    for (const q of session) {
      const rating = ratings[q.id] ?? 0;
      if (rating < 2) {
        const href = `/academies/${q.lesson.academy}/${q.lesson.technology}/${q.lesson.section}`;
        if (!map.has(q.topic)) map.set(q.topic, new Map());
        map.get(q.topic)!.set(href, lessonLabel(q.lesson));
      }
    }
    return map;
  }, [session, ratings]);

  function handleRestart() {
    const next = onRestart();
    setSession(next);
    setIndex(0);
    setRevealed(false);
    setRatings({});
    setScreen("question");
    setCopyStatus("idle");
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareText(pct));
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  const cardStyle: CSSProperties = { background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "14px", padding: "20px" };
  const btnPrimary: CSSProperties = { display: "inline-flex", alignItems: "center", gap: "8px", background: "linear-gradient(135deg, #3B82F6, #8B5CF6)", color: "#fff", padding: "12px 22px", borderRadius: "10px", fontSize: "14px", fontWeight: 700, border: "none", cursor: "pointer" };
  const btnSecondary: CSSProperties = { display: "inline-flex", alignItems: "center", gap: "8px", background: "var(--bg-2)", color: "var(--text-2)", padding: "12px 22px", borderRadius: "10px", fontSize: "14px", fontWeight: 700, border: "1px solid var(--border)", cursor: "pointer" };

  return (
    <div style={{ maxWidth: "720px", margin: "0 auto", padding: "56px 24px" }}>
      {breadcrumb}
      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(26px,4vw,38px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "24px" }}>
        {heading}
      </h1>

      {screen === "question" && session.length > 0 && (
        <div aria-live="polite">
          <div style={{ fontSize: "13px", color: "var(--text-4)", fontWeight: 600, marginBottom: "16px" }}>
            Question {index + 1} of {session.length}
          </div>
          <div style={cardStyle}>
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "16px", color: "var(--text-1)", marginBottom: "16px" }}>
              {renderInline(session[index].question)}
            </div>

            {!revealed && (
              <button type="button" style={btnPrimary} onClick={handleReveal}>
                Show model answer
              </button>
            )}

            {revealed && (
              <div>
                <div style={{ color: "var(--text-3)", fontSize: "14px", lineHeight: 1.7, marginBottom: "16px" }}>
                  {renderInline(session[index].answer)}
                </div>
                {session[index].code && (
                  <pre style={{ marginBottom: "16px", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "10px", padding: "14px 16px", fontSize: "12.5px", lineHeight: 1.6, whiteSpace: "pre-wrap", overflowWrap: "anywhere", overflowX: "auto", color: "var(--text-2)", fontFamily: "'JetBrains Mono', monospace" }}>
                    {session[index].code}
                  </pre>
                )}
                {session[index].steps && session[index].steps.length > 0 && (
                  <ol style={{ marginBottom: "16px", paddingLeft: "22px", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "10px", padding: "14px 16px 14px 36px", fontSize: "13px", lineHeight: 1.7, color: "var(--text-2)" }}>
                    {session[index].steps!.map((step, i) => (
                      <li key={i}>{renderInline(step)}</li>
                    ))}
                  </ol>
                )}
                <div style={{ marginBottom: "16px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-4)", textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: "8px" }}>
                    What interviewers look for
                  </div>
                  <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-3)", fontSize: "13px", lineHeight: 1.7 }}>
                    {session[index].lookFor.map((item, i) => (
                      <li key={i}>{renderInline(item)}</li>
                    ))}
                  </ul>
                </div>
                {session[index].redFlags && session[index].redFlags!.length > 0 && (
                  <div style={{ marginBottom: "16px" }}>
                    <div style={{ fontSize: "12px", fontWeight: 700, color: "#EF4444", textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: "8px" }}>
                      Red flags interviewers notice
                    </div>
                    <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-3)", fontSize: "13px", lineHeight: 1.7 }}>
                      {session[index].redFlags!.map((item, i) => (
                        <li key={i}>{renderInline(item)}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {session[index].followUp && (
                  <div style={{ marginBottom: "20px", fontSize: "13px", color: "var(--text-4)" }}>
                    <strong style={{ color: "var(--text-3)" }}>Likely follow-up:</strong> {renderInline(session[index].followUp as string)}
                  </div>
                )}
                <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-4)", marginBottom: "10px" }}>How did you do?</div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <button type="button" style={{ ...btnPrimary, background: "#10B981" }} onClick={() => handleRate(2)}>
                    Nailed it
                  </button>
                  <button type="button" style={{ ...btnPrimary, background: "#F59E0B" }} onClick={() => handleRate(1)}>
                    Partly
                  </button>
                  <button type="button" style={{ ...btnPrimary, background: "#EF4444" }} onClick={() => handleRate(0)}>
                    Missed
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {screen === "results" && (
        <div>
          <div style={{ ...cardStyle, textAlign: "center", marginBottom: "24px" }}>
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: "40px", color: "#3B82F6", marginBottom: "6px" }}>{pct}%</div>
            <div style={{ color: "var(--text-4)", fontSize: "13px" }}>{scoreMeta(pct)}</div>
          </div>

          <div style={{ ...cardStyle, marginBottom: "24px" }}>
            <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--text-1)", marginBottom: "14px" }}>By topic</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {[...topicStats.entries()].map(([topic, stat]) => (
                <div key={topic} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span style={{ color: "var(--text-3)" }}>{topic}</span>
                  <span style={{ color: "var(--text-4)" }}>{stat.sum}/{stat.max}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...cardStyle, marginBottom: "24px" }}>
            <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--text-1)", marginBottom: "14px" }}>Focus next</div>
            {focusTopics.size === 0 ? (
              <p style={{ color: "var(--text-4)", fontSize: "13px" }}>Nothing to flag — every topic was rated &ldquo;Nailed it&rdquo;.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {[...focusTopics.entries()].map(([topic, lessons]) => (
                  <div key={topic}>
                    <div style={{ fontWeight: 600, fontSize: "13px", color: "var(--text-2)", marginBottom: "6px" }}>{topic}</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      {[...lessons.entries()].map(([href, label]) => (
                        <Link key={href} href={href} style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#3B82F6", fontSize: "13px", fontWeight: 600, textDecoration: "none" }}>
                          <BookOpen size={12} /> {label} <ArrowRight size={11} />
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ ...cardStyle, marginBottom: "24px" }}>
            <button type="button" style={btnSecondary} onClick={handleCopy}>
              <Copy size={14} /> Copy my result
            </button>
            {copyStatus !== "idle" && (
              <div style={{ marginTop: "10px", fontSize: "12px", color: copyStatus === "copied" ? "#10B981" : "#EF4444" }}>
                {copyStatus === "copied" ? "Copied" : "Copy failed — select the text"}
              </div>
            )}
            <div style={{ marginTop: "10px" }}>
              <input
                readOnly
                value={shareText(pct)}
                onFocus={(e) => e.currentTarget.select()}
                style={{ width: "100%", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "8px", padding: "10px 12px", fontSize: "12px", color: "var(--text-3)", fontFamily: "'JetBrains Mono', monospace" }}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button type="button" style={btnPrimary} onClick={handleRestart}>
              <RotateCcw size={14} /> Try again
            </button>
            <button type="button" style={btnSecondary} onClick={secondaryAction.onClick}>
              {secondaryAction.icon} {secondaryAction.label}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
