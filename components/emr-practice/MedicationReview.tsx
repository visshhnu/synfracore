"use client";
// EMR v2.1 Part 3 — the Medication review tab. For every medicine on the
// Medication Profile the learner decides whether a documented diagnosis
// supports it. A coder can never code a diagnosis from a medicine alone.
// Scored on its own ("Medication review: x/y"); the coding score is not
// touched (lib/emr-practice/medicationScoring.ts).
import type { EmrCase } from "@/lib/data/emr/types";
import { NO_DX, NO_DX_LABEL, QUERY_WORTHY_NOTE, type MedicationAnswer, type MedicationScore } from "@/lib/emr-practice/medicationScoring";

export default function MedicationReview({ emrCase, answers, onChange, result, onCheck, onOpenPage }: {
  emrCase: EmrCase;
  answers: MedicationAnswer[];
  onChange: (index: number, answer: MedicationAnswer) => void;
  result: MedicationScore | null;
  onCheck: () => void;
  onOpenPage: (pageTitle: string) => void;
}) {
  const answered = emrCase.medicationReview.filter((_, i) => !!answers[i]).length;

  return (
    <div>
      <p style={{ fontSize: "13px", color: "var(--text-2)", lineHeight: 1.6, margin: "0 0 14px" }}>
        For each medicine, decide: does a diagnosis that is <strong>documented in this packet</strong> match it?
        A medicine on its own is never a reason to add a code. If no document names the matching diagnosis,
        don&apos;t code it from the medicine.
      </p>

      {emrCase.medicationReview.map((entry, i) => {
        const given = answers[i] ?? "";
        const supportedChosen = given !== "" && given !== NO_DX;
        const row = result?.rows[i];
        const name = `med-${i}`;
        return (
          <fieldset key={i} style={{ border: "1px solid var(--border)", borderRadius: "8px", padding: "10px 12px", margin: "0 0 12px", background: "var(--bg-2)" }}>
            <legend style={{ fontSize: "13px", fontWeight: 700, padding: "0 6px" }}>{entry.med}</legend>

            <label style={{ display: "flex", gap: "8px", alignItems: "flex-start", fontSize: "13px", marginBottom: "6px", cursor: "pointer" }}>
              <input type="radio" name={name} checked={supportedChosen} onChange={() => onChange(i, emrCase.documentedDiagnoses[0])} style={{ marginTop: "3px" }} />
              <span>Supported by a documented diagnosis</span>
            </label>
            {supportedChosen && (
              <div style={{ margin: "0 0 8px 24px" }}>
                <label htmlFor={`${name}-dx`} style={{ display: "block", fontSize: "12px", color: "var(--text-3)", marginBottom: "3px" }}>Which documented diagnosis?</label>
                <select
                  id={`${name}-dx`}
                  value={given}
                  onChange={(e) => onChange(i, e.target.value)}
                  style={{ width: "100%", padding: "7px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-1)", fontSize: "13px" }}
                >
                  {emrCase.documentedDiagnoses.map((dx) => <option key={dx} value={dx}>{dx}</option>)}
                </select>
              </div>
            )}
            <label style={{ display: "flex", gap: "8px", alignItems: "flex-start", fontSize: "13px", cursor: "pointer" }}>
              <input type="radio" name={name} checked={given === NO_DX} onChange={() => onChange(i, NO_DX)} style={{ marginTop: "3px" }} />
              <span>{NO_DX_LABEL}</span>
            </label>

            {row && (
              <div
                data-testid={`med-result-${i}`}
                style={{
                  marginTop: "10px", padding: "8px 10px", borderRadius: "6px", fontSize: "13px", lineHeight: 1.55,
                  background: row.status === "correct" ? "#D1FAE5" : "#FEF3C7",
                  color: row.status === "correct" ? "#065F46" : "#92400E",
                  border: `1px solid ${row.status === "correct" ? "#A7F3D0" : "#FDE68A"}`,
                }}
              >
                <strong>{row.status === "correct" ? "✓ Correct." : row.status === "empty" ? "— Not answered." : "✗ Not quite."}</strong>{" "}
                {row.status !== "correct" && (
                  <span>Answer: {row.expected === NO_DX ? NO_DX_LABEL : `supported by “${row.expected}”`}. </span>
                )}
                {entry.reason}{" "}
                {entry.queryWorthy && <strong data-testid={`med-query-${i}`}>{QUERY_WORTHY_NOTE} </strong>}
                <button
                  type="button"
                  onClick={() => onOpenPage(entry.sourceDoc)}
                  style={{ border: "none", background: "transparent", padding: 0, color: "inherit", textDecoration: "underline", cursor: "pointer", fontSize: "13px", fontWeight: 600 }}
                >
                  Open: {entry.sourceDoc}
                </button>
                {entry.evidence && (
                  <div style={{ marginTop: "4px", fontStyle: "italic" }}>Document line: &ldquo;{entry.evidence}&rdquo;</div>
                )}
              </div>
            )}
          </fieldset>
        );
      })}

      <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
        <button type="button" onClick={onCheck} style={{ padding: "9px 16px", borderRadius: "7px", fontSize: "13px", fontWeight: 600, cursor: "pointer", border: "1px solid var(--border)", background: "var(--bg-2)", color: "var(--text-2)" }}>
          Check medication review
        </button>
        <span style={{ fontSize: "12px", color: "var(--text-3)" }}>{answered} of {emrCase.medicationReview.length} answered</span>
      </div>

      {result && (
        <p data-testid="med-score" style={{ fontSize: "14px", fontWeight: 800, margin: "14px 0 0" }}>
          Medication review: {result.correct}/{result.total}
          <span style={{ fontSize: "12px", fontWeight: 400, color: "var(--text-3)", marginLeft: "8px" }}>Shown separately — it does not change your coding score.</span>
        </p>
      )}
    </div>
  );
}
