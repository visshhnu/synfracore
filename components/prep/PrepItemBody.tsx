// Server component: the body of one prep item (answer or terms, teaching
// extras, sources, verification). Rendered on the server at build time,
// so react-markdown never ships to the browser. Raw HTML in markdown is
// not rendered (react-markdown's default), so content can't inject markup.
import ReactMarkdown from "react-markdown";
import type { PrepItem } from "@/lib/data/prep/types";
import { VERIFIED_STATUSES } from "@/lib/data/prep/types";

const md = (text: string) => (
  <div className="prep-md" style={{ fontSize: "14px", lineHeight: 1.7, color: "var(--text-2)" }}>
    <ReactMarkdown>{text}</ReactMarkdown>
  </div>
);

export function VerificationNote({ item }: { item: PrepItem }) {
  const v = item.verification;
  const checked = VERIFIED_STATUSES.includes(v.status);
  const needs = v.status === "needs-verification";
  if (!checked && !needs && !item.volatile) return null;
  return (
    <div style={{ fontSize: "11px", lineHeight: 1.6, marginTop: "10px", color: needs ? "#B45309" : "var(--text-4)" }}>
      {needs && <strong>Needs verification — recheck against current source. </strong>}
      {checked && <strong>Checked {v.checkedOn}. </strong>}
      {v.method}
      {item.volatile && <> Last checked: {item.volatile.lastChecked}.</>}
    </div>
  );
}

export default function PrepItemBody({ item }: { item: PrepItem }) {
  return (
    <div>
      {item.type === "qa" && md(item.answer)}
      {item.type === "glossary" && (
        <dl style={{ display: "grid", gridTemplateColumns: "minmax(90px, max-content) 1fr", gap: "6px 14px", margin: 0, fontSize: "14px", lineHeight: 1.6 }}>
          {item.terms.map((t) => (
            <div key={t.term} style={{ display: "contents" }}>
              <dt style={{ fontWeight: 700, color: "var(--text-1)" }}>{t.term}</dt>
              <dd style={{ margin: 0, color: "var(--text-2)" }}>{t.meaning}</dd>
            </div>
          ))}
        </dl>
      )}
      {item.whyItMatters && (
        <div style={{ marginTop: "10px" }}>
          <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-4)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Why it matters</div>
          {md(item.whyItMatters)}
        </div>
      )}
      {item.mistake && (
        <div style={{ marginTop: "10px", fontSize: "13px", lineHeight: 1.6, color: "var(--text-2)" }}>
          <strong>Common mistake:</strong> {item.mistake.mistake} <strong>Fix:</strong> {item.mistake.fix}
        </div>
      )}
      {item.sources.length > 0 && (
        <div style={{ fontSize: "11px", color: "var(--text-4)", marginTop: "10px" }}>
          Sources:{" "}
          {item.sources.map((s, i) => (
            <span key={s.url}>
              {i > 0 && " · "}
              <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-4)" }}>{s.label}</a>
            </span>
          ))}
        </div>
      )}
      <VerificationNote item={item} />
    </div>
  );
}
