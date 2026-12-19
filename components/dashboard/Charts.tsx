// DASH2 (2026-12-19): hand-made inline SVG charts for /dashboard. Server
// components: no chart library, no client JS. Colours come from the theme
// variables (style, not presentation attributes, so var() always resolves),
// so dark and light both work; repeated styles are classes in DASH_CSS.
// Every chart has a text alternative: an
// aria-label on the SVG plus a visually hidden table with the numbers.
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { ActivityDay, ScorePoint } from "@/lib/progress/insights";

/** One stylesheet for the dashboard's repeated elements (rendered once by
 * DashboardScreen): classes instead of per-element inline styles keep the
 * HTML and its RSC copy small. */
export const DASH_CSS = `.db-card{background:var(--bg-2);border:1px solid var(--border);border-radius:16px;padding:20px;min-width:0}
.db-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:14px}
.db-h2{font-weight:700;font-size:15px;margin:0}
.db-tile{background:var(--bg-2);border:1px solid var(--border);border-radius:14px;padding:14px 16px;min-width:0}
.db-tl{font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--text-4)}
.db-tv{font-size:26px;font-weight:800;margin:4px 0 2px;line-height:1.15}
.db-tn{font-size:12px;color:var(--text-3)}
.db-ring{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--bg-1);text-decoration:none;min-width:0}
.db-rl{display:block;font-size:13px;font-weight:600;color:var(--text-1);line-height:1.3}
.db-rd{display:block;font-size:11px;color:var(--text-4);margin-top:2px}
.db-track{fill:none;stroke:var(--border)}
.db-rt{font-size:12px;font-weight:700;fill:var(--text-1)}
.db-b0{fill:var(--border)}.db-b1{fill:var(--accent)}.db-b2{fill:var(--amber-text)}
.db-grid{stroke:var(--border)}.db-ax{font-size:9px;fill:var(--text-4)}
.db-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px;flex-wrap:wrap}
.db-strong{font-weight:600;color:var(--text-1);text-decoration:none}
.db-muted{color:var(--text-3)}
.db-ago{margin-left:auto;color:var(--text-4);font-size:11px}
.db-empty{color:var(--text-4);font-size:13px;margin:0}
.db-cap{font-size:11px;color:var(--text-4)}
.db-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}`;

const shortDate = (d: string) => new Date(`${d.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** A titled card, the dashboard's one container style. */
export function Card({ title, action, children, style }: { title: ReactNode; action?: ReactNode; children: ReactNode; style?: CSSProperties }) {
  return (
    <section className="db-card" style={style}>
      <div className="db-head">
        <h2 className="db-h2">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Stat tile: label, big value, a small note (the 7-day trend). */
export function StatTile({ label, value, note, color, testId }: { label: string; value: ReactNode; note: string; color: string; testId?: string }) {
  return (
    <div data-testid={testId} className="db-tile">
      <div className="db-tl">{label}</div>
      <div className="db-tv" style={{ color }}>{value}</div>
      <div className="db-tn">{note}</div>
    </div>
  );
}

/** Last-30-days bars; streak days in amber. */
export function ActivityBars({ days }: { days: ActivityDay[] }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const W = 300, H = 64, gap = 2, bw = (W - gap * (days.length - 1)) / days.length;
  const active = days.filter((d) => d.count > 0).length;
  const streak = days.filter((d) => d.streak).length;
  const label = `Study activity, last ${days.length} days: active on ${active} days, ${streak}-day current streak, busiest day ${max} activities.`;
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="88" preserveAspectRatio="none" role="img" aria-label={label} style={{ display: "block" }}>
        {days.map((d, i) => {
          const h = d.count === 0 ? 2 : Math.max(4, (d.count / max) * (H - 2));
          return <rect key={d.date} x={(i * (bw + gap)).toFixed(2)} y={(H - h).toFixed(2)} width={bw.toFixed(2)} height={h.toFixed(2)} rx="1.5" className={d.count === 0 ? "db-b0" : d.streak ? "db-b2" : "db-b1"}><title>{`${shortDate(d.date)}: ${d.count}`}</title></rect>;
        })}
      </svg>
      <figcaption className="db-cap" style={{ display: "flex", justifyContent: "space-between", gap: "8px", flexWrap: "wrap", marginTop: "6px" }}>
        <span>{shortDate(days[0].date)}</span>
        <span><Swatch color="var(--accent)" /> active day <Swatch color="var(--amber-text)" /> current streak</span>
        <span>today</span>
      </figcaption>
      <div className="db-sr"><table>
        <caption>Activities per day, last {days.length} days (UTC)</caption>
        <thead><tr><th scope="col">Day</th><th scope="col">Activities</th><th scope="col">In streak</th></tr></thead>
        <tbody>{days.filter((d) => d.count > 0).map((d) => <tr key={d.date}><td>{d.date}</td><td>{d.count}</td><td>{d.streak ? "yes" : "no"}</td></tr>)}</tbody>
      </table></div>
    </figure>
  );
}

function Swatch({ color }: { color: string }) {
  return <span aria-hidden="true" style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "2px", background: color, margin: "0 3px 0 6px" }} />;
}

/** Progress ring: % complete in the middle, label and detail beside it. */
export function Ring({ pct, color, label, detail, href }: { pct: number; color: string; label: string; detail: string; href?: string }) {
  const r = 22, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct));
  const body = (
    <>
      <svg viewBox="0 0 56 56" width="56" height="56" role="img" aria-label={`${label}: ${p}% (${detail})`} style={{ flexShrink: 0 }}>
        <circle cx="28" cy="28" r={r} strokeWidth="6" className="db-track" />
        <circle cx="28" cy="28" r={r} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${((p / 100) * c).toFixed(2)} ${c.toFixed(2)}`} transform="rotate(-90 28 28)" style={{ fill: "none", stroke: color }} />
        <text x="28" y="32" textAnchor="middle" className="db-rt">{p}%</text>
      </svg>
      <span style={{ minWidth: 0 }}>
        <span className="db-rl">{label}</span>
        <span className="db-rd">{detail}</span>
      </span>
    </>
  );
  return href ? <Link prefetch={false} href={href} className="db-ring">{body}</Link> : <div className="db-ring">{body}</div>;
}

