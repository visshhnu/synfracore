"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import type { EmrCase } from "@/lib/data/emr/types";
import { scoreCase, type CodeRow, type ScoreResult } from "@/lib/emr-practice/scoring";
import { scoreMedicationReview, type MedicationAnswer, type MedicationScore } from "@/lib/emr-practice/medicationScoring";
import { loadCaseState, saveCaseState } from "@/lib/emr-practice/storage";
import { useSaveProgress } from "@/lib/progress/useSaveProgress";
import { DEMO_DATE, dueBaseDate, dueDate, isOverdue } from "@/lib/emr-practice/demoDate";
import { useCodeLookup } from "@/lib/emr-practice/useCodeLookup";
import { normalizeIcdCode, leadingDigitCorrection, looksLikeMultipleCodes } from "@/lib/emr-practice/normalizeIcdCode";
import { describeTypedCode, TYPED_CODE_TEXT } from "@/lib/emr-practice/icdSearch";
import { useIcdChunk } from "@/lib/emr-practice/icdChunks";
import PacketViewer, { type PacketViewerHandle } from "@/components/emr-practice/PacketViewer";
import CodeSearchPanel from "@/components/emr-practice/CodeSearchPanel";
import MedicationReview from "@/components/emr-practice/MedicationReview";
import { ReviewItemsStep, ReviewSummary, SdohStep } from "@/components/emr-practice/ReviewSteps";
import {
  scoreReviewItems, scoreSdoh, subScores, percent,
  type ReviewAnswer, type ReviewScore, type SdohScore, type SubScores,
} from "@/lib/emr-practice/reviewScoring";

