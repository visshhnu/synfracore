"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import type { EmrCase } from "@/lib/data/emr/types";
import { scoreCase, type CodeRow, type ScoreResult } from "@/lib/emr-practice/scoring";
import { loadCaseState, saveCaseState } from "@/lib/emr-practice/storage";
import { useCodeLookup } from "@/lib/emr-practice/useCodeLookup";
import { normalizeIcdCode, leadingDigitCorrection, looksLikeMultipleCodes } from "@/lib/emr-practice/normalizeIcdCode";
import AbbreviatedText from "@/components/emr-practice/AbbreviatedText";

type DocKey = "referral" | "faceToFace" | "dischargeSummary" | "historyAndPhysical" | "medicationList" | "planOfCareOrders" | "socVisitNote";

const DOC_TABS: { key: DocKey; label: string }[] = [
  { key: "referral", label: "Referral / Intake" },
  { key: "faceToFace", label: "Face-to-Face Encounter" },
  { key: "dischargeSummary", label: "Hospital Discharge Summary" },
  { key: "historyAndPhysical", label: "History & Physical" },
  { key: "medicationList", label: "Medication Profile" },
  { key: "planOfCareOrders", label: "Physician Orders" },
  { key: "socVisitNote", label: "SOC Visit Note" },
];

type SavedState = {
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
  const [activeDoc, setActiveDoc] = useState<DocKey>("referral");
  const [state, setState] = useState<SavedState>(() => initialState(emrCase));
  const [loaded, setLoaded] = useState(false);
  const [lastResult, setLastResult] = useState<ScoreResult | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [queryModalOpen, setQueryModalOpen] = useState(false);
  const [queryFeedback, setQueryFeedback] = useState<string | null>(null);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnFeedback, setReturnFeedback] = useState<string | null>(null);
  const codeLookup = useCodeLookup();

  useEffect(() => {
    const saved = loadCaseState<SavedState>(emrCase.id);
    if (saved) setState(saved);
    setLoaded(true);
  }, [emrCase.id]);

  const persist = useCallback((next: SavedState) => {
    setState(next);
    saveCaseState(emrCase.id, next);
  }, [emrCase.id]);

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
    const attempts = state.attempts + 1;
    const bestScore = Math.max(state.bestScore, result.score);
    const status = result.score >= 90 ? "Locked" : "Returned";
    persist({ ...state, status, attempts, bestScore });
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

  const docText = emrCase.documents[activeDoc as Exclude<DocKey, "medicationList">];
  const answerCodes = [emrCase.answer.primary, ...emrCase.answer.secondary];

  return (
    <div style={{ maxWidth: "1300px", margin: "0 auto", padding: "0 0 60px" }}>
      <div style={{ background: "#FEF3C7", borderBottom: "1px solid #FDE68A", padding: "8px 16px", fontSize: "12px", color: "#92400E", textAlign: "center" }}>
        Training demo with fictional patients. Not a real medical record system and not affiliated with any EMR vendor.
      </div>

      {/* Patient banner */}
      <div style={{ padding: "16px 24px", borderBottom: "1px solid var(--border)", background: "var(--bg-2)", display: "flex", flexWrap: "wrap", gap: "20px", alignItems: "center" }}>
        <Link href="/emr-practice" style={{ fontSize: "12px", color: "var(--accent)", textDecoration: "none" }}>← Work queue</Link>
        <div><strong>{emrCase.patient.name}</strong> <span style={{ color: "var(--text-4)" }}>({emrCase.patient.age}{emrCase.patient.sex})</span></div>
        <div style={{ color: "var(--text-4)", fontSize: "13px" }}>MRN {emrCase.patient.mrn}</div>
        <div style={{ color: "var(--text-4)", fontSize: "13px" }}>Payer: {emrCase.patient.payer}</div>
        <div style={{ color: "var(--text-4)", fontSize: "13px" }}>{emrCase.episodeType} date: {emrCase.patient.socDate}</div>
        <div style={{ color: "var(--text-4)", fontSize: "13px" }}>Attending: {emrCase.patient.attendingPhysician}</div>
        <div style={{ marginLeft: "auto", fontSize: "13px", fontWeight: 700, color: "var(--accent)" }}>{state.status}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0" }}>
        {/* Left: chart */}
        <div style={{ borderRight: "1px solid var(--border)", minHeight: "70vh" }}>
          <div role="tablist" aria-label="Chart documents" style={{ display: "flex", flexWrap: "wrap", borderBottom: "1px solid var(--border)" }}>
            {DOC_TABS.map((tab) => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={activeDoc === tab.key}
                onClick={() => setActiveDoc(tab.key)}
                style={{
                  padding: "10px 14px", fontSize: "12px", fontWeight: 600, border: "none", borderBottom: activeDoc === tab.key ? "2px solid var(--accent)" : "2px solid transparent",
                  background: "transparent", color: activeDoc === tab.key ? "var(--accent)" : "var(--text-3)", cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div style={{ padding: "20px", background: "var(--bg-1)", margin: "16px", borderRadius: "4px", border: "1px solid var(--border)", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
            <div style={{ fontSize: "11px", color: "var(--text-4)", borderBottom: "1px dashed var(--border)", paddingBottom: "8px", marginBottom: "12px" }}>
              SynfraCore Practice EMR — fictional record — {DOC_TABS.find((t) => t.key === activeDoc)?.label}
            </div>
            {activeDoc === "medicationList" ? (
              <ul style={{ paddingLeft: "20px", lineHeight: 1.8, fontSize: "13px" }}>
                {emrCase.documents.medicationList.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            ) : docText ? (
              <div style={{ fontSize: "13px" }}>
                <AbbreviatedText text={docText} />
              </div>
            ) : (
              <p style={{ color: "var(--text-4)", fontSize: "13px" }}>No document of this type on file for this chart.</p>
            )}
            <div style={{ fontSize: "10px", color: "var(--text-4)", textAlign: "right", marginTop: "16px", borderTop: "1px dashed var(--border)", paddingTop: "6px" }}>Page 1 of 1</div>
          </div>
        </div>

        {/* Right: coding panel */}
        <div style={{ padding: "20px" }}>
          <h2 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "12px" }}>Coding</h2>

          <CodeRowEditor
            row={primaryRow}
            label="Principal diagnosis"
            onChange={(patch) => updateRow(state.rows.indexOf(primaryRow), patch)}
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
                    codeLookup={codeLookup}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "22px" }}>
                  <button type="button" aria-label={`Move diagnosis ${i + 1} up`} onClick={() => moveSecondaryRow(idx, -1)} disabled={i === 0}
                    style={{ width: "26px", height: "26px", border: "1px solid var(--border)", borderRadius: "4px", background: "var(--bg-2)", cursor: "pointer" }}>↑</button>
                  <button type="button" aria-label={`Move diagnosis ${i + 1} down`} onClick={() => moveSecondaryRow(idx, 1)} disabled={i === secondaryRows.length - 1}
                    style={{ width: "26px", height: "26px", border: "1px solid var(--border)", borderRadius: "4px", background: "var(--bg-2)", cursor: "pointer" }}>↓</button>
                  <button type="button" aria-label={`Remove diagnosis ${i + 1}`} onClick={() => removeSecondaryRow(idx)}
                    style={{ width: "26px", height: "26px", border: "1px solid var(--border)", borderRadius: "4px", background: "var(--bg-2)", cursor: "pointer", color: "#DC2626" }}>×</button>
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

          {lastResult && (
            <FeedbackPanel result={lastResult} emrCase={emrCase} />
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

function CodeRowEditor({ row, label, onChange, codeLookup }: {
  row: CodeRow;
  label: string;
  onChange: (patch: Partial<CodeRow>) => void;
  codeLookup: Record<string, string> | null;
}) {
  const id = `code-${label.replace(/\s+/g, "-").toLowerCase()}`;
  const trimmed = row.code.trim();
  // The box always shows exactly what the learner typed (no forced
  // uppercasing here) — normalization only happens for the lookup/scoring
  // below, via normalizeIcdCode.
  const isMultiple = trimmed !== "" && looksLikeMultipleCodes(trimmed);
  const normalized = trimmed !== "" ? normalizeIcdCode(trimmed) : "";
  const description = trimmed !== "" && !isMultiple ? codeLookup?.[normalized] : undefined;
  const digitFix = trimmed !== "" && !isMultiple ? leadingDigitCorrection(trimmed) : null;

  let statusMessage: string;
  if (trimmed === "") {
    statusMessage = "Type a code to look up its official description.";
  } else if (isMultiple) {
    statusMessage = "One code per row — use \"+ Add other pertinent diagnosis\" for the next code.";
  } else if (description) {
    statusMessage = description;
  } else {
    statusMessage = "Not a code used in this chart. Check the letter/number and the dot.";
  }

  return (
    <div style={{ marginBottom: "12px", padding: "10px", border: "1px solid var(--border)", borderRadius: "8px", background: "var(--bg-2)" }}>
      <label htmlFor={id} style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "6px" }}>{label}</label>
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
  const color = { correct: "#059669", "wrong-position": "#D97706", wrong: "#DC2626", empty: "var(--text-4)" };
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
