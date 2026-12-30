"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getISTDateString, getTodaysFive, msUntilNextISTMidnight, recordCompletion, reconcileStreakOnVisit } from "@/lib/daily/engine";
import { DEFAULT_TRACK, isTrackId, loadDailyPool, TRACKS, type DailyPoolQuestion, type TrackId } from "@/lib/daily/tracks";
import { newSeed, shuffleView } from "@/lib/practice/shuffle";
import { completionKey, EMPTY_DAILY_STATE, loadDailyState, pruneCompletions, saveDailyState, type DailyStorageState, type StorageAvailability } from "@/lib/daily/storage";
import { formatCountdown, getExamsForTrack } from "@/lib/data/examDates";
import { useSaveProgress } from "@/lib/progress/useSaveProgress";

const TRACK_STORAGE_KEY = "synfracore-daily:track-pref";

function readStoredTrackPref(): TrackId {
  try {
    const raw = window.localStorage.getItem(TRACK_STORAGE_KEY);
    return raw && isTrackId(raw) ? raw : DEFAULT_TRACK;
  } catch {
    return DEFAULT_TRACK;
  }
}

function writeStoredTrackPref(track: TrackId) {
  try {
    window.localStorage.setItem(TRACK_STORAGE_KEY, track);
  } catch {
    // Private mode / blocked storage: the picker just won't be remembered next visit.
  }
}