// EMR v2.1: "Time on chart" — whole minutes, never less than 1 once started.
function minutesLabel(seconds: number): string {
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}
function clockLabel(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

type SavedState = {
  // EMR v2.1 additions are optional so a draft saved before v2.1 still loads.
  medAnswers?: MedicationAnswer[];
  // EMR v3 (Steps 3-5), optional so older drafts still load.
  oasisAnswers?: Record<string, ReviewAnswer>;
  pocAnswers?: Record<string, ReviewAnswer>;
  sdohCodes?: string[];
  reviewAttempts?: number;
  /** Seconds the chart has been open (tab visible), until it is locked. */
  elapsedSec?: number;
  /** elapsedSec at the last Submit to QA. */
  tookSec?: number;
  rows: CodeRow[];
  queryText: string;
  queryTo: string;
  queryRegarding: string;
  querySubmitted: boolean;
  codingNotesForQA: string;
  status: string;
  attempts: number;
  bestScore: number;
};

function emptyRow(slot: "primary" | "secondary"): CodeRow {
  return { slot, code: "", onsetOrExacerbation: "", date: "", codingNote: "" };
}

function initialState(emrCase: EmrCase): SavedState {
  return {
    rows: [emptyRow("primary")],
    queryText: "",
    queryTo: emrCase.patient.attendingPhysician,
    queryRegarding: "",
    querySubmitted: false,
    codingNotesForQA: "",
    status: "New referral",
    attempts: 0,
    bestScore: 0,
  };
}

export default function EmrCaseClient({ emrCase }: { emrCase: EmrCase }) {
  const [rightTab, setRightTab] = useState<"coding" | "medications" | "oasis" | "poc" | "sdoh">("coding");
  const [sdohTarget, setSdohTarget] = useState(0);
  const [review, setReview] = useState<{ oasis: ReviewScore; poc: ReviewScore; sdoh: SdohScore; scores: SubScores } | null>(null);
  const [codeSearchOpen, setCodeSearchOpen] = useState(false);
  // Index (in state.rows) of the coding row the learner last clicked into —
  // the row "Use this code" fills. Starts on the principal diagnosis.
  const [focusedRowIdx, setFocusedRowIdx] = useState(0);
  const [medResult, setMedResult] = useState<MedicationScore | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);
  const stateRef = useRef<SavedState | null>(null);
  const packetRef = useRef<PacketViewerHandle>(null);
  const [state, setState] = useState<SavedState>(() => initialState(emrCase));
  const [loaded, setLoaded] = useState(false);
  const [lastResult, setLastResult] = useState<ScoreResult | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [queryModalOpen, setQueryModalOpen] = useState(false);
  const [queryFeedback, setQueryFeedback] = useState<string | null>(null);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnFeedback, setReturnFeedback] = useState<string | null>(null);
  // This chart's code families. A code outside them is looked up in the
  // full FY2027 list by the row itself (fix round B4).
  const codeLookup = useCodeLookup();
  const saveProgress = useSaveProgress();

  useEffect(() => {
    const saved = loadCaseState<SavedState>(emrCase.id);
    if (saved) {
      setState(saved);
      elapsedRef.current = saved.elapsedSec ?? 0;
      setElapsed(elapsedRef.current);
    }
    setLoaded(true);
  }, [emrCase.id]);

  const persist = useCallback((next: SavedState) => {
    const withTime = { ...next, elapsedSec: elapsedRef.current };
    // Set the ref now, not in an effect: the timer's cleanup can run before
    // effects do, and it must never save an older state over this one.
    stateRef.current = withTime;
    setState(withTime);
    saveCaseState(emrCase.id, withTime);
  }, [emrCase.id]);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Time on chart: counts only while this tab is visible and the chart is
  // not locked. Client-only; saved with the draft every 15 seconds and when
  // the page is left, so a reload carries on from where it stopped.
  const locked = state.status === "Locked";
  useEffect(() => {
    if (!loaded || locked) return;
    const save = () => {
      if (stateRef.current) saveCaseState(emrCase.id, { ...stateRef.current, elapsedSec: elapsedRef.current });
    };
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      elapsedRef.current += 1;
      setElapsed(elapsedRef.current);
      if (elapsedRef.current % 15 === 0) save();
    }, 1000);
    window.addEventListener("pagehide", save);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [loaded, locked, emrCase.id]);

  // Ctrl+K / Cmd+K opens the Code Search panel.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCodeSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const saveDraft = useCallback(() => {
    const next = { ...state, status: state.status === "New referral" ? "Coding pending" : state.status };
    persist(next);
  }, [state, persist]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        saveDraft();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saveDraft]);

  if (!loaded) return null;

  const primaryRow = state.rows.find((r) => r.slot === "primary") ?? emptyRow("primary");
  const secondaryRows = state.rows.filter((r) => r.slot === "secondary");

  function updateRow(idx: number, patch: Partial<CodeRow>) {
    const rows = state.rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    persist({ ...state, rows });
  }

  function addSecondaryRow() {
    if (secondaryRows.length >= 6) return;
    persist({ ...state, rows: [...state.rows, emptyRow("secondary")] });
  }

  function removeSecondaryRow(idx: number) {
    persist({ ...state, rows: state.rows.filter((_, i) => i !== idx) });
  }

  function moveSecondaryRow(idx: number, dir: -1 | 1) {
    const secIndices = state.rows.map((r, i) => (r.slot === "secondary" ? i : -1)).filter((i) => i >= 0);
    const posInSec = secIndices.indexOf(idx);
    const swapWith = secIndices[posInSec + dir];
    if (swapWith === undefined) return;
    const rows = [...state.rows];
    [rows[idx], rows[swapWith]] = [rows[swapWith], rows[idx]];
    persist({ ...state, rows });
  }

  function runCheck() {
    const result = scoreCase(emrCase, state.rows);
    setLastResult(result);
    return result;
  }

  function checkMyCoding() {
    runCheck();
  }

  function submitToQA() {
    const result = runCheck();
    // The medication review is scored and shown next to the coding result,
    // but it never feeds into result.score.
    const med = scoreMedicationReview(emrCase, medAnswers);
    setMedResult(med);
    const attempts = state.attempts + 1;
    const bestScore = Math.max(state.bestScore, result.score);
    const status = result.score >= 90 ? "Locked" : "Returned";
    persist({ ...state, status, attempts, bestScore, tookSec: elapsedRef.current });
    // G0: signed in -> saved to the account. Sub-scores only, no free text.
    saveProgress({
      type: "result", kind: "emr", itemId: emrCase.id, score: result.score, total: 100,
      detail: { coding: result.score, medCorrect: med.correct, medTotal: med.total, attempt: attempts, locked: status === "Locked" },
    });
  }

  const medAnswers: MedicationAnswer[] = state.medAnswers ?? [];

  // EMR v3: Steps 3-5 open after the first Submit to QA, together with the
  // OASIS excerpt and Plan of Care draft in the packet.
  const caseReview = emrCase.review;
  const reviewUnlocked = !!caseReview && state.attempts > 0;
  const oasisAnswers = state.oasisAnswers ?? {};
  const pocAnswers = state.pocAnswers ?? {};
  const sdohCodes = state.sdohCodes ?? [];

  function submitReview() {
    if (!caseReview) return;
    const coding = scoreCase(emrCase, state.rows).score;
    const med = scoreMedicationReview(emrCase, medAnswers);
    const oasis = scoreReviewItems(caseReview.oasisReview, oasisAnswers);
    const poc = scoreReviewItems(caseReview.pocReview, pocAnswers);
    const sdoh = scoreSdoh(caseReview, sdohCodes);
    const scores = subScores({ coding, medications: percent(med.correct, med.total), oasis: oasis.percent, poc: poc.percent, sdoh: sdoh.percent });
    setReview({ oasis, poc, sdoh, scores });
    setMedResult(med);
    persist({ ...state, reviewAttempts: (state.reviewAttempts ?? 0) + 1 });
    // G0: one result with every sub-score (8 detail keys, numbers only).
    saveProgress({
      type: "result", kind: "emr", itemId: emrCase.id, score: scores.overall, total: 100,
      detail: { coding, medCorrect: med.correct, medTotal: med.total, oasis: oasis.percent, poc: poc.percent, sdoh: sdoh.percent, overall: scores.overall, locked: state.status === "Locked" },
    });
  }

  function showMe(page: string, quote: string) {
    packetRef.current?.goToQuote(page, quote);
  }

  function setMedAnswer(index: number, answer: MedicationAnswer) {
    const next = emrCase.medicationReview.map((_, i) => (i === index ? answer : medAnswers[i] ?? ""));
    persist({ ...state, medAnswers: next });
  }

  function checkMedicationReview() {
    setMedResult(scoreMedicationReview(emrCase, medAnswers));
  }

  function openPacketPage(pageTitle: string) {
    packetRef.current?.goToTitle(pageTitle);
  }

  // "Use this code" fills the coding row the learner last clicked into. The
  // text goes in as the code itself; lookup and scoring normalize it as usual.
  const targetIdx = focusedRowIdx < state.rows.length ? focusedRowIdx : 0;
  const targetRow = state.rows[targetIdx];
  const targetLabel = !targetRow || targetRow.slot === "primary"
    ? "Principal diagnosis"
    : `Other pertinent diagnosis ${state.rows.filter((r) => r.slot === "secondary").indexOf(targetRow) + 1}`;

  function applySearchedCode(code: string) {
    // In Step 5 the search fills the SDOH row the learner last clicked into.
    if (rightTab === "sdoh" && reviewUnlocked) {
      const rows = sdohCodes.length > 0 ? [...sdohCodes] : [""];
      rows[Math.min(sdohTarget, rows.length - 1)] = code;
      persist({ ...state, sdohCodes: rows });
      return;
    }
    updateRow(targetIdx, { code });
    setRightTab("coding");
  }

  function submitQuery() {
    const q = state.queryRegarding.trim();
    const question = state.queryText.trim();
    const leadingPhrases = ["isn't it", "don't you think", "wouldn't you say", "shouldn't we just code", "right?"];
    const isLeading = leadingPhrases.some((p) => question.toLowerCase().includes(p));
    const isQuestion = question.endsWith("?");
    let feedback: string;
    if (!question || !q) {
      feedback = "A query needs both a document to reference and an actual question — fill in both fields before sending.";
    } else if (isLeading) {
      feedback = "This reads as a leading query — it suggests the answer instead of asking the physician to clarify. A compliant version: \"The discharge summary and the day-3 progress note give different ejection fraction findings. Can you confirm whether the heart failure is systolic or diastolic, and whether it is acute, chronic, or acute on chronic?\"";
    } else if (!isQuestion) {
      feedback = "A query should be phrased as a clear question, not a statement. Compliant example: \"Can you confirm whether the heart failure is systolic or diastolic, based on the echo result?\"";
    } else {
      feedback = "This query is non-leading and asks the physician to confirm specific, clinically relevant facts rather than suggesting the answer. Coding can proceed once the physician responds.";
    }
    setQueryFeedback(feedback);
    persist({ ...state, querySubmitted: true });
  }

  function submitReturn() {
    const hasQueryNeeded = !!emrCase.answer.queryNeeded;
    const feedback = hasQueryNeeded
      ? "This chart's problem is conflicting physician documentation about the echo result — that's a physician-level conflict, which needs a physician query, not a return to the referring clinician."
      : "This chart's SOC visit note is complete and consistent with the rest of the record for this case. There's no documentation gap here that needs a return — coding can proceed from what's already documented.";
    setReturnFeedback(feedback);
  }

  const dueBase = dueBaseDate(emrCase.patient, emrCase.episodeType);
  const answerCodes = [emrCase.answer.primary, ...emrCase.answer.secondary];

  return (
    <div style={{ maxWidth: "1300px", margin: "0 auto", padding: "0 0 60px" }}>
      <div style={{ background: "#FEF3C7", borderBottom: "1px solid #FDE68A", padding: "8px 16px", fontSize: "12px", color: "#92400E", textAlign: "center" }}>
        <strong>Practice data — fictional patients.</strong> Training demo with fictional patients. Not a real medical record system and not affiliated with any EMR vendor.
      </div>

      {/* Patient banner */}
      <div style={{ padding: "16px 24px", borderBottom: "1px solid var(--border)", background: "var(--bg-2)", display: "flex", flexWrap: "wrap", gap: "20px", alignItems: "center" }}>
        <Link href="/emr-practice" style={{ fontSize: "12px", color: "var(--accent)", textDecoration: "none" }}>← Work queue</Link>
        <div><strong>{emrCase.patient.name}</strong> <span style={{ color: "var(--text-4)" }}>({emrCase.patient.age}{emrCase.patient.sex})</span></div>
        <div style={{ color: "var(--text-4)", fontSize: "13px" }}>MRN {emrCase.patient.mrn}</div>
        <div style={{ color: "var(--text-4)", fontSize: "13px" }}>Payer: {emrCase.patient.payer}</div>
        <div style={{ color: "var(--text-4)", fontSize: "13px" }}>SOC date: {emrCase.patient.socDate}</div>
        {emrCase.patient.rocDate && <div style={{ color: "var(--text-4)", fontSize: "13px" }}>ROC date: {emrCase.patient.rocDate}</div>}
        <div style={{ color: "var(--text-4)", fontSize: "13px" }}>Attending: {emrCase.patient.attendingPhysician}</div>
        <div title={`Due = start-of-care date (resumption-of-care date for a ROC) + 2 days. Demo date: ${DEMO_DATE}.`} style={{ fontSize: "13px", color: isOverdue(dueBase) && !locked ? "var(--danger-text)" : "var(--text-4)", fontWeight: isOverdue(dueBase) && !locked ? 700 : 400 }}>
          Coding due: {dueDate(dueBase)}{isOverdue(dueBase) && !locked ? " (overdue)" : ""}
        </div>
        <div data-testid="time-on-chart" title="Counts while this chart is open in a visible tab. Stops when the chart is locked." style={{ marginLeft: "auto", fontSize: "13px", color: "var(--text-3)", fontVariantNumeric: "tabular-nums" }}>
          Time on chart: <strong style={{ color: "var(--text-1)" }}>{clockLabel(elapsed)}</strong>
        </div>
        <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--accent)" }}>{state.status}</div>
      </div>

      {/* On a narrow screen the packet and the coding pane stack. */}
      <style>{`@media (max-width: 900px) { .emr-split { grid-template-columns: minmax(0, 1fr) !important; } .emr-packet-grid { grid-template-columns: minmax(0, 1fr) !important; } .emr-packet-grid nav { max-height: 190px !important; border-right: none !important; border-bottom: 1px solid var(--border); } }`}</style>
      <div className="emr-split" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.15fr) minmax(0, 1fr)", gap: "0" }}>
        {/* Left: referral packet */}
        <div style={{ borderRight: "1px solid var(--border)", minHeight: "70vh" }}>
          <PacketViewer ref={packetRef} emrCase={emrCase} includeReview={reviewUnlocked} />
        </div>

        {/* Right: coding + medication review */}
        <div style={{ padding: "0 20px 20px" }}>
          <div role="tablist" aria-label="Coder work" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", borderBottom: "1px solid var(--border)", margin: "0 -20px 16px", padding: "0 12px" }}>
            {([
              ["coding", "Coding"],
              ["medications", `Medication review (${emrCase.medicationReview.length})`],
              ...(caseReview ? [
                ["oasis", `3 · OASIS (${caseReview.oasisReview.length})`],
                ["poc", `4 · Plan of Care (${caseReview.pocReview.length})`],
                ["sdoh", "5 · SDOH"],
              ] : []),
            ] as [typeof rightTab, string][]).map(([key, label]) => {
              const locked = (key === "oasis" || key === "poc" || key === "sdoh") && !reviewUnlocked;
              return (
              <button
                key={key}
                role="tab"
                aria-selected={rightTab === key}
                aria-disabled={locked || undefined}
                title={locked ? "Opens after your first Submit to QA" : undefined}
                onClick={() => setRightTab(key)}
                style={{
                  padding: "11px 12px", fontSize: "13px", fontWeight: 700, border: "none", borderBottom: rightTab === key ? "2px solid var(--accent)" : "2px solid transparent",
                  background: "transparent", color: rightTab === key ? "var(--accent)" : "var(--text-3)", cursor: "pointer", opacity: locked ? 0.6 : 1,
                }}
              >
                {locked ? "🔒 " : ""}{label}
              </button>
              );
            })}
            <button type="button" onClick={() => setCodeSearchOpen(true)} style={{ ...btnStyle("secondary"), marginLeft: "auto", padding: "6px 12px" }}>
              Code search (Ctrl+K)
            </button>
          </div>

          {(rightTab === "oasis" || rightTab === "poc" || rightTab === "sdoh") && caseReview && !reviewUnlocked && (
            <p data-testid="review-locked" style={{ fontSize: "13px", color: "var(--text-2)", lineHeight: 1.6 }}>
              Steps 3-5 open after your first <strong>Submit to QA</strong> on the Coding tab. Then the OASIS-E2 excerpt and
              the Plan of Care draft are added to the end of the packet.
            </p>
          )}
          {caseReview && reviewUnlocked && (rightTab === "oasis" || rightTab === "poc" || rightTab === "sdoh") && (
            <div>
              {rightTab === "oasis" && (
                <ReviewItemsStep kind="oasis" items={caseReview.oasisReview} answers={oasisAnswers}
                  onChange={(id, a) => persist({ ...state, oasisAnswers: { ...oasisAnswers, [id]: a } })}
                  result={review?.oasis ?? null} onShowMe={showMe} />
              )}
              {rightTab === "poc" && (
                <ReviewItemsStep kind="poc" items={caseReview.pocReview} answers={pocAnswers}
                  onChange={(id, a) => persist({ ...state, pocAnswers: { ...pocAnswers, [id]: a } })}
                  result={review?.poc ?? null} onShowMe={showMe} />
              )}
              {rightTab === "sdoh" && (
                <SdohStep review={caseReview} codes={sdohCodes} onChange={(codes) => persist({ ...state, sdohCodes: codes })}
                  targetIndex={sdohTarget} onTarget={setSdohTarget} codeLookup={codeLookup}
                  result={review?.sdoh ?? null} onShowMe={showMe} />
              )}
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", margin: "4px 0 0" }}>
                {rightTab !== "sdoh" && (
                  <button type="button" onClick={() => setRightTab(rightTab === "oasis" ? "poc" : "sdoh")} style={btnStyle("secondary")}>
                    Next: {rightTab === "oasis" ? "Plan of Care" : "SDOH"} →
                  </button>
                )}
                <button type="button" onClick={submitReview} style={btnStyle("primary")}>Submit review (Steps 3-5)</button>
                <span style={{ fontSize: "12px", color: "var(--text-3)" }}>Scores OASIS, Plan of Care and SDOH together. Your coding score does not change.</span>
              </div>
              <p data-testid="reviewed-by" style={{ fontSize: "12px", color: "var(--text-3)", margin: "10px 0 0" }}>Reviewed by a working coder: {caseReview.reviewedBy}</p>
              {review && <ReviewSummary scores={review.scores} review={caseReview} />}
            </div>
          )}

          {rightTab === "medications" && (
            <MedicationReview
              emrCase={emrCase}
              answers={medAnswers}
              onChange={setMedAnswer}
              result={medResult}
              onCheck={checkMedicationReview}
              onOpenPage={openPacketPage}
            />
          )}

          <div style={{ display: rightTab === "coding" ? "block" : "none" }}>
          <CodeRowEditor
            row={primaryRow}
            label="Principal diagnosis"
            onChange={(patch) => updateRow(state.rows.indexOf(primaryRow), patch)}
            onFocus={() => setFocusedRowIdx(state.rows.indexOf(primaryRow))}
            isTarget={targetRow === primaryRow}
            codeLookup={codeLookup}
          />

          {secondaryRows.map((row, i) => {
            const idx = state.rows.indexOf(row);
            return (
              <div key={idx} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <CodeRowEditor
                    row={row}
                    label={`Other pertinent diagnosis ${i + 1}`}
                    onChange={(patch) => updateRow(idx, patch)}
                    onFocus={() => setFocusedRowIdx(idx)}
                    isTarget={targetIdx === idx}
                    codeLookup={codeLookup}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "22px" }}>
                  <button type="button" aria-label={`Move diagnosis ${i + 1} up`} onClick={() => moveSecondaryRow(idx, -1)} disabled={i === 0}
                    style={{ width: "26px", height: "26px", border: "1px solid var(--border)", borderRadius: "4px", background: "var(--bg-2)", cursor: "pointer" }}>↑</button>
                  <button type="button" aria-label={`Move diagnosis ${i + 1} down`} onClick={() => moveSecondaryRow(idx, 1)} disabled={i === secondaryRows.length - 1}
                    style={{ width: "26px", height: "26px", border: "1px solid var(--border)", borderRadius: "4px", background: "var(--bg-2)", cursor: "pointer" }}>↓</button>
                  <button type="button" aria-label={`Remove diagnosis ${i + 1}`} onClick={() => removeSecondaryRow(idx)}
                    style={{ width: "26px", height: "26px", border: "1px solid var(--border)", borderRadius: "4px", background: "var(--bg-2)", cursor: "pointer", color: "var(--danger-text)" }}>×</button>
                </div>
              </div>
            );
          })}

          {secondaryRows.length < 6 && (
            <button type="button" onClick={addSecondaryRow} style={{ marginBottom: "16px", padding: "8px 14px", borderRadius: "6px", border: "1px dashed var(--border)", background: "transparent", color: "var(--accent)", cursor: "pointer", fontSize: "13px" }}>
              + Add other pertinent diagnosis
            </button>
          )}

          <div style={{ marginBottom: "16px" }}>
            <label htmlFor="qa-notes" style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>Coding notes for QA</label>
            <textarea id="qa-notes" value={state.codingNotesForQA} onChange={(e) => persist({ ...state, codingNotesForQA: e.target.value })}
              rows={3} style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-1)", fontSize: "13px", boxSizing: "border-box" }} />
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
            <button type="button" onClick={saveDraft} style={btnStyle("secondary")}>Save Draft (Ctrl+S)</button>
            <button type="button" onClick={checkMyCoding} style={btnStyle("secondary")}>Check my coding</button>
            <button type="button" onClick={submitToQA} style={btnStyle("primary")}>Submit to QA</button>
            <button type="button" onClick={() => setQueryModalOpen(true)} style={btnStyle("secondary")}>Query the physician</button>
            <button type="button" onClick={() => setReturnModalOpen(true)} style={btnStyle("secondary")}>Return to clinician</button>
            <button type="button" onClick={() => setShowAnswer((s) => !s)} style={btnStyle("secondary")}>{showAnswer ? "Hide answer" : "Show answer"}</button>
          </div>

          <div style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "16px" }}>
            Attempts: {state.attempts} · Best score: {state.attempts > 0 ? `${state.bestScore}%` : "—"}
          </div>

          {queryFeedback && (
            <div style={feedbackBoxStyle(queryFeedback.startsWith("This query is non-leading"))}>{queryFeedback}</div>
          )}
          {state.querySubmitted && emrCase.answer.queryNeeded?.knownCodes && (
            <div style={feedbackBoxStyle(true)}>{emrCase.answer.queryNeeded.knownCodes}</div>
          )}
          {returnFeedback && (
            <div style={feedbackBoxStyle(false)}>{returnFeedback}</div>
          )}

          {state.attempts > 0 && state.tookSec !== undefined && (
            <div data-testid="took-time" style={{ fontSize: "13px", marginBottom: "12px" }}>
              You took <strong>{minutesLabel(state.tookSec)}</strong> on this chart.
            </div>
          )}

          {lastResult && (
            <FeedbackPanel result={lastResult} emrCase={emrCase} />
          )}

          {medResult && (
            <div data-testid="med-score-summary" style={{ marginTop: "12px", padding: "12px 14px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--bg-2)", fontSize: "13px" }}>
              <strong style={{ fontSize: "14px" }}>Medication review: {medResult.correct}/{medResult.total}</strong>
              <span style={{ color: "var(--text-3)" }}> — scored separately; it does not change the coding score above. </span>
              <button type="button" onClick={() => setRightTab("medications")} style={{ border: "none", background: "transparent", color: "var(--accent)", cursor: "pointer", fontSize: "13px", fontWeight: 600, padding: 0, textDecoration: "underline" }}>
                See each medicine
              </button>
            </div>
          )}

          {showAnswer && (
            <div style={{ marginTop: "16px", padding: "14px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--bg-2)" }}>
              <h3 style={{ fontSize: "13px", fontWeight: 700, marginBottom: "8px" }}>Full answer key</h3>
              {emrCase.answer.queryNeeded ? (
                <p style={{ fontSize: "13px" }}><strong>Correct action: query the physician.</strong> {emrCase.answer.queryNeeded.reason}</p>
              ) : (
                <ul style={{ paddingLeft: "18px", fontSize: "13px", lineHeight: 1.7 }}>
                  {answerCodes.map((a) => (
                    <li key={a.code}>
                      <strong>{a.code}</strong> ({codeLookup?.[a.code] ?? "…"}) — {a.why} <em>({a.guideline})</em>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          </div>
        </div>
      </div>

      <CodeSearchPanel
        open={codeSearchOpen}
        onClose={() => setCodeSearchOpen(false)}
        onUse={applySearchedCode}
        targetLabel={rightTab === "sdoh" && reviewUnlocked ? `SDOH code ${Math.min(sdohTarget, Math.max(0, sdohCodes.length - 1)) + 1}` : targetLabel}
      />

      {queryModalOpen && (
        <QueryModal
          emrCase={emrCase}
          state={state}
          onChange={(patch) => persist({ ...state, ...patch })}
          onSubmit={() => { submitQuery(); setQueryModalOpen(false); }}
          onClose={() => setQueryModalOpen(false)}
        />
      )}
      {returnModalOpen && (
        <ReturnModal onSubmit={() => { submitReturn(); setReturnModalOpen(false); }} onClose={() => setReturnModalOpen(false)} />
      )}
    </div>
  );
}

function btnStyle(kind: "primary" | "secondary"): React.CSSProperties {
  return {
    padding: "9px 16px", borderRadius: "7px", fontSize: "13px", fontWeight: 600, cursor: "pointer",
    border: kind === "primary" ? "none" : "1px solid var(--border)",
    background: kind === "primary" ? "var(--accent-fill)" : "var(--bg-2)",
    color: kind === "primary" ? "white" : "var(--text-2)",
  };
}

function feedbackBoxStyle(positive: boolean): React.CSSProperties {
  return {
    padding: "10px 14px", borderRadius: "8px", fontSize: "13px", marginBottom: "16px",
    background: positive ? "#D1FAE5" : "#FEF3C7",
    color: positive ? "#065F46" : "#92400E",
    border: `1px solid ${positive ? "#A7F3D0" : "#FDE68A"}`,
  };
}

function CodeRowEditor({ row, label, onChange, onFocus, isTarget, codeLookup }: {
  row: CodeRow;
  label: string;
  onChange: (patch: Partial<CodeRow>) => void;
  onFocus: () => void;
  /** True for the row the Code Search panel's "Use this code" will fill. */
  isTarget: boolean;
  codeLookup: Record<string, string> | null;
}) {
  const id = `code-${label.replace(/\s+/g, "-").toLowerCase()}`;
  const trimmed = row.code.trim();
  // The box always shows exactly what the learner typed (no forced
  // uppercasing here) — normalization only happens for the lookup/scoring
  // below, via normalizeIcdCode.
  const isMultiple = trimmed !== "" && looksLikeMultipleCodes(trimmed);
  const normalized = trimmed !== "" ? normalizeIcdCode(trimmed) : "";
  // A typed code that isn't in this chart's list is looked up in the full
  // FY2027 list: only the one chunk for its first letter is fetched.
  const needsFullList = trimmed !== "" && !isMultiple && !!codeLookup && !codeLookup[normalized] && /^[A-Z]/.test(normalized);
  const chunk = useIcdChunk(needsFullList ? normalized[0] : null);
  const info = trimmed !== "" && !isMultiple && codeLookup ? describeTypedCode(normalized, codeLookup, chunk) : null;
  const digitFix = trimmed !== "" && !isMultiple ? leadingDigitCorrection(trimmed) : null;

  let statusMessage: string;
  if (trimmed === "") {
    statusMessage = "Type a code to look up its official description.";
  } else if (isMultiple) {
    statusMessage = "One code per row — use \"+ Add other pertinent diagnosis\" for the next code.";
  } else if (!info || info.kind === "loading") {
    statusMessage = TYPED_CODE_TEXT.loading;
  } else if (info.kind === "chart") {
    statusMessage = info.description;
  } else if (info.kind === "other") {
    statusMessage = `${info.description} ${TYPED_CODE_TEXT.notInChart}`;
  } else if (info.kind === "partial") {
    statusMessage = TYPED_CODE_TEXT.partial;
  } else {
    statusMessage = `${TYPED_CODE_TEXT.invalid}. Check the letter/number and the dot.`;
  }

  return (
    <div onFocusCapture={onFocus} data-code-target={isTarget ? "true" : undefined} style={{ marginBottom: "12px", padding: "10px", border: isTarget ? "1px solid var(--accent)" : "1px solid var(--border)", borderRadius: "8px", background: "var(--bg-2)" }}>
      <label htmlFor={id} style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "6px" }}>
        {label}
        {isTarget && <span style={{ fontWeight: 400, color: "var(--text-3)", marginLeft: "8px" }}>· Code search fills this row</span>}
      </label>
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <input id={id} type="text" value={row.code} placeholder="ICD-10-CM code"
          onChange={(e) => onChange({ code: e.target.value })}
          onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
          style={{ width: "140px", padding: "7px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-1)", fontSize: "13px" }} />
        <select aria-label={`${label} onset or exacerbation`} value={row.onsetOrExacerbation} onChange={(e) => onChange({ onsetOrExacerbation: e.target.value as CodeRow["onsetOrExacerbation"] })}
          style={{ padding: "7px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-1)", fontSize: "13px" }}>
          <option value="">O/E</option>
          <option value="onset">Onset</option>
          <option value="exacerbation">Exacerbation</option>
        </select>
        <input aria-label={`${label} date`} type="date" value={row.date} onChange={(e) => onChange({ date: e.target.value })}
          style={{ padding: "7px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-1)", fontSize: "13px" }} />
      </div>
      <div style={{ fontSize: "12px", color: "var(--text-4)", marginTop: "6px", minHeight: "16px" }}>
        {statusMessage}
      </div>
      {digitFix && (
        <div style={{ fontSize: "12px", color: "#D97706", marginTop: "2px" }}>
          Read as {normalized} — ICD-10-CM codes start with a letter ({digitFix}), not the number {digitFix === "I" ? "1" : "0"}.
        </div>
      )}
      <input aria-label={`${label} coding note`} type="text" placeholder="Coding note (optional)" value={row.codingNote}
        onChange={(e) => onChange({ codingNote: e.target.value })}
        style={{ width: "100%", marginTop: "6px", padding: "6px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-1)", fontSize: "12px", boxSizing: "border-box" }} />
    </div>
  );
}

function FeedbackPanel({ result, emrCase }: { result: ScoreResult; emrCase: EmrCase }) {
  const icon = { correct: "✓", "wrong-position": "⚠", wrong: "✗", empty: "—" };
  const color = { correct: "#059669", "wrong-position": "#D97706", wrong: "var(--danger-text)", empty: "var(--text-4)" };
  return (
    <div style={{ marginTop: "8px", padding: "14px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--bg-2)" }}>
      <h3 style={{ fontSize: "14px", fontWeight: 800, marginBottom: "8px" }}>Score: {result.score}%</h3>
      <ul style={{ paddingLeft: "0", listStyle: "none", fontSize: "13px", lineHeight: 1.6 }}>
        {result.rowResults.map((r, i) => (
          <li key={i} style={{ marginBottom: "6px" }}>
            <span style={{ color: color[r.status], fontWeight: 800, marginRight: "6px" }}>{icon[r.status]}</span>
            <strong>{r.row.code || "(blank)"}</strong>
            {r.status === "correct" && r.matchedAnswer && <span> — correct. {r.matchedAnswer.why} <em>({r.matchedAnswer.guideline})</em></span>}
            {r.status === "wrong-position" && r.matchedAnswer && <span> — correct code, wrong position. {r.matchedAnswer.why} <em>({r.matchedAnswer.guideline})</em></span>}
            {r.status === "wrong" && r.matchedMistake && <span> — {r.matchedMistake.whyWrong}</span>}
            {r.status === "wrong" && !r.matchedMistake && <span> — not part of this chart&apos;s answer key.</span>}
          </li>
        ))}
      </ul>
      {result.missingRequired.length > 0 && (
        <div style={{ marginTop: "10px" }}>
          <strong style={{ fontSize: "13px" }}>Missing required code(s):</strong>
          <ul style={{ paddingLeft: "18px", fontSize: "13px", lineHeight: 1.6 }}>
            {result.missingRequired.map((m) => (
              <li key={m.code}><strong>{m.code}</strong> — {m.why} <em>({m.guideline})</em></li>
            ))}
          </ul>
        </div>
      )}
      {emrCase.answer.queryNeeded && (
        <p style={{ marginTop: "10px", fontSize: "13px", color: "#92400E" }}>
          This chart&apos;s correct action is a physician query, not a coded diagnosis list. {emrCase.answer.queryNeeded.reason}
        </p>
      )}
    </div>
  );
}

function QueryModal({ emrCase, state, onChange, onSubmit, onClose }: {
  emrCase: EmrCase;
  state: SavedState;
  onChange: (patch: Partial<SavedState>) => void;
  onSubmit: () => void;
  onClose: () => void;
}) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Query the physician" style={modalOverlayStyle}>
      <div style={modalBoxStyle}>
        <h2 style={{ fontSize: "16px", fontWeight: 800, marginBottom: "12px" }}>Query the physician</h2>
        <label style={fieldLabelStyle} htmlFor="query-to">To</label>
        <input id="query-to" type="text" value={state.queryTo} onChange={(e) => onChange({ queryTo: e.target.value })} style={fieldInputStyle} />
        <label style={fieldLabelStyle} htmlFor="query-regarding">Regarding (document)</label>
        <input id="query-regarding" type="text" placeholder="e.g. Hospital Discharge Summary" value={state.queryRegarding} onChange={(e) => onChange({ queryRegarding: e.target.value })} style={fieldInputStyle} />
        <label style={fieldLabelStyle} htmlFor="query-question">Question</label>
        <textarea id="query-question" rows={4} value={state.queryText} onChange={(e) => onChange({ queryText: e.target.value })} style={{ ...fieldInputStyle, resize: "vertical" }} />
        <p style={{ fontSize: "11px", color: "var(--text-4)", marginTop: "4px" }}>
          Attending physician for {emrCase.patient.name}: {emrCase.patient.attendingPhysician}.
        </p>
        {emrCase.answer.queryNeeded?.compliantExample && (
          <p style={{ fontSize: "11px", color: "var(--text-4)", marginTop: "8px", fontStyle: "italic" }}>
            Compliant example: &ldquo;{emrCase.answer.queryNeeded.compliantExample}&rdquo;
          </p>
        )}
        <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
          <button type="button" onClick={onSubmit} style={btnStyle("primary")}>Send query</button>
          <button type="button" onClick={onClose} style={btnStyle("secondary")}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function ReturnModal({ onSubmit, onClose }: { onSubmit: () => void; onClose: () => void }) {
  const [note, setNote] = useState("");
  return (
    <div role="dialog" aria-modal="true" aria-label="Return to clinician" style={modalOverlayStyle}>
      <div style={modalBoxStyle}>
        <h2 style={{ fontSize: "16px", fontWeight: 800, marginBottom: "12px" }}>Return to clinician</h2>
        <label style={fieldLabelStyle} htmlFor="return-note">Describe the documentation gap</label>
        <textarea id="return-note" rows={4} value={note} onChange={(e) => setNote(e.target.value)} style={{ ...fieldInputStyle, resize: "vertical" }} />
        <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
          <button type="button" onClick={onSubmit} style={btnStyle("primary")}>Return chart</button>
          <button type="button" onClick={onClose} style={btnStyle("secondary")}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

const modalOverlayStyle: React.CSSProperties = {
  position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50,
};
const modalBoxStyle: React.CSSProperties = {
  background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "10px", padding: "20px", width: "min(480px, 90vw)",
};
const fieldLabelStyle: React.CSSProperties = { display: "block", fontSize: "12px", fontWeight: 600, marginTop: "10px", marginBottom: "4px" };
const fieldInputStyle: React.CSSProperties = { width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-2)", color: "var(--text-1)", fontSize: "13px", boxSizing: "border-box" };
