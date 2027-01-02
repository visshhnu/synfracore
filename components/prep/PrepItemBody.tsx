// Server component: the body of one prep item (answer, terms, note, chart, task;
// teaching extras, sources, verification). Rendered on the server at build
// time, so react-markdown never ships to the browser. Raw HTML in markdown
// is not rendered (react-markdown's default), so content can't inject markup.
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import type { Block, ChartItem, CodeBlock, ExpertReview, PrepItem, ResultSet, Table, TaskItem } from "@/lib/data/prep/types";
import { reviewSentence } from "@/lib/data/prep/review";
import { VERIFIED_STATUSES } from "@/lib/data/prep/types";
import { CODE_DESCRIPTIONS } from "@/lib/data/prep/codeDescriptions";
import CopyCodeButton from "./CopyCodeButton";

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

function CodeBlockView({ code }: { code: CodeBlock }) {
  return (
    <div className="prep-code">
      <div className="prep-code-head">
        <span>{code.label}</span>
        <CopyCodeButton />
      </div>
      <pre>{code.code}</pre>
    </div>
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) =>
        "md" in b ? <div key={i}>{md(b.md)}</div> : "table" in b ? <TableBlock key={i} table={b.table} /> : <CodeBlockView key={i} code={b.code} />
      )}
    </>
  );
}

const NUM_CELL = /^-?\d+(?:\.\d+)?$/;

/** A stored result set as a text grid, the way the MySQL client prints it.
 * One string instead of one element per cell: the result tables were most
 * of the SQL tasks page's weight (page weight = Worker CPU). */
function resultGrid(set: ResultSet): string {
  const w = set.cols.map((c, j) => Math.max(c.length, ...set.rows.map((r) => (r[j] ?? "").length)));
  const line = "+" + w.map((n) => "-".repeat(n + 2)).join("+") + "+";
  const row = (cells: string[], header: boolean) =>
    "| " + cells.map((c, j) => (!header && NUM_CELL.test(c) ? c.padStart(w[j]) : c.padEnd(w[j]))).join(" | ") + " |";
  return [line, row(set.cols, true), line, ...set.rows.map((r) => row(r, false)), line].join("\n");
}

function ResultTable({ set }: { set: ResultSet }) {
  const shown = set.rows.length;
  return (
    <>
      <div className="prep-code"><pre className="prep-grid" aria-label="Result table">{resultGrid(set)}</pre></div>
      <div className="prep-dim">{shown < set.total ? `Showing ${shown} of ${set.total} rows` : `${set.total} row${set.total === 1 ? "" : "s"}`}</div>
    </>
  );
}

/** PREP19: the hints ladder. On screen each hint is its own reveal; in print all are listed. */
function Hints({ hints, expanded }: { hints: string[]; expanded: boolean }) {
  if (expanded) return (<><div className="prep-label">Hints</div><ol className="prep-steps">{hints.map((h, i) => <li key={i}>{inline(h)}</li>)}</ol></>);
  return (<>{hints.map((h, i) => (<details key={i} className="prep-reveal prep-hint-step"><summary>Hint {i + 1}</summary><div>{inline(h)}</div></details>))}</>);
}

function TaskSolution({ item }: { item: TaskItem }) {
  const sets = item.output?.sets ?? [];
  return (
    <>
      {item.steps && item.steps.length > 0 && (
        <>
          <div className="prep-label">{item.stepsLabel ?? "Click path"}</div>
          <ol className="prep-steps">{item.steps.map((s, i) => <li key={i}>{inline(s)}</li>)}</ol>
        </>
      )}
      {item.solution.length > 0 && <div className="prep-label">Solution</div>}
      {item.solution.map((c, i) => <CodeBlockView key={i} code={c} />)}
      {item.output && (
        <>
          <div className="prep-label">{item.output.label}</div>
          {sets.map((s, i) => (
            <div key={i}>
              {sets.length > 1 && <div className="prep-dim" style={{ marginTop: "6px" }}>Result set {i + 1}</div>}
              <ResultTable set={s} />
            </div>
          ))}
          {item.output.text !== undefined && <div className="prep-code"><pre>{item.output.text}</pre></div>}
        </>
      )}
      {item.expected && (
        <>
          <div className="prep-label">Expected result</div>
          {md(item.expected)}
        </>
      )}
      {item.after && <Blocks blocks={item.after} />}
      {/* The SQLite code itself stays in the data (re-run by test:prep-sql),
          not on the page: showing it doubled the heaviest page's weight. */}
      {item.sqlite && (
        <div className="prep-meta">
          {"none" in item.sqlite
            ? `No SQLite version: ${item.sqlite.none}`
            : "same" in item.sqlite
              ? "Re-checked on every build: this query runs unchanged in SQLite on the downloadable CSVs and gives the output above."
              : "Re-checked on every build: a SQLite version of this query (SQLite's own date functions) runs on the downloadable CSVs and gives the output above."}
        </div>
      )}
    </>
  );
}

