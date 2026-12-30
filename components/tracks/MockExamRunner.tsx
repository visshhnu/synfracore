"use client";
// SEC1 Stage 3 — the timed mock exam. Client-only, so the page stays static
// (no auth(), headers() or cookies() anywhere in its route).
//   * The attempt in progress (start time + answers) lives in this tab's
//     sessionStorage, so a reload continues the same attempt and clock.
//   * The clock runs from the saved start time; at zero the exam submits
//     itself. Unanswered questions count as wrong.
//   * On submit, a signed-in user's result is saved once as a practice-set
//     result (useSaveProgress; clientRef = the attempt's start time, so a
//     retry or a reload never saves it twice). Signed out: nothing is sent,
//     and the best score is kept in this browser only.
//   * PRAC1 B2: question and option order are shuffled per attempt, seeded by
//     the attempt's start time (already stored with it), so a reload keeps
//     the same order and the review lists questions as they were shown.
//     Answers stay keyed by question id and the ORIGINAL option index.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { CheckCircle2, XCircle, Clock } from "lucide-react";
import type { PracticeQuestion } from "@/lib/data/practice/types";
import { useSaveProgress } from "@/lib/progress/useSaveProgress";
import { formatClock, mockResultDetail, scoreMock, type MockModule, type MockScore } from "@/lib/tracks/mockExam";
import StickyBottomBar from "@/components/practice/StickyBottomBar";
import { shuffleView } from "@/lib/practice/shuffle";

type Props = {
  questions: PracticeQuestion[];
  modules: MockModule[];
  setSlug: string;
  trackSlug: string;
  minutes: number;
  passPct: number;
  color: string;
};

type Attempt = { startedAt: number; answers: Record<string, number> };
type Finished = { score: MockScore; answers: Record<string, number>; minutesUsed: number; timedOut: boolean; startedAt: number };

const attemptKey = (slug: string) => `synfra_mock_attempt_${slug}`;
const bestKey = (slug: string) => `synfra_mock_best_${slug}`;

function readAttempt(slug: string): Attempt | null {
  try {
    const raw = window.sessionStorage.getItem(attemptKey(slug));
    const a = raw ? JSON.parse(raw) : null;
    return a && typeof a.startedAt === "number" && a.answers && typeof a.answers === "object" ? a : null;
  } catch {
    return null;
  }
}

function writeAttempt(slug: string, a: Attempt | null) {
  try {
    if (a) window.sessionStorage.setItem(attemptKey(slug), JSON.stringify(a));
    else window.sessionStorage.removeItem(attemptKey(slug));
  } catch {
    // Blocked storage: the attempt still works, it just won't survive a reload.
  }
}