function formatHoursMinutes(ms: number): string {
  const totalMinutes = Math.max(0, Math.ceil(ms / 60_000));
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

type Phase = "loading" | "already-done" | "quiz" | "finished";

export default function DailyClient() {
  const saveProgress = useSaveProgress();
  const [mounted, setMounted] = useState(false);
  const [track, setTrack] = useState<TrackId>(DEFAULT_TRACK);
  const [dailyState, setDailyState] = useState<DailyStorageState>(EMPTY_DAILY_STATE);
  const [availability, setAvailability] = useState<StorageAvailability>("ok");
  const [pool, setPool] = useState<DailyPoolQuestion[] | null>(null);
  const [poolError, setPoolError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [todaysFive, setTodaysFive] = useState<DailyPoolQuestion[]>([]);
  // PRAC1 B2: today's five stay the same for everyone (seeded by date), but
  // each visit shows their options in a fresh order. The answer is still the
  // ORIGINAL option index, so scoring and the stored completion are unchanged.
  const [optSeed, setOptSeed] = useState<number | null>(null);
  const optOrder = useMemo(() => shuffleView(todaysFive, optSeed, false).opts, [todaysFive, optSeed]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finishedScore, setFinishedScore] = useState(0);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const now = useMemo(() => new Date(), []);
  const todayIST = useMemo(() => getISTDateString(now), [now]);

  // ── Initial load: track pref, streak/completions, reconcile a missed day. ──
  useEffect(() => {
    setMounted(true);
    const initialTrack = readStoredTrackPref();
    setTrack(initialTrack);

    const { state, availability: avail } = loadDailyState();
    setAvailability(avail);

    const reconciled = { ...state, streak: reconcileStreakOnVisit(state.streak, todayIST) };
    setDailyState(reconciled);
    if (avail === "ok") saveDailyState(reconciled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load the pool for the current track, then decide: already done today, or start the quiz. ──
  useEffect(() => {
    if (!mounted) return;
    setPhase("loading");
    setPoolError(null);
    let cancelled = false;

    loadDailyPool(track)
      .then((loadedPool) => {
        if (cancelled) return;
        setPool(loadedPool);
        const key = completionKey(track, todayIST);
        const existingScore = dailyState.completions[key];
        if (existingScore !== undefined) {
          setFinishedScore(existingScore);
          setPhase("already-done");
          return;
        }
        const five = getTodaysFive(loadedPool, track, todayIST);
        setTodaysFive(five);
        setOptSeed(newSeed());
        setIndex(0);
        setSelected(null);
        setAnswered(false);
        setCorrectCount(0);
        setPhase("quiz");
      })
      .catch((err) => {
        if (cancelled) return;
        setPoolError(err instanceof Error ? err.message : "Could not load today's questions.");
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, track, todayIST]);

  function pickTrack(next: TrackId) {
    setTrack(next);
    writeStoredTrackPref(next);
    const updated = { ...dailyState, track: next };
    setDailyState(updated);
    if (availability === "ok") saveDailyState(updated);
  }

  function selectOption(optIdx: number) {
    if (answered) return;
    setSelected(optIdx);
    setAnswered(true);
    const q = todaysFive[index];
    if (optIdx === q.correct) setCorrectCount((c) => c + 1);
  }

  function nextQuestion() {
    if (index + 1 < todaysFive.length) {
      setIndex((i) => i + 1);
      setSelected(null);
      setAnswered(false);
      return;
    }
    // Finished all 5 — record the completion.
    const finalScore = correctCount;
    const key = completionKey(track, todayIST);
    const newStreak = recordCompletion(dailyState.streak, todayIST, finalScore);
    const newCompletions = pruneCompletions({ ...dailyState.completions, [key]: finalScore }, todayIST);
    const updated: DailyStorageState = { ...dailyState, streak: newStreak, completions: newCompletions };
    setDailyState(updated);
    if (availability === "ok") saveDailyState(updated);
    setFinishedScore(finalScore);
    setPhase("finished");
    // G0: signed in -> saved to the account; clientRef makes a repeat a no-op.
    saveProgress({ type: "result", kind: "daily", itemId: key, score: finalScore, total: todaysFive.length, clientRef: `daily:${key}` });
  }

  async function copyResult() {
    const text = `SynfraCore Daily 5 — ${finishedScore}/5 — 🔥 ${dailyState.streak.currentStreak}-day streak — synfracore.com/daily`;
    try {
      await navigator.clipboard.writeText(text);
      setCopyFeedback("Copied!");
    } catch {
      setCopyFeedback("Couldn't copy — select the text above instead.");
    }
    setTimeout(() => setCopyFeedback(null), 3000);
  }

  const msToMidnight = mounted ? msUntilNextISTMidnight(new Date()) : 0;
  const exams = getExamsForTrack(track, now);

  return (
    <div style={{ maxWidth: "720px", margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ marginBottom: "20px" }}>
        <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(26px,4vw,36px)", fontWeight: 800, marginBottom: "8px" }}>
          Daily 5
        </h1>
        <p style={{ color: "var(--text-4)", fontSize: "15px" }}>
          5 questions a day. No login, nothing to install — just open this page and answer.
        </p>
      </div>

      {availability === "unavailable" && (
        <div style={{ background: "#FEF3C7", border: "1px solid #FDE68A", borderRadius: "8px", padding: "10px 14px", fontSize: "13px", color: "#92400E", marginBottom: "16px" }}>
          Your browser is blocking storage (private mode, or a privacy setting) — you can still play, but your streak won&apos;t be saved.
        </div>
      )}

      <TrackPicker track={track} onPick={pickTrack} />

      <StreakSummary streak={dailyState.streak} todayIST={todayIST} />

      {exams.length > 0 && (
        <div style={{ marginTop: "16px", marginBottom: "8px" }}>
          {exams.map((e) => (
            <div key={e.id} style={{ fontSize: "12.5px", color: "var(--text-4)", padding: "8px 12px", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "8px", marginBottom: "6px" }}>
              {formatCountdown(e, now)}
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: "24px" }}>
        {phase === "loading" && !poolError && (
          <p style={{ color: "var(--text-4)", fontSize: "14px" }}>Loading today&apos;s questions…</p>
        )}

        {poolError && (
          <p style={{ color: "#B91C1C", fontSize: "14px" }}>{poolError}</p>
        )}

        {phase === "already-done" && (
          <DoneForToday score={finishedScore} streak={dailyState.streak.currentStreak} msToMidnight={msToMidnight} onCopy={copyResult} copyFeedback={copyFeedback} />
        )}

        {phase === "quiz" && todaysFive.length > 0 && (
          <QuizCard
            question={todaysFive[index]}
            order={optOrder[index]}
            index={index}
            total={todaysFive.length}
            selected={selected}
            answered={answered}
            onSelect={selectOption}
            onNext={nextQuestion}
          />
        )}

        {phase === "finished" && (
          <FinishedScreen score={finishedScore} streak={dailyState.streak} onCopy={copyResult} copyFeedback={copyFeedback} msToMidnight={msToMidnight} />
        )}
      </div>
    </div>
  );
}

function TrackPicker({ track, onPick }: { track: TrackId; onPick: (t: TrackId) => void }) {
  return (
    <div role="group" aria-label="Pick a track" style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
      {TRACKS.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onPick(t.id)}
          style={{
            padding: "6px 14px",
            borderRadius: "20px",
            fontSize: "13px",
            fontWeight: 600,
            border: t.id === track ? "1px solid #3B82F6" : "1px solid var(--border)",
            background: t.id === track ? "rgba(59,130,246,0.1)" : "var(--bg-1)",
            color: t.id === track ? "#3B82F6" : "var(--text-2)",
            cursor: "pointer",
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function StreakSummary({ streak, todayIST }: { streak: DailyStorageState["streak"]; todayIST: string }) {
  const days: { date: string; status: "done" | "today" | "missed" }[] = [];
  for (let i = 29; i >= 0; i--) {
    const [y, m, d] = todayIST.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d - i));
    const date = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
    const status: "done" | "today" | "missed" = date === todayIST ? "today" : streak.last30[date] !== undefined ? "done" : "missed";
    days.push({ date, status });
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "12px", flexWrap: "wrap" }}>
      <div style={{ fontSize: "14px", fontWeight: 700 }}>
        {"🔥"} {streak.currentStreak}-day streak
        <span style={{ color: "var(--text-4)", fontWeight: 400, marginLeft: "8px" }}>(best: {streak.bestStreak})</span>
      </div>
      <div style={{ display: "flex", gap: "3px" }} aria-label="Last 30 days">
        {days.map((d) => (
          <div
            key={d.date}
            title={d.date}
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "2px",
              background: d.status === "done" ? "#10B981" : d.status === "today" ? "#3B82F6" : "var(--border)",
            }}
          />
        ))}
      </div>
    </div>
  );
}

function QuizCard({
  question, order, index, total, selected, answered, onSelect, onNext,
}: {
  question: DailyPoolQuestion;
  order: number[];
  index: number;
  total: number;
  selected: number | null;
  answered: boolean;
  onSelect: (i: number) => void;
  onNext: () => void;
}) {
  const isCorrect = selected === question.correct;
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "12px", padding: "20px", background: "var(--bg-1)" }}>
      <div style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "10px" }}>Question {index + 1} of {total}</div>
      <p style={{ fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>{question.question}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {order.map((i) => {
          const opt = question.options[i];
          const isSelected = selected === i;
          const showCorrect = answered && i === question.correct;
          const showWrong = answered && isSelected && i !== question.correct;
          return (
            <button
              key={i}
              type="button"
              disabled={answered}
              onClick={() => onSelect(i)}
              style={{
                textAlign: "left",
                padding: "10px 14px",
                borderRadius: "8px",
                fontSize: "14px",
                border: showCorrect ? "1px solid #10B981" : showWrong ? "1px solid #DC2626" : "1px solid var(--border)",
                background: showCorrect ? "rgba(16,185,129,0.1)" : showWrong ? "rgba(220,38,38,0.08)" : "var(--bg-2)",
                color: "var(--text-1)",
                cursor: answered ? "default" : "pointer",
              }}
            >
              {showCorrect ? "✓ " : showWrong ? "✗ " : ""}{opt}
            </button>
          );
        })}
      </div>

      {answered && (
        <div style={{ marginTop: "14px" }}>
          <div style={{ fontSize: "13px", fontWeight: 700, color: isCorrect ? "#10B981" : "#DC2626", marginBottom: "4px" }}>
            {isCorrect ? "Correct" : "Not quite"}
          </div>
          <p style={{ fontSize: "13px", color: "var(--text-3)", lineHeight: 1.6, marginBottom: "10px" }}>{question.explanation}</p>
          <Link href={`/practice/${question.setSlug}`} style={{ fontSize: "13px", color: "#3B82F6", textDecoration: "none" }}>
            More like this ({question.setTitle}) →
          </Link>
          <div style={{ marginTop: "14px" }}>
            <button type="button" onClick={onNext} className="btn-primary" style={{ padding: "8px 18px", fontSize: "13px", borderRadius: "7px" }}>
              {index + 1 < total ? "Next question" : "See result"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FinishedScreen({
  score, streak, onCopy, copyFeedback, msToMidnight,
}: {
  score: number;
  streak: DailyStorageState["streak"];
  onCopy: () => void;
  copyFeedback: string | null;
  msToMidnight: number;
}) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "12px", padding: "28px", background: "var(--bg-1)", textAlign: "center" }}>
      <div style={{ fontSize: "32px", fontWeight: 800, marginBottom: "6px" }}>{score}/5</div>
      <p style={{ fontSize: "14px", color: "var(--text-3)", marginBottom: "16px" }}>
        {"🔥"} {streak.currentStreak}-day streak (best: {streak.bestStreak})
      </p>
      <button type="button" onClick={onCopy} style={{ padding: "8px 18px", fontSize: "13px", borderRadius: "7px", border: "1px solid var(--border)", background: "var(--bg-2)", color: "var(--text-1)", cursor: "pointer" }}>
        Copy result
      </button>
      {copyFeedback && <p style={{ fontSize: "12px", color: "var(--text-4)", marginTop: "8px" }}>{copyFeedback}</p>}
      <p style={{ fontSize: "12.5px", color: "var(--text-4)", marginTop: "18px" }}>
        Come back tomorrow for 5 new questions — next set unlocks in {formatHoursMinutes(msToMidnight)} (00:00 IST).
      </p>
    </div>
  );
}

function DoneForToday({
  score, streak, msToMidnight, onCopy, copyFeedback,
}: {
  score: number;
  streak: number;
  msToMidnight: number;
  onCopy: () => void;
  copyFeedback: string | null;
}) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "12px", padding: "28px", background: "var(--bg-1)", textAlign: "center" }}>
      <p style={{ fontSize: "14px", color: "var(--text-3)", marginBottom: "10px" }}>You already finished today&apos;s 5 for this track.</p>
      <div style={{ fontSize: "32px", fontWeight: 800, marginBottom: "6px" }}>{score}/5</div>
      <p style={{ fontSize: "14px", color: "var(--text-3)", marginBottom: "16px" }}>{"🔥"} {streak}-day streak</p>
      <button type="button" onClick={onCopy} style={{ padding: "8px 18px", fontSize: "13px", borderRadius: "7px", border: "1px solid var(--border)", background: "var(--bg-2)", color: "var(--text-1)", cursor: "pointer" }}>
        Copy result
      </button>
      {copyFeedback && <p style={{ fontSize: "12px", color: "var(--text-4)", marginTop: "8px" }}>{copyFeedback}</p>}
      <p style={{ fontSize: "12.5px", color: "var(--text-4)", marginTop: "18px" }}>
        Come back tomorrow — next set unlocks in {formatHoursMinutes(msToMidnight)} (00:00 IST).
      </p>
    </div>
  );
}
