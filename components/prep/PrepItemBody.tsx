// Server component: the body of one prep item (answer, terms, note, chart;
// teaching extras, sources, verification). Rendered on the server at build
// time, so react-markdown never ships to the browser. Raw HTML in markdown
// is not rendered (react-markdown's default), so content can't inject markup.
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import type { Block, ChartItem, PrepItem, Table } from "@/lib/data/prep/types";
import { VERIFIED_STATUSES } from "@/lib/data/prep/types";
import { CODE_DESCRIPTIONS } from "@/lib/data/prep/codeDescriptions";

const md = (text: string) => (
  <div className="prep-md">
    <ReactMarkdown>{text}</ReactMarkdown>
  </div>
);

/** Inline markdown (a table cell): no wrapping <p>. */
const inline = (text: string) => <ReactMarkdown components={{ p: ({ children }) => <>{children}</> }}>{text}</ReactMarkdown>;

function TableBlock({ table }: { table: Table }) {
  return (
    <div className="prep-tw">
      <table className="prep-table">
        <thead>
          <tr>{table.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return <>{blocks.map((b, i) => ("md" in b ? <div key={i}>{md(b.md)}</div> : <TableBlock key={i} table={b.table} />))}</>;
}

function ChartKey({ item }: { item: ChartItem }) {
  return (
    <>
      {item.codes.length > 0 && (
        <>
          <div className="prep-label">Codes and sequence</div>
          <TableBlock table={{
            columns: ["Position", "Code", "Description (FY 2027 code list)", "Why"],
            rows: item.codes.map((c) => [c.position, c.code ? `**${c.code}**` : "—", c.code ? CODE_DESCRIPTIONS[c.code] ?? "" : "", c.why]),
          }} />
        </>
      )}
      <div className="prep-label">OASIS / POC findings</div>
      <ul style={{ margin: "4px 0", paddingLeft: "20px", fontSize: "14px", lineHeight: 1.7, color: "var(--text-2)" }}>
        {item.findings.map((f, i) => <li key={i}>{inline(f)}</li>)}
      </ul>
      <div style={{ marginTop: "8px", fontSize: "13px", lineHeight: 1.6, color: "var(--text-2)" }}><strong>Scoring:</strong> {inline(item.scoring)}</div>
    </>
  );
}

function ChartBody({ item, expanded }: { item: ChartItem; expanded: boolean }) {
  return (
    <div>
      <div style={{ borderLeft: "4px solid var(--text-4)", background: "var(--bg-1, transparent)", padding: "10px 14px", margin: "4px 0 10px" }}>
        {item.chart.map((line, i) => <div key={i}>{md(line)}</div>)}
      </div>
      <p style={{ fontSize: "15px", fontWeight: 600, color: "var(--text-1)", margin: "0 0 4px" }}>{item.task}</p>
      {expanded ? (
        <ChartKey item={item} />
      ) : (
        <>
          <p style={{ fontSize: "12px", color: "var(--text-4)", margin: "0 0 8px" }}>Write your answer first (codes in order + findings), then open the key.</p>
          <details style={{ border: "1px solid var(--border)", borderRadius: "10px", padding: "0 12px" }}>
            <summary style={{ cursor: "pointer", padding: "10px 0", fontWeight: 600, fontSize: "14px", color: "var(--text-1)" }}>Show answer key</summary>
            <div style={{ paddingBottom: "12px" }}><ChartKey item={item} /></div>
          </details>
        </>
      )}
      <div className="no-print" style={{ fontSize: "13px", marginTop: "10px" }}>
        {item.emrCase.related ? "Related Practice EMR case: " : "Practise the same skill in the Practice EMR: "}
        <Link href={`/emr-practice/${item.emrCase.id}`} prefetch={false}>{item.emrCase.title} →</Link>
      </div>
    </div>
  );
}

export function VerificationNote({ item }: { item: PrepItem }) {
  const v = item.verification;
  const checked = VERIFIED_STATUSES.includes(v.status);
  const needs = v.status === "needs-verification";
  if (!checked && !needs && !item.volatile) return null;
  return (
    <div className={needs ? "prep-meta prep-needs" : "prep-meta"}>
      {needs && <strong>Needs verification — recheck against current source. </strong>}
      {checked && <strong>Checked {v.checkedOn}. </strong>}
      {v.method}
      {item.volatile && <> Last checked: {item.volatile.lastChecked}.</>}
    </div>
  );
}

/** `expanded`: the print view, where a chart's answer key is shown open. */
export default function PrepItemBody({ item, expanded = false }: { item: PrepItem; expanded?: boolean }) {
  return (
    <div>
      {item.type === "qa" && md(item.answer)}
      {item.type === "note" && <Blocks blocks={item.body} />}
      {item.type === "chart" && <ChartBody item={item} expanded={expanded} />}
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
          <div className="prep-label" style={{ marginTop: 0 }}>Why it matters</div>
          {md(item.whyItMatters)}
        </div>
      )}
      {item.mistake && (
        <div style={{ marginTop: "10px", fontSize: "13px", lineHeight: 1.6, color: "var(--text-2)", borderLeft: "3px solid var(--text-4)", paddingLeft: "10px" }}>
          <strong>Common mistake:</strong> {inline(item.mistake.mistake)} <strong>Fix:</strong> {inline(item.mistake.fix)}
        </div>
      )}
      {item.sources.length > 0 && (
        <div className="prep-meta">
          Sources:{" "}
          {item.sources.map((s, i) => (
            <span key={s.url}>
              {i > 0 && " · "}
              <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
            </span>
          ))}
        </div>
      )}
      <VerificationNote item={item} />
    </div>
  );
}