function TaskBody({ item, expanded }: { item: TaskItem; expanded: boolean }) {
  return (
    <div>
      {md(item.task)}
      {expanded ? (
        <>
          {item.hints && <Hints hints={item.hints} expanded />}
          <TaskSolution item={item} />
        </>
      ) : (
        <>
          {item.tryIn && <p className="prep-hint">{inline(item.tryIn)}</p>}
          {item.hints && <Hints hints={item.hints} expanded={false} />}
          <details className="prep-reveal">
            <summary>Show solution</summary>
            <div><TaskSolution item={item} /></div>
          </details>
        </>
      )}
    </div>
  );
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
      <div className="prep-label">{item.findingsLabel ?? "OASIS / POC findings"}</div>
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
      {item.emrCase && (
        <div className="no-print" style={{ fontSize: "13px", marginTop: "10px" }}>
          {item.emrCase.related ? "Related Practice EMR case: " : "Practise the same skill in the Practice EMR: "}
          <Link href={`/emr-practice/${item.emrCase.id}`} prefetch={false}>{item.emrCase.title} →</Link>
        </div>
      )}
    </div>
  );
}

export function VerificationNote({ item, review }: { item: PrepItem; review?: ExpertReview }) {
  const v = item.verification;
  const checked = VERIFIED_STATUSES.includes(v.status);
  const needs = v.status === "needs-verification";
  const notRun = v.status === "not-executed";
  const dataChecked = v.status === "data-checked";
  const reviewed = v.status === "code-reviewed";
  const validated = v.status === "validated";
  const hasNote = checked || needs || notRun || dataChecked || reviewed || validated || !!item.volatile;
  if (!hasNote && !review) return null;
  // PREP17 launch: an item with no note of its own (author-reviewed, not
  // volatile) shows only the expert-review line, not its method text, which
  // it never showed before (page weight: the review covers whole sections).
  if (!hasNote) return <div className="prep-meta"><strong>{reviewSentence(review!)}</strong></div>;
  return (
    <div className={needs ? "prep-meta prep-needs" : "prep-meta"}>
      {needs && <strong>Needs verification — recheck against current source. </strong>}
      {checked && <strong>Checked {v.checkedOn}. </strong>}
      {notRun && <strong>Written from Microsoft docs, not executed. </strong>}
      {dataChecked && <strong>Expected result re-checked against the practice data ({v.checkedOn}); formula not run in Excel. </strong>}
      {validated && <strong>{v.headline ?? "Validated (syntax/schema), not deployed."} </strong>}
      {reviewed && <strong>Reviewed line by line, not executed {v.engine ? `here (needs ${v.engine})` : "in Excel"}. </strong>}
      {v.method}
      {item.volatile && <> Last checked: {item.volatile.lastChecked}.</>}
      {/* Phase 7: an expert review record covering this item (no names). */}
      {review && <> <strong>{reviewSentence(review)}</strong></>}
    </div>
  );
}

/** `expanded`: the print view, where a chart's answer key and a task's solution are shown open. */
export default function PrepItemBody({ item, expanded = false, review }: { item: PrepItem; expanded?: boolean; review?: ExpertReview }) {
  return (
    <div>
      {item.type === "qa" && md(item.answer)}
      {item.type === "note" && <Blocks blocks={item.body} />}
      {item.type === "chart" && <ChartBody item={item} expanded={expanded} />}
      {item.type === "task" && <TaskBody item={item} expanded={expanded} />}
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
      <VerificationNote item={item} review={review} />
    </div>
  );
}
