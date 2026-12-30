"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { PracticeQuestion } from "@/lib/data/practice/types";
import { useSaveProgress } from "@/lib/progress/useSaveProgress";
import { writePracticeBest } from "@/lib/progress/practiceLocal";

type Props = {
  questions: PracticeQuestion[];
  /** G0: the set's slug, so a signed-in finish is saved to the account. */
  setSlug?: string;
  /** Optional sub-scores saved with the result, e.g. { module: 14 } when a
   * track module page shows only that module's questions from the set. */
  detail?: Record<string, number>;
  accentColor?: string;
  /** PRAC1 C1: domain chips that hide the other domains' cards. Scoring,
   * the saved best and the G0 save still count the whole set. */
  domainFilter?: boolean;
};

// Phase-B2 Part 1.3: the ONLY client-side piece of /practice/[slug] — no
// login, no network call, no Supabase. Score and per-question "checked"
// state live in memory only (component state), reset on page reload by
// design (Phase 8: only the best score of a finished set is kept in this
// browser, lib/progress/practiceLocal.ts); this is a free practice tool,
// not a tracked assessment (that's what the Supabase-backed /question-bank
// is for, untouched by this task).
//
// The question/option TEXT itself is passed in as a prop already known at
// build time (from the static PracticeSet data) and rendered directly by
// this component — since every /practice/[slug] route is statically
// generated (generateStaticParams, no runtime data dependency), this
// component's initial render is embedded in the prerendered HTML output,
// so the question text is there for a crawler before any JS runs; the
// "use client" boundary only adds the interactive check/reveal behavior
// on top once hydrated.
// PRAC1: per-attempt shuffle. The prerendered HTML (and the first client
// render) keeps the stored order, so hydration matches; only after mount does
// a random seed (crypto.getRandomValues) reorder the questions and, unless a
// question sets fixedOptions, its options. `selected` stores the ORIGINAL
// option index and every result is keyed by question id, never by position,
// so scoring, practiceLocal and the G0 save are unchanged.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(n: number, rand: () => number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];

