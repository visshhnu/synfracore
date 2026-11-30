"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Copy, RotateCcw, Settings2, Zap } from "lucide-react";
import type { InterviewQuestion, Level } from "@/lib/data/interview-bank/types";
import { renderInline } from "@/lib/interview/renderInline";

type SessionLevel = Level | "mixed";
type Screen = "start" | "question" | "results";
type Rating = 0 | 1 | 2;

const DEFAULT_LEVEL_LABELS: Record<SessionLevel, string> = { fresher: "Fresher", mid: "Mid-Level", senior: "Senior", mixed: "Mixed" };
const DEFAULT_LEVEL_SHORT: Record<SessionLevel, string> = { fresher: "Fresher", mid: "Mid", senior: "Senior", mixed: "Mixed" };
const LEVEL_ORDER: SessionLevel[] = ["fresher", "mid", "senior", "mixed"];
const SESSION_SIZE = 10;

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

// Fisher-Yates — called ONLY from handleStart (an event handler), never
// during render. Keeping it a plain, non-hook function here means there is
// no Math.random() anywhere in the render path, so the initial state (an
// empty session array) is deterministic and server/client markup for the
// start screen never mismatches on hydration.
function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function bestScoreKey(role: string, level: SessionLevel) {
  return `synfracore:interview:${role}:${level}:best`;
}

function readBestScore(role: string, level: SessionLevel): number | null {
  try {
    const stored = localStorage.getItem(bestScoreKey(role, level));
    if (stored === null) return null;
    const n = Number(stored);
    return Number.isNaN(n) ? null : n;
  } catch {
    return null;
  }
}

function writeBestScore(role: string, level: SessionLevel, value: number) {
  try {
    localStorage.setItem(bestScoreKey(role, level), String(value));
  } catch {
    // localStorage unavailable — this run's best just won't be remembered
  }
}

