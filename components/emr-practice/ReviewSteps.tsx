"use client";
// EMR v3 — Step 3 (OASIS review), Step 4 (Plan of Care review), Step 5
// (SDOH codes) and the Summary card. Scoring lives in
// lib/emr-practice/reviewScoring.ts; this file only renders.
import type { CaseReview, ReviewEvidence, ReviewItem } from "@/lib/data/emr/types";
import {
  ACTION_LABELS, answerText, keyText,
  type ReviewAnswer, type ReviewScore, type SdohScore, type SubScores,
} from "@/lib/emr-practice/reviewScoring";
import { normalizeIcdCode } from "@/lib/emr-practice/normalizeIcdCode";
import { describeTypedCode, TYPED_CODE_TEXT } from "@/lib/emr-practice/icdSearch";
import { useIcdChunk } from "@/lib/emr-practice/icdChunks";

type ShowMe = (page: string, quote: string) => void;

const OK = { bg: "#D1FAE5", fg: "#065F46", border: "#A7F3D0" };
const NO = { bg: "#FEF3C7", fg: "#92400E", border: "#FDE68A" };

const linkBtn: React.CSSProperties = {
  border: "none", background: "transparent", padding: 0, color: "inherit", textDecoration: "underline",
  cursor: "pointer", fontSize: "13px", fontWeight: 600, textAlign: "left",
};

export function ShowMeLinks({ evidence, onShowMe }: { evidence: ReviewEvidence[]; onShowMe: ShowMe }) {
  return (
    <span style={{ display: "inline-flex", gap: "10px", flexWrap: "wrap" }}>
      {evidence.map((ev, i) => (
        <button key={i} type="button" onClick={() => onShowMe(ev.page, ev.quote)} style={linkBtn}>
          Show me: {ev.page}
        </button>
      ))}
    </span>
  );
}

export function ReviewItemsStep({ kind, items, answers, onChange, result, onShowMe }: {
  kind: "oasis" | "poc";
  items: ReviewItem[];
  answers: Record<string, ReviewAnswer>;
  onChange: (itemId: string, answer: ReviewAnswer) => void;
  result: ReviewScore | null;
  onShowMe: ShowMe;
}) {
  const answered = items.filter((i) => answers[i.itemId]?.status).length;
  return (
    <div>
      <p style={introStyle}>
        {kind === "oasis" ? (
          <>Compare each OASIS-E2 answer with the rest of the packet (the excerpt is at the end of the packet). Mark it
            <strong> Consistent</strong> or <strong>Inconsistent</strong>. For an inconsistent one, choose what you do: a clinician&apos;s
            answer is <strong>flagged to the clinician</strong> with the evidence (a coder never changes an OASIS answer); a wrong
            code in M1021/M1023 you <strong>fix</strong>. Judge M1021/M1023 against the codes you chose in Coding; SDOH codes come in Step 5.</>
        ) : (
          <>Compare each Plan of Care (CMS-485 style) locator with the physician orders, the OASIS excerpt and your final coding.
            Mark it <strong>Consistent</strong> or <strong>Inconsistent</strong>, and for an inconsistent one choose the action: a
            diagnosis code you <strong>fix</strong>; anything else in the plan you <strong>flag to the clinician</strong>.</>
        )}
        {" "}&ldquo;All consistent&rdquo; is a valid answer for an item.
      </p>

      {items.map((item) => {
        const a = answers[item.itemId] ?? { status: "", action: "" };
        const row = result?.rows.find((r) => r.item.itemId === item.itemId);
        const name = `${kind}-${item.itemId}`;
        const title = kind === "poc" ? `Locator ${item.itemId} — ${item.label}` : `${item.itemId} — ${item.label}`;
        return (
          <fieldset key={item.itemId} data-testid={`review-${name}`} style={fieldsetStyle}>
            <legend style={{ fontSize: "13px", fontWeight: 700, padding: "0 6px" }}>{title}</legend>
            <div style={{ fontSize: "13px", marginBottom: "8px" }}>
              <span style={{ color: "var(--text-3)" }}>Shown: </span><strong>{item.shownAnswer}</strong>
            </div>
            <div role="radiogroup" aria-label={`${title}: status`} style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
              {(["consistent", "inconsistent"] as const).map((s) => (
                <label key={s} style={radioLabel}>
                  <input type="radio" name={`${name}-status`} checked={a.status === s}
                    onChange={() => onChange(item.itemId, { ...a, status: s, action: s === "consistent" ? "" : a.action })} />
                  {s === "consistent" ? "Consistent" : "Inconsistent"}
                </label>
              ))}
            </div>
            {a.status === "inconsistent" && (
              <div role="radiogroup" aria-label={`${title}: action`} style={{ display: "flex", gap: "16px", flexWrap: "wrap", margin: "6px 0 0 22px" }}>
                {(["flag to clinician", "fix code"] as const).map((act) => (
                  <label key={act} style={radioLabel}>
                    <input type="radio" name={`${name}-action`} checked={a.action === act}
                      onChange={() => onChange(item.itemId, { ...a, action: act })} />
                    {ACTION_LABELS[act]}
                  </label>
                ))}
              </div>
            )}
            <input type="text" aria-label={`${title}: note (optional)`} placeholder="Note (optional)" maxLength={200}
              value={a.note ?? ""} onChange={(e) => onChange(item.itemId, { ...a, note: e.target.value })}
              style={{ ...inputStyle, width: "100%", marginTop: "8px", fontSize: "12px" }} />

            {row && (
              <div data-testid={`review-result-${name}`} style={resultBox(row.correct)}>
                <div><strong>{row.correct ? "✅ Correct." : row.empty ? "❌ Not answered." : "❌ Not quite."}</strong>{" "}
                  Your answer: {answerText(row.given)}. Key: {keyText(item)}.</div>
                <div style={{ marginTop: "4px" }}><strong>Why:</strong> {item.whyPlain}</div>
                <div style={{ marginTop: "4px" }}><ShowMeLinks evidence={item.evidence} onShowMe={onShowMe} /></div>
                <div style={{ marginTop: "4px" }}><strong>Source:</strong> {item.source}</div>
                <div style={{ marginTop: "4px" }}><strong>What a senior coder does next:</strong> {item.nextStep}</div>
              </div>
            )}
          </fieldset>
        );
      })}
      <p style={{ fontSize: "12px", color: "var(--text-3)", margin: "0 0 12px" }}>{answered} of {items.length} answered</p>
      {result && (
        <p data-testid={`review-score-${kind}`} style={{ fontSize: "14px", fontWeight: 800, margin: "0 0 12px" }}>
          {kind === "oasis" ? "OASIS review" : "Plan of Care review"}: {result.correct}/{result.total}
        </p>
      )}
    </div>
  );
}