/** Practice / mock scores over time (dots + line), pass mark dashed. */
export function ScoreTrend({ points }: { points: ScorePoint[] }) {
  const W = 300, H = 120, L = 26, R = 6, T = 8, B = 16;
  const x = (i: number) => (points.length === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (points.length - 1));
  const y = (p: number) => T + ((100 - p) * (H - T - B)) / 100;
  const passMarks = [...new Set(points.map((p) => p.passPct).filter((v): v is number => v !== null))];
  const latest = points[points.length - 1];
  const label = `Practice and mock scores, oldest to newest: ${points.map((p) => `${p.pct}%`).join(", ")}.${passMarks.length ? ` Pass mark ${passMarks.join("%, ")}% on career-track mock exams.` : ""}`;
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="150" role="img" aria-label={label} style={{ display: "block" }}>
        {[0, 50, 100].map((g) => (
          <g key={g}>
            <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} strokeWidth="1" className="db-grid" />
            <text x={L - 4} y={y(g) + 3} textAnchor="end" className="db-ax">{g}%</text>
          </g>
        ))}
        {passMarks.map((m) => (
          <g key={m}>
            <line x1={L} x2={W - R} y1={y(m)} y2={y(m)} strokeWidth="1.2" strokeDasharray="4 3" style={{ stroke: "#10B981" }} />
            <text x={W - R} y={y(m) - 3} textAnchor="end" style={{ fontSize: "9px", fontWeight: 700, fill: "#10B981" }}>pass {m}%</text>
          </g>
        ))}
        {points.length > 1 && <polyline points={points.map((p, i) => `${x(i).toFixed(1)},${y(p.pct).toFixed(1)}`).join(" ")} strokeWidth="1.5" style={{ fill: "none", stroke: "var(--accent)", opacity: 0.6 }} />}
        {points.map((p, i) => (
          <circle key={i} cx={x(i).toFixed(1)} cy={y(p.pct).toFixed(1)} r="3.2" style={{ fill: p.passPct !== null && p.pct >= p.passPct ? "#10B981" : "var(--accent)", stroke: "var(--bg-2)", strokeWidth: 1 }}>
            <title>{`${p.title}: ${p.pct}% (${shortDate(p.at)})`}</title>
          </circle>
        ))}
      </svg>
      <figcaption className="db-cap" style={{ marginTop: "4px" }}>
        {points.length} result{points.length === 1 ? "" : "s"}, oldest to newest · latest {latest.pct}% ({latest.title})
      </figcaption>
      <div className="db-sr"><table>
        <caption>Practice and mock scores</caption>
        <thead><tr><th scope="col">Date</th><th scope="col">Result</th><th scope="col">Score</th><th scope="col">Pass mark</th></tr></thead>
        <tbody>{points.map((p, i) => <tr key={i}><td>{p.at.slice(0, 10)}</td><td>{p.title}</td><td>{p.pct}%</td><td>{p.passPct === null ? "none" : `${p.passPct}%`}</td></tr>)}</tbody>
      </table></div>
    </figure>
  );
}
