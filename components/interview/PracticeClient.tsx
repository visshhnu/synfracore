"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Settings2, Zap } from "lucide-react";
import type { InterviewQuestion, Level } from "@/lib/data/interview-bank/types";
import SessionRunner from "./SessionRunner";
import { useSaveProgress } from "@/lib/progress/useSaveProgress";

type SessionLevel = Level | "mixed";

const DEFAULT_LEVEL_LABELS: Record<SessionLevel, string> = { fresher: "Fresher", mid: "Mid-Level", senior: "Senior", mixed: "Mixed" };
const DEFAULT_LEVEL_SHORT: Record<SessionLevel, string> = { fresher: "Fresher", mid: "Mid", senior: "Senior", mixed: "Mixed" };
const LEVEL_ORDER: SessionLevel[] = ["fresher", "mid", "senior", "mixed"];
const SESSION_SIZE = 10;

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

  const saveProgress = useSaveProgress();
  const [started, setStarted] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<SessionLevel>("mixed");
  const [sessionLevel, setSessionLevel] = useState<SessionLevel>("mixed");
  const [session, setSession] = useState<InterviewQuestion[]>([]);
  const [bestScores, setBestScores] = useState<Partial<Record<SessionLevel, number>>>({});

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

  function buildRun(level: SessionLevel): InterviewQuestion[] {
    return shuffle(poolForLevel(level)).slice(0, SESSION_SIZE);
  }

  function handleStart(level: SessionLevel) {
    setSessionLevel(level);
    setSession(buildRun(level));
    setStarted(true);
  }

  function handleResultsShown(pct: number) {
    // G0: signed in -> saved to the account (pct is already 0-100).
    saveProgress({ type: "result", kind: "interview", itemId: `${role}:${sessionLevel}`, score: Math.round(pct), total: 100 });
    const existing = readBestScore(role, sessionLevel);
    if (existing === null || pct > existing) {
      writeBestScore(role, sessionLevel, pct);
      setBestScores((prev) => ({ ...prev, [sessionLevel]: pct }));
    } else {
      setBestScores((prev) => ({ ...prev, [sessionLevel]: existing }));
    }
  }

  if (started) {
    return (
      <SessionRunner
        session={session}
        breadcrumb={
          <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "24px", display: "flex", gap: "6px" }}>
            <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>›
            <Link href="/interview" style={{ color: "var(--text-4)", textDecoration: "none" }}>Interview</Link>›
            <Link href={`/interview/${role}`} style={{ color: "var(--text-4)", textDecoration: "none" }}>{title}</Link>›
            <span style={{ color: "var(--text-2)" }}>Practice</span>
          </nav>
        }
        heading={`Mock Interview: ${title}`}
        scoreMeta={() => (
          <>
            {session.length} questions · {LEVEL_LABELS[sessionLevel]}
            {bestScores[sessionLevel] !== undefined && <> · Best ({LEVEL_SHORT[sessionLevel]}): {bestScores[sessionLevel]}%</>}
          </>
        )}
        shareText={(pct) => `I scored ${pct}% on the SynfraCore ${title} mock interview (${LEVEL_LABELS[sessionLevel]}). Try it: https://synfracore.com/interview/${role}/practice`}
        onRestart={() => buildRun(sessionLevel)}
        secondaryAction={{ label: "Change level", icon: <Settings2 size={14} />, onClick: () => setStarted(false) }}
        onResultsShown={handleResultsShown}
      />
    );
  }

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
        <button type="button" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "linear-gradient(135deg, #3B82F6, #8B5CF6)", color: "#fff", padding: "12px 22px", borderRadius: "10px", fontSize: "14px", fontWeight: 700, border: "none", cursor: "pointer" }} onClick={() => handleStart(selectedLevel)} disabled={startCount === 0}>
          <Zap size={15} /> Start {startCount} question{startCount === 1 ? "" : "s"} <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