/** The OASIS page and line an SDOH item comes from, for "Show me". */
function sdohEvidence(review: CaseReview, fromItem: string): ReviewEvidence | null {
  for (const d of review.docs) {
    const line = d.lines.find((l) => l.startsWith(fromItem + " "));
    if (line) return { page: d.pageTitle, quote: line };
  }
  return null;
}

export function SdohStep({ review, codes, onChange, targetIndex, onTarget, codeLookup, result, onShowMe }: {
  review: CaseReview;
  codes: string[];
  onChange: (codes: string[]) => void;
  targetIndex: number;
  onTarget: (index: number) => void;
  codeLookup: Record<string, string> | null;
  result: SdohScore | null;
  onShowMe: ShowMe;
}) {
  const rows = codes.length > 0 ? codes : [""];
  const set = (i: number, v: string) => onChange(rows.map((c, j) => (j === i ? v : c)));
  return (
    <div>
      <p style={introStyle}>
        Add the social determinants of health (SDOH) codes this chart supports. Use the patient-interview answers on the
        OASIS excerpt (B1300, D0700, M1100, A1255) as a screen, then code what the record documents: guideline I.B.14 lets
        you code SDOH from clinician documentation and signed-off patient reports, and I.C.21.c.17 says to code SDOH when
        the problem is documented. An SDOH code is never the primary diagnosis. If nothing supports a code, leave the rows
        empty. Use Code search (Ctrl+K) or type a code.
      </p>
      <details style={{ fontSize: "12px", color: "var(--text-2)", margin: "0 0 12px" }}>
        <summary style={{ cursor: "pointer", fontWeight: 600 }}>Hint: screen first, then code what is documented (follow your agency&apos;s policy)</summary>
        <ul style={{ margin: "6px 0 0", paddingLeft: "18px", lineHeight: 1.6, listStyle: "disc" }}>
          <li>Screen positive: B1300 or D0700 answer 2, 3 or 4; M1100 row A (lives alone); A1255 answer 0 (Yes). Careful: in A1255, 0 means Yes and 1 means No.</li>
          <li>No code: B1300 or D0700 answer 0 or 1, A1255 answer 1 (No), or any 7 (declines) or 8 (unable to respond).</li>
          <li>A positive screen is not a code. Find the clinician comment or chart line that documents the problem:</li>
          <li>B1300 + needs help reading or understanding health information → Z55.6 (Index: Problem, health literacy)</li>
          <li>D0700 + documented social isolation (cut off from people, stopped going out) → Z60.4 (Index: Isolation, social; &apos;Social isolation&apos; is an inclusion term)</li>
          <li>D0700 + loneliness only → no SDOH code. Loneliness indexes to R45.89, a symptom code that needs the provider&apos;s documentation, so flag it to the clinician.</li>
          <li>M1100 lives alone + a documented risk or unmet need for help at home → Z60.2. Living alone by itself is not coded (I.C.21.c.17).</li>
          <li>A1255 + documented transport problem (missed visits, no ride) → Z59.82 (Index: Unreliable transportation)</li>
        </ul>
        <p style={{ margin: "6px 0 0" }}>
          Index entries are from the FY 2027 ICD-10-CM Index (CDC/NCHS). Z60.4&apos;s title is &apos;Social exclusion and
          rejection&apos;; don&apos;t pick it for the word &apos;lonely&apos;.
        </p>
      </details>

      {rows.map((code, i) => (
        <SdohRow key={i} index={i} code={code} isTarget={targetIndex === i} codeLookup={codeLookup}
          onChange={(v) => set(i, v)} onFocus={() => onTarget(i)}
          onRemove={rows.length > 1 ? () => onChange(rows.filter((_, j) => j !== i)) : undefined} />
      ))}
      {rows.length < 4 && (
        <button type="button" onClick={() => { onChange([...rows, ""]); onTarget(rows.length); }}
          style={{ marginBottom: "14px", padding: "8px 14px", borderRadius: "6px", border: "1px dashed var(--border)", background: "transparent", color: "var(--accent)", cursor: "pointer", fontSize: "13px" }}>
          + Add SDOH code
        </button>
      )}

      {result && (
        <div data-testid="sdoh-result">
          <p data-testid="review-score-sdoh" style={{ fontSize: "14px", fontWeight: 800, margin: "4px 0 8px" }}>
            SDOH: {result.points}/{result.max || 0}{result.max === 0 ? " (no SDOH code applies here)" : ""}
            <span style={{ fontSize: "12px", fontWeight: 400, color: "var(--text-3)", marginLeft: "8px" }}>
              +1 for each correct code, −1 for each wrong code, never below 0.
            </span>
          </p>
          {result.matched.map((a) => {
            const ev = sdohEvidence(review, a.fromItem);
            return (
              <div key={a.code} style={resultBox(true)}>
                <strong>✅ {a.code}</strong> — from {a.fromItem} &ldquo;{a.response}&rdquo;. {a.why}{" "}
                <ShowMeLinks evidence={ev && ev.page !== a.evidence.page ? [a.evidence, ev] : [a.evidence]} onShowMe={onShowMe} />
                <div style={{ marginTop: "4px" }}><strong>Source:</strong> {a.source}</div>
              </div>
            );
          })}
          {result.missed.map((a) => {
            const ev = sdohEvidence(review, a.fromItem);
            return (
              <div key={a.code} style={resultBox(false)}>
                <strong>❌ Missed {a.code}</strong> — {a.fromItem} is &ldquo;{a.response}&rdquo;. {a.why}{" "}
                <ShowMeLinks evidence={ev && ev.page !== a.evidence.page ? [a.evidence, ev] : [a.evidence]} onShowMe={onShowMe} />
                <div style={{ marginTop: "4px" }}><strong>Source:</strong> {a.source}</div>
                <div style={{ marginTop: "4px" }}><strong>What a senior coder does next:</strong> Add {a.code} as an other diagnosis (M1023 and Locator 13), never as the primary.</div>
              </div>
            );
          })}
          {result.wrong.map((w) => {
            const ev = w.explanation ? sdohEvidence(review, w.explanation.fromItem) : null;
            return (
              <div key={w.code} style={resultBox(false)}>
                <strong>❌ {w.code} is not supported (−1)</strong> —{" "}
                {w.explanation
                  ? <>{w.explanation.fromItem} is &ldquo;{w.explanation.response}&rdquo;. {w.explanation.reason}</>
                  : <>no OASIS answer or note in this chart supports it. Code SDOH only from what the clinician documented or the patient reported.</>}
                {" "}{ev && <ShowMeLinks evidence={[ev]} onShowMe={onShowMe} />}
                <div style={{ marginTop: "4px" }}><strong>Source:</strong> ICD-10-CM Official Guidelines I.B.14, I.C.21.c.17{w.explanation ? `; OASIS-E2 Guidance Manual, ${w.explanation.fromItem}` : ""}</div>
                <div style={{ marginTop: "4px" }}><strong>What a senior coder does next:</strong> Remove {w.code}.</div>
              </div>
            );
          })}
          {result.matched.length + result.missed.length + result.wrong.length === 0 && (
            <div style={resultBox(true)}>✅ No SDOH code applies, and you added none.</div>
          )}
        </div>
      )}
    </div>
  );
}