function readBest(slug: string): number | null {
  try {
    const v = Number(window.localStorage.getItem(bestKey(slug)));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

export default function MockExamRunner({ questions, modules, setSlug, trackSlug, minutes, passPct, color }: Props) {
  const { isLoaded, isSignedIn } = useAuth();
  const saveProgress = useSaveProgress();
  const limitMs = minutes * 60_000;

  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [finished, setFinished] = useState<Finished | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [best, setBest] = useState<number | null>(null);
  const savedRef = useRef<number | null>(null);

  useEffect(() => {
    setAttempt(readAttempt(setSlug));
    setBest(readBest(setSlug));
  }, [setSlug]);

  const finish = useCallback((a: Attempt, timedOut: boolean) => {
    const score = scoreMock(questions, a.answers, modules);
    const minutesUsed = Math.min(minutes, (Date.now() - a.startedAt) / 60_000);
    writeAttempt(setSlug, null);
    setAttempt(null);
    setFinished({ score, answers: a.answers, minutesUsed, timedOut, startedAt: a.startedAt });
    if (savedRef.current !== a.startedAt) {
      savedRef.current = a.startedAt;
      saveProgress({
        type: "result", kind: "practice-set", itemId: setSlug, score: score.score, total: score.total,
        detail: mockResultDetail(score, minutesUsed), clientRef: `mock:${setSlug}:${a.startedAt}`,
      });
      try {
        const prev = readBest(setSlug) ?? 0;
        if (score.pct > prev) window.localStorage.setItem(bestKey(setSlug), String(score.pct));
      } catch {
        // Blocked storage: the best score just isn't remembered here.
      }
      setBest((b) => Math.max(b ?? 0, score.pct));
    }
    window.scrollTo({ top: 0 });
  }, [questions, modules, minutes, setSlug, saveProgress]);

  // The clock. Also catches an attempt whose time ran out while the tab was closed.
  useEffect(() => {
    if (!attempt) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t - attempt.startedAt >= limitMs) finish(attempt, true);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [attempt, limitMs, finish]);

  const seed = attempt?.startedAt ?? finished?.startedAt ?? null;
  const view = useMemo(() => shuffleView(questions, seed), [questions, seed]);

  const answeredCount = useMemo(() => (attempt ? Object.keys(attempt.answers).length : 0), [attempt]);

  const start = () => {
    const a = { startedAt: Date.now(), answers: {} };
    writeAttempt(setSlug, a);
    setFinished(null);
    setAttempt(a);
    window.scrollTo({ top: 0 });
  };

  const choose = (qid: string, oi: number) => {
    if (!attempt) return;
    const a = { ...attempt, answers: { ...attempt.answers, [qid]: oi } };
    writeAttempt(setSlug, a);
    setAttempt(a);
  };

  const submit = () => {
    if (!attempt) return;
    const left = questions.length - answeredCount;
    if (left > 0 && !window.confirm(`${left} question${left === 1 ? " is" : "s are"} unanswered and will count as wrong. Submit now?`)) return;
    finish(attempt, false);
  };

  const card = { background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px 20px" } as const;
  const button = (enabled = true) => ({
    padding: "10px 20px", borderRadius: "10px", border: "none", background: enabled ? color : "var(--border)",
    color: "#fff", fontSize: "14px", fontWeight: 700, cursor: enabled ? "pointer" : "not-allowed", fontFamily: "inherit",
  }) as const;

  const accountNote = !isLoaded ? null : isSignedIn
    ? "You're signed in: your result is saved to your account and counts towards the certificate."
    : "You're not signed in: your score stays in this browser only. Sign in before you start if you want it to count towards the certificate.";

  // ── Intro ──────────────────────────────────────────────────────────────
  if (!attempt && !finished) {
    return (
      <div style={card}>
        <ul style={{ margin: "0 0 14px", paddingLeft: "20px", fontSize: "14px", color: "var(--text-2)", lineHeight: 1.8 }}>
          <li>{questions.length} questions mixed across all three levels, one correct answer each.</li>
          <li>{minutes} minutes. The clock starts when you press Start and keeps running if you reload; at zero your answers are submitted.</li>
          <li>Unanswered questions count as wrong. You can change any answer until you submit.</li>
          <li>Your result is broken down by level and by module, with an explanation for every question.</li>
          <li>{passPct}% or more, together with all {modules.length} modules ticked, earns the course completion certificate.</li>
        </ul>
        {accountNote && <p style={{ fontSize: "13px", color: "var(--text-3)", margin: "0 0 14px" }}>{accountNote}</p>}
        {best !== null && <p style={{ fontSize: "13px", color: "var(--text-3)", margin: "0 0 14px" }}>Your best score in this browser: {best}%.</p>}
        <button type="button" onClick={start} style={button()}>Start the {minutes}-minute mock exam</button>
      </div>
    );
  }

  // ── Results ────────────────────────────────────────────────────────────
  if (finished) {
    const s = finished.score;
    const passed = s.pct >= passPct;
    return (
      <div>
        <div style={{ ...card, borderTop: `4px solid ${passed ? "#10B981" : color}`, marginBottom: "20px" }}>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "var(--text-1)" }}>{s.score} / {s.total} · {s.pct}%</div>
          <p style={{ fontSize: "14px", color: "var(--text-2)", margin: "6px 0 0" }}>
            {finished.timedOut ? "Time ran out, so your answers were submitted automatically. " : ""}
            {passed
              ? `That meets the ${passPct}% pass mark for the certificate.`
              : `The certificate needs ${passPct}% or more. Revisit the modules with the lowest scores below, then try again.`}
            {" "}Time used: {Math.round(finished.minutesUsed)} of {minutes} minutes.
          </p>
          {accountNote && <p style={{ fontSize: "13px", color: "var(--text-3)", margin: "8px 0 0" }}>{accountNote}</p>}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "14px" }}>
            <button type="button" onClick={start} style={button()}>Take it again</button>
            <Link href={`/roadmaps/${trackSlug}/certificate`} style={{ alignSelf: "center", fontSize: "14px", color }}>Check your certificate →</Link>
          </div>
        </div>

        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "var(--text-1)", margin: "0 0 10px" }}>Score by level</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px", marginBottom: "22px" }}>
          {([1, 2, 3] as const).map((l) => (
            <div key={l} style={card}>
              <div style={{ fontSize: "12px", fontWeight: 700, color, textTransform: "uppercase" }}>Level {l}</div>
              <div style={{ fontSize: "20px", fontWeight: 800, color: "var(--text-1)" }}>{s.byLevel[l].score} / {s.byLevel[l].total}</div>
              <div style={{ fontSize: "13px", color: "var(--text-3)" }}>{s.byLevel[l].pct}%</div>
            </div>
          ))}
        </div>

        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "var(--text-1)", margin: "0 0 10px" }}>Score by module</h2>
        <div style={{ ...card, padding: "6px 0", marginBottom: "24px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ color: "var(--text-4)", textAlign: "left" }}>
                <th style={{ padding: "8px 16px" }}>Module</th><th style={{ padding: "8px 16px" }}>Level</th><th style={{ padding: "8px 16px", textAlign: "right" }}>Score</th>
              </tr>
            </thead>
            <tbody>
              {s.byTopic.map((t) => (
                <tr key={t.num} style={{ borderTop: "1px solid var(--border)", color: t.pct < passPct ? "var(--text-1)" : "var(--text-3)" }}>
                  <td style={{ padding: "8px 16px" }}>{t.num}. {t.title}</td>
                  <td style={{ padding: "8px 16px" }}>{t.level}</td>
                  <td style={{ padding: "8px 16px", textAlign: "right", fontWeight: t.pct < passPct ? 700 : 400 }}>{t.score}/{t.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "var(--text-1)", margin: "0 0 10px" }}>Review every question</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {view.qOrder.map((qx, qi) => {
            const q = questions[qx];
            const sel = finished.answers[q.id];
            const right = sel === q.correct;
            return (
              <div key={q.id} style={card}>
                {q.domain && <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color, marginBottom: "6px" }}>{q.domain}</div>}
                <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-1)", marginBottom: "8px", display: "flex", gap: "6px" }}>
                  {right ? <CheckCircle2 size={16} color="#10B981" /> : <XCircle size={16} color="#EF4444" />}
                  <span>{qi + 1}. {q.question}</span>
                </div>
                <div style={{ fontSize: "13px", color: "var(--text-2)", lineHeight: 1.6 }}>
                  <div>Your answer: {sel === undefined ? "not answered" : q.options[sel]}</div>
                  {!right && <div>Correct answer: {q.options[q.correct]}</div>}
                </div>
                <p style={{ fontSize: "12px", color: "var(--text-4)", marginTop: "8px", lineHeight: 1.6 }}>💡 {q.explanation}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Running ────────────────────────────────────────────────────────────
  const a = attempt!;
  const remaining = limitMs - (now - a.startedAt);
  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {view.qOrder.map((qx, qi) => { const q = questions[qx]; return (
          <fieldset key={q.id} style={{ ...card, margin: 0 }}>
            <legend style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-1)", lineHeight: 1.5, padding: 0, float: "left", width: "100%", marginBottom: "10px" }}>
              {qi + 1}. {q.question}
            </legend>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", clear: "both" }}>
              {view.opts[qx].map((oi) => {
                const opt = q.options[oi];
                const picked = a.answers[q.id] === oi;
                return (
                  <label
                    key={oi}
                    style={{
                      display: "flex", alignItems: "center", gap: "8px", padding: "9px 12px", borderRadius: "8px", cursor: "pointer",
                      border: `1px solid ${picked ? color : "var(--border)"}`, background: picked ? `${color}14` : "var(--bg-1)",
                      color: "var(--text-2)", fontSize: "13px",
                    }}
                  >
                    <input type="radio" name={q.id} checked={picked} onChange={() => choose(q.id, oi)} />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ); })}
      </div>

      <div style={{ marginTop: "20px" }}>
        <button type="button" onClick={submit} style={button()}>Submit the exam</button>
      </div>

      <StickyBottomBar label="Time and progress" borderColor={remaining < 5 * 60_000 ? "#EF4444" : undefined}>
        <span style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0, overflow: "hidden" }}>
          <span role="timer" aria-live="off" style={{ display: "flex", alignItems: "center", gap: "6px", fontVariantNumeric: "tabular-nums", color: remaining < 5 * 60_000 ? "#EF4444" : undefined }}>
            <Clock size={14} /> {formatClock(remaining)} left
          </span>
          <span style={{ color: "var(--text-4)", fontWeight: 400, overflow: "hidden", textOverflow: "ellipsis" }}>· {answeredCount} of {questions.length} answered</span>
        </span>
        <button type="button" onClick={submit} style={{ ...button(), flexShrink: 0, padding: "6px 14px", fontSize: "13px" }}>Submit</button>
      </StickyBottomBar>
    </div>
  );
}