export default function PracticeClient({
  role,
  title,
  questions,
  levelLabels,
}: {
  role: string;
  title: string;
  questions: InterviewQuestion[];
  levelLabels?: Partial<Record<Level, string>>;
}) {
  // Merges a role's overrides (e.g. campus-placement's Easy/Medium/Hard)
  // over the Fresher/Mid-Level/Senior defaults — "mixed" is never
  // overridable since levelLabels is keyed by the underlying Level type,
  // which doesn't include it.
  const LEVEL_LABELS: Record<SessionLevel, string> = { ...DEFAULT_LEVEL_LABELS, ...levelLabels };
  const LEVEL_SHORT: Record<SessionLevel, string> = { ...DEFAULT_LEVEL_SHORT, ...levelLabels };

  const [screen, setScreen] = useState<Screen>("start");
  const [selectedLevel, setSelectedLevel] = useState<SessionLevel>("mixed");
  const [sessionLevel, setSessionLevel] = useState<SessionLevel>("mixed");
  const [session, setSession] = useState<InterviewQuestion[]>([]); // deterministic — stays [] until Start is clicked
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [ratings, setRatings] = useState<Record<string, Rating>>({});
  const [bestScores, setBestScores] = useState<Partial<Record<SessionLevel, number>>>({});
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");

  // Read-only load on mount, one key per level — each read is independently
  // try/catch'd inside readBestScore. If localStorage is unavailable
  // (private browsing, blocked site data, etc.) this just silently leaves
  // bestScores empty and no best-score UI renders for any level.
  useEffect(() => {
    const loaded: Partial<Record<SessionLevel, number>> = {};
    for (const level of LEVEL_ORDER) {
      const v = readBestScore(role, level);
      if (v !== null) loaded[level] = v;
    }
    setBestScores(loaded);
  }, [role]);

  function poolForLevel(level: SessionLevel): InterviewQuestion[] {
    return level === "mixed" ? questions : questions.filter((q) => q.level === level);
  }

  const selectedCount = poolForLevel(selectedLevel).length;
  const startCount = Math.min(SESSION_SIZE, selectedCount);

  function handleStart(level: SessionLevel) {
    const pool = poolForLevel(level);
    const picked = shuffle(pool).slice(0, SESSION_SIZE);
    setSessionLevel(level);
    setSession(picked);
    setIndex(0);
    setRevealed(false);
    setRatings({});
    setScreen("question");
    setCopyStatus("idle");
  }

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

  // Persist a new best for this specific level once results are showing —
  // read and write are each independently try/catch'd inside the helpers; a
  // failure here just means this run's score won't be remembered, not a
  // broken results screen.
  useEffect(() => {
    if (screen !== "results") return;
    const existing = readBestScore(role, sessionLevel);
    if (existing === null || pct > existing) {
      writeBestScore(role, sessionLevel, pct);
      setBestScores((prev) => ({ ...prev, [sessionLevel]: pct }));
    } else {
      setBestScores((prev) => ({ ...prev, [sessionLevel]: existing }));
    }
  }, [screen, pct, role, sessionLevel]);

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

  const shareText = `I scored ${pct}% on the SynfraCore ${title} mock interview (${LEVEL_LABELS[sessionLevel]}). Try it: https://synfracore.com/interview/${role}/practice`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareText);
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
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "24px", display: "flex", gap: "6px" }}>
        <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>›
        <Link href="/interview" style={{ color: "var(--text-4)", textDecoration: "none" }}>Interview</Link>›
        <Link href={`/interview/${role}`} style={{ color: "var(--text-4)", textDecoration: "none" }}>{title}</Link>›
        <span style={{ color: "var(--text-2)" }}>Practice</span>
      </nav>

      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(26px,4vw,38px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "24px" }}>
        Mock Interview: {title}
      </h1>

      {screen === "start" && (
        <div>
          <p style={{ color: "var(--text-4)", fontSize: "15px", lineHeight: 1.7, marginBottom: "24px" }}>
            Pick a level, then answer {SESSION_SIZE} random questions one at a time: think it through, reveal the model answer, then rate yourself.
          </p>
          {bestScores[selectedLevel] !== undefined && (
            <div style={{ marginBottom: "20px", fontSize: "13px", color: "var(--text-3)" }}>
              Best ({LEVEL_SHORT[selectedLevel]}): <strong style={{ color: "#3B82F6" }}>{bestScores[selectedLevel]}%</strong>
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "28px" }}>
            {LEVEL_ORDER.map((level) => {
              const count = poolForLevel(level).length;
              const selected = selectedLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSelectedLevel(level)}
                  style={{
                    textAlign: "left",
                    padding: "14px 18px",
                    borderRadius: "10px",
                    border: selected ? "1px solid #3B82F6" : "1px solid var(--border)",
                    background: selected ? "rgba(59,130,246,0.08)" : "var(--bg-1)",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                  aria-pressed={selected}
                >
                  <span style={{ fontWeight: 700, fontSize: "14px", color: "var(--text-1)" }}>{LEVEL_LABELS[level]}</span>
                  <span style={{ fontSize: "12px", color: "var(--text-4)" }}>
                    {count} question{count === 1 ? "" : "s"}
                    {count < SESSION_SIZE && count > 0 ? " — using all" : ""}
                  </span>
                </button>
              );
            })}
          </div>
          <button type="button" style={btnPrimary} onClick={() => handleStart(selectedLevel)} disabled={startCount === 0}>
            <Zap size={15} /> Start {startCount} question{startCount === 1 ? "" : "s"} <ArrowRight size={14} />
          </button>
        </div>
      )}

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
            <div style={{ color: "var(--text-4)", fontSize: "13px" }}>
              {session.length} questions · {LEVEL_LABELS[sessionLevel]}
              {bestScores[sessionLevel] !== undefined && <> · Best ({LEVEL_SHORT[sessionLevel]}): {bestScores[sessionLevel]}%</>}
            </div>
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
                value={shareText}
                onFocus={(e) => e.currentTarget.select()}
                style={{ width: "100%", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "8px", padding: "10px 12px", fontSize: "12px", color: "var(--text-3)", fontFamily: "'JetBrains Mono', monospace" }}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button type="button" style={btnPrimary} onClick={() => handleStart(sessionLevel)}>
              <RotateCcw size={14} /> Try again
            </button>
            <button type="button" style={btnSecondary} onClick={() => setScreen("start")}>
              <Settings2 size={14} /> Change level
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