function SdohRow({ index, code, isTarget, codeLookup, onChange, onFocus, onRemove }: {
  index: number;
  code: string;
  isTarget: boolean;
  codeLookup: Record<string, string> | null;
  onChange: (v: string) => void;
  onFocus: () => void;
  onRemove?: () => void;
}) {
  const trimmed = code.trim();
  const normalized = trimmed ? normalizeIcdCode(trimmed) : "";
  const needsFull = !!trimmed && !!codeLookup && !codeLookup[normalized] && /^[A-Z]/.test(normalized);
  const chunk = useIcdChunk(needsFull ? normalized[0] : null);
  const info = trimmed && codeLookup ? describeTypedCode(normalized, codeLookup, chunk) : null;
  let status = "Type a code, or use Code search (Ctrl+K).";
  if (trimmed) {
    if (!info || info.kind === "loading") status = TYPED_CODE_TEXT.loading;
    else if (info.kind === "chart" || info.kind === "other") status = info.description;
    else if (info.kind === "partial") status = TYPED_CODE_TEXT.partial;
    else status = `${TYPED_CODE_TEXT.invalid}. Check the letter/number and the dot.`;
  }
  const id = `sdoh-code-${index + 1}`;
  return (
    <div onFocusCapture={onFocus} data-code-target={isTarget ? "true" : undefined}
      style={{ marginBottom: "10px", padding: "10px", border: isTarget ? "1px solid var(--accent)" : "1px solid var(--border)", borderRadius: "8px", background: "var(--bg-2)" }}>
      <label htmlFor={id} style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "6px" }}>
        SDOH code {index + 1}
        {isTarget && <span style={{ fontWeight: 400, color: "var(--text-3)", marginLeft: "8px" }}>· Code search fills this row</span>}
      </label>
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <input id={id} type="text" value={code} placeholder="e.g. Z..." autoComplete="off"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
          style={{ ...inputStyle, width: "140px" }} />
        {onRemove && (
          <button type="button" aria-label={`Remove SDOH code ${index + 1}`} onClick={onRemove}
            style={{ width: "26px", height: "26px", border: "1px solid var(--border)", borderRadius: "4px", background: "var(--bg-1)", cursor: "pointer", color: "var(--danger-text)" }}>×</button>
        )}
      </div>
      <div style={{ fontSize: "12px", color: "var(--text-4)", marginTop: "6px" }}>{status}</div>
    </div>
  );
}