export default function PracticeRunner({ questions, setSlug, detail, accentColor = "#8B5CF6", domainFilter }: Props) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [seed, setSeed] = useState<number | null>(null);
  const [domain, setDomain] = useState<string | null>(null);
  // Domains in stored order, with counts: the same on server and client.
  const domains = useMemo(() => {
    if (!domainFilter) return [];
    const m = new Map<string, number>();
    for (const q of questions) if (q.domain) m.set(q.domain, (m.get(q.domain) ?? 0) + 1);
    return [...m];
  }, [domainFilter, questions]);
  // First shuffle on the frame after mount (hydration has finished by then).
  useEffect(() => {
    const id = requestAnimationFrame(() => setSeed(newSeed()));
    return () => cancelAnimationFrame(id);
  }, []);
  const view = useMemo(() => {
    const ident = (n: number) => Array.from({ length: n }, (_, i) => i);
    if (seed === null) return { qOrder: ident(questions.length), opts: questions.map((q) => ident(q.options.length)) };
    const rand = rng(seed);
    return { qOrder: shuffled(questions.length, rand), opts: questions.map((q) => (q.fixedOptions ? ident(q.options.length) : shuffled(q.options.length, rand))) };
  }, [seed, questions]);
  const newOrder = () => {
    setChecked({});
    setSelected({});
    savedRef.current = false;
    setSeed(newSeed());
  };

  const checkedCount = Object.keys(checked).length;
  const visible = domain ? view.qOrder.filter((qx) => questions[qx].domain === domain) : view.qOrder;
  const chip = (on: boolean) => ({ padding: "4px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", border: `1px solid ${on ? accentColor : "var(--border)"}`, background: on ? `${accentColor}14` : "var(--bg-1)", color: on ? accentColor : "var(--text-3)" });
  const score = questions.reduce((s, q) => s + (checked[q.id] && selected[q.id] === q.correct ? 1 : 0), 0);

  // G0: when the last question is checked, a signed-in user's score is
  // saved to their account (once per page view). Signed out: nothing is
  // sent — the page stays a static, no-login tool.
  const saveProgress = useSaveProgress();
  const savedRef = useRef(false);
  const finished = questions.length > 0 && checkedCount === questions.length;
  useEffect(() => {
    if (!finished || savedRef.current || !setSlug) return;
    savedRef.current = true;
    // Phase 8: this browser's best, for the learning paths. Whole sets only
    // (a track module page shows part of a set and passes `detail`).
    if (!detail) writePracticeBest(setSlug, score, questions.length);
    saveProgress({ type: "result", kind: "practice-set", itemId: setSlug, score, total: questions.length, ...(detail ? { detail } : {}) });
  }, [finished, setSlug, score, questions.length, saveProgress, detail]);

  return (
    <div>
      <div
        style={{
          position: "sticky", top: "60px", zIndex: 5, marginBottom: "20px",
          background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "10px",
          padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center",
          fontSize: "13px", fontWeight: 600, color: "var(--text-2)",
        }}
      >
        <span>Score: {score} / {checkedCount} checked so far</span>
        <span style={{ color: "var(--text-4)", fontWeight: 400, display: "flex", gap: "10px", alignItems: "center" }}>
          {domain ? `${visible.length} of ${questions.length} shown` : `${questions.length} question${questions.length === 1 ? "" : "s"} total`}
          <button type="button" onClick={newOrder} style={{ padding: "4px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-2)", fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>
            New order
          </button>
        </span>
      </div>

      {domains.length > 1 && (
        <div role="group" aria-label="Filter by domain" style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "18px" }}>
          <button type="button" aria-pressed={domain === null} onClick={() => setDomain(null)} style={chip(domain === null)}>All ({questions.length})</button>
          {domains.map(([d, n]) => (
            <button key={d} type="button" aria-pressed={domain === d} onClick={() => setDomain(d)} style={chip(domain === d)}>{d} ({n})</button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        {visible.map((qx, qi) => {
          const q = questions[qx];
          const isChecked = !!checked[q.id];
          const sel = selected[q.id];
          return (
            <div key={q.id} style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px 20px" }}>
              {q.domain && (
                <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", color: accentColor, marginBottom: "6px" }}>
                  {q.domain}
                </div>
              )}
              <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-1)", marginBottom: "12px", lineHeight: 1.5 }}>
                {qi + 1}. {q.question}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {view.opts[qx].map((oi) => {
                  const opt = q.options[oi];
                  const isSelected = sel === oi;
                  const isCorrectOpt = oi === q.correct;
                  let borderColor = "var(--border)";
                  let bg = "var(--bg-1)";
                  if (isChecked) {
                    if (isCorrectOpt) { borderColor = "#10B981"; bg = "rgba(16,185,129,0.08)"; }
                    else if (isSelected && !isCorrectOpt) { borderColor = "#EF4444"; bg = "rgba(239,68,68,0.08)"; }
                  } else if (isSelected) {
                    borderColor = accentColor;
                    bg = `${accentColor}14`;
                  }
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={isChecked}
                      onClick={() => setSelected((s) => ({ ...s, [q.id]: oi }))}
                      style={{
                        display: "flex", alignItems: "center", gap: "8px", textAlign: "left", padding: "9px 12px",
                        borderRadius: "8px", border: `1px solid ${borderColor}`, background: bg,
                        color: "var(--text-2)", fontSize: "13px", cursor: isChecked ? "default" : "pointer", fontFamily: "inherit",
                      }}
                    >
                      {isChecked && isCorrectOpt && <CheckCircle2 size={14} color="#10B981" />}
                      {isChecked && isSelected && !isCorrectOpt && <XCircle size={14} color="#EF4444" />}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {!isChecked ? (
                <button
                  type="button"
                  disabled={sel === undefined}
                  onClick={() => setChecked((c) => ({ ...c, [q.id]: true }))}
                  style={{
                    marginTop: "12px", padding: "7px 16px", borderRadius: "8px", border: "none",
                    background: sel === undefined ? "var(--border)" : accentColor,
                    color: "#fff", fontSize: "13px", fontWeight: 600,
                    cursor: sel === undefined ? "not-allowed" : "pointer", fontFamily: "inherit",
                  }}
                >
                  Check answer
                </button>
              ) : (
                <p style={{ fontSize: "12px", color: "var(--text-4)", marginTop: "10px", lineHeight: 1.6 }}>
                  💡 {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