export function ReviewSummary({ scores, review }: { scores: SubScores; review: CaseReview }) {
  const tiles: [string, number][] = [
    ["Coding", scores.coding], ["Medications", scores.medications], ["OASIS", scores.oasis],
    ["POC", scores.poc], ["SDOH", scores.sdoh], ["Overall", scores.overall],
  ];
  return (
    <section data-testid="review-summary" aria-label="Summary" style={{ marginTop: "16px", padding: "14px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--bg-2)" }}>
      <h3 style={{ fontSize: "14px", fontWeight: 800, margin: "0 0 10px" }}>Summary</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(96px, 1fr))", gap: "8px" }}>
        {tiles.map(([name, v]) => (
          <div key={name} style={{ padding: "8px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: name === "Overall" ? "var(--bg-1)" : "transparent" }}>
            <div style={{ fontSize: "11px", color: "var(--text-3)" }}>{name}</div>
            <div style={{ fontSize: "18px", fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{v}%</div>
          </div>
        ))}
      </div>
      <p style={{ fontSize: "11px", color: "var(--text-3)", margin: "8px 0 0" }}>Overall is the average of the five steps.</p>
      <h4 style={{ fontSize: "13px", fontWeight: 700, margin: "12px 0 6px" }}>Top 3 learning points for this case</h4>
      <ol style={{ margin: 0, paddingLeft: "20px", fontSize: "13px", lineHeight: 1.6, listStyle: "decimal" }}>
        {review.learningPoints.map((p, i) => <li key={i}>{p}</li>)}
      </ol>
    </section>
  );
}

const introStyle: React.CSSProperties = { fontSize: "13px", color: "var(--text-2)", lineHeight: 1.6, margin: "0 0 14px" };
const fieldsetStyle: React.CSSProperties = { border: "1px solid var(--border)", borderRadius: "8px", padding: "10px 12px", margin: "0 0 12px", background: "var(--bg-2)", minWidth: 0 };
const radioLabel: React.CSSProperties = { display: "inline-flex", gap: "6px", alignItems: "center", fontSize: "13px", cursor: "pointer", minHeight: "28px" };
const inputStyle: React.CSSProperties = { padding: "7px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-1)", fontSize: "13px", boxSizing: "border-box" };
function resultBox(ok: boolean): React.CSSProperties {
  const c = ok ? OK : NO;
  return { marginTop: "10px", padding: "8px 10px", borderRadius: "6px", fontSize: "13px", lineHeight: 1.55, background: c.bg, color: c.fg, border: `1px solid ${c.border}` };
}
