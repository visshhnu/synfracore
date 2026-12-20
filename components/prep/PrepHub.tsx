"use client";
// Phase 7 (2026-12-19): the /prep hub's browser part. The page stays static
// (this component is prerendered into its HTML at build time, from the
// compact per-workbook data the page passes in); in the browser it
// (1) shows "Continue where you left off" from this browser's own data,
// (2) filters the cards (domain, role, level, time) with no server work,
// keeping the filters in the URL query so a filtered view can be shared,
// (3) adds each card's "% ticked" bar. No fetch, no new storage table.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { pctOf, readLastVisit, tickCounts, type LastVisit } from "./prepLocal";

export type HubMeta = {
  slug: string;
  title: string;
  color: string;
  domains: string[];
  roles: string[];
  level: string;
  time: string;
  items: number;
  tagline: string;
  hours: number;
  updated: string | null;
  mock: { slug: string; questions: number } | null;
};

type Filters = { domain: string; role: string; level: string; time: string };
const NONE: Filters = { domain: "", role: "", level: "", time: "" };
const KEYS = Object.keys(NONE) as (keyof Filters)[];

type Props = {
  meta: HubMeta[];
  domainOptions: string[];
  levelOptions: string[];
  timeOptions: { id: string; label: string }[];
};

function matches(m: HubMeta, f: Filters): boolean {
  return (!f.domain || m.domains.includes(f.domain))
    && (!f.role || m.roles.includes(f.role))
    && (!f.level || m.level === f.level)
    && (!f.time || m.time === f.time);
}

export default function PrepHub({ meta, domainOptions, levelOptions, timeOptions }: Props) {
  const [filters, setFilters] = useState<Filters>(NONE);
  const [ticks, setTicks] = useState<Record<string, number> | null>(null);
  const [last, setLast] = useState<LastVisit | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const f = { ...NONE };
    for (const k of KEYS) f[k] = q.get(k) ?? "";
    setFilters(f);
    const read = () => { setTicks(tickCounts()); setLast(readLastVisit()); };
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);

  const update = (k: keyof Filters, v: string) => {
    const next = { ...filters, [k]: v };
    setFilters(next);
    const q = new URLSearchParams();
    for (const key of KEYS) if (next[key]) q.set(key, next[key]);
    const qs = q.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  };

  const roles = useMemo(() => [...new Set(meta.flatMap((m) => m.roles))].sort(), [meta]);
  const shown = meta.filter((m) => matches(m, filters));
  // Option counts: how many workbooks a choice would show with the OTHER filters kept.
  const count = (k: keyof Filters, v: string) => meta.filter((m) => matches(m, { ...filters, [k]: v })).length;
  const active = KEYS.some((k) => filters[k]);

  // Continue: the last section opened in this browser; else the workbook with the most ticks.
  const byslug = new Map(meta.map((m) => [m.slug, m]));
  let resume: { m: HubMeta; href: string; where: string } | null = null;
  if (last && byslug.has(last.workbook)) {
    const m = byslug.get(last.workbook)!;
    resume = { m, href: `/prep/${m.slug}/${last.section}`, where: last.sectionTitle };
  } else if (ticks) {
    const best = meta.filter((m) => (ticks[m.slug] ?? 0) > 0).sort((a, b) => (ticks[b.slug] ?? 0) - (ticks[a.slug] ?? 0))[0];
    if (best) resume = { m: best, href: `/prep/${best.slug}`, where: "" };
  }

  const select = (k: keyof Filters, label: string, opts: { value: string; label: string }[]) => (
    <label className="ph-field">
      <span>{label}</span>
      <select value={filters[k]} onChange={(e) => update(k, e.target.value)}>
        <option value="">All</option>
        {opts.map((o) => {
          const n = count(k, o.value);
          return <option key={o.value} value={o.value} disabled={n === 0 && filters[k] !== o.value}>{`${o.label} (${n})`}</option>;
        })}
      </select>
    </label>
  );

  return (
    <div>
      {resume && (
        <section aria-labelledby="ph-continue" className="ph-continue" style={{ borderColor: `${resume.m.color}55` }} data-testid="prep-continue">
          <div style={{ minWidth: 0 }}>
            <h2 id="ph-continue" className="ph-kicker">Continue where you left off</h2>
            <div className="ph-title">{resume.m.title}</div>
            {resume.where && <div className="ph-sub">Section: {resume.where}</div>}
            {ticks && (
              <div className="ph-progress" aria-label={`${pctOf(ticks[resume.m.slug] ?? 0, resume.m.items)}% done`}>
                <div className="ph-bar"><div style={{ width: `${pctOf(ticks[resume.m.slug] ?? 0, resume.m.items)}%`, background: resume.m.color }} /></div>
                <span>{pctOf(ticks[resume.m.slug] ?? 0, resume.m.items)}% done</span>
              </div>
            )}
          </div>
          <Link href={resume.href} prefetch={false} className="ph-btn" style={{ background: resume.m.color }}>Resume →</Link>
        </section>
      )}

      <div className="ph-filters" role="group" aria-label="Filter workbooks">
        {select("domain", "Domain", domainOptions.map((d) => ({ value: d, label: d })))}
        {select("role", "Role", roles.map((r) => ({ value: r, label: r })))}
        {select("level", "Level", levelOptions.map((l) => ({ value: l, label: l })))}
        {select("time", "Time to finish", timeOptions.map((t) => ({ value: t.id, label: t.label })))}
        <span className="ph-count" aria-live="polite" data-testid="prep-count">
          {/* Template strings on this page: JSX text beside {values} adds a
              marker comment each time, and the hub has a byte budget. */}
          {`Showing ${shown.length} of ${meta.length}`}
          {active && <> · <button type="button" className="ph-clear" onClick={() => { setFilters(NONE); window.history.replaceState(null, "", window.location.pathname); }}>Clear filters</button></>}
        </span>
      </div>

      {shown.length === 0 && <p className="ph-sub">No workbook matches these filters. Clear one to see more.</p>}
      <div className="ph-grid">
        {shown.map((m) => {
          const n = ticks?.[m.slug] ?? 0;
          return (
            // A div, not <article>: globals.css has `html.light article * { color: inherit }`.
            <div key={m.slug} className="ph-card" style={{ borderColor: `${m.color}40`, ["--wb" as string]: m.color }} data-testid="prep-card" data-slug={m.slug}>
              <div className="ph-chips">
                {m.domains.map((d) => <span key={d} className="ph-chip">{d}</span>)}
                <span className="ph-chip">{m.level}</span>
              </div>
              <Link href={`/prep/${m.slug}`} className="ph-name">{m.title}</Link>
              <p className="ph-line">{m.tagline}</p>
              <div className="ph-meta">
                {`${m.items} items · about ${m.hours} h${m.updated ? ` · updated ${m.updated}` : ""}`}
                <br />{`For: ${m.roles.join(", ")}`}
              </div>
              <div className="ph-links">
                <Link href={`/prep/${m.slug}`}>Open workbook →</Link>
                {m.mock && <Link href={`/practice/${m.mock.slug}`}>{`Mock test (${m.mock.questions} questions) →`}</Link>}
              </div>
              <div className="ph-progress" aria-label={ticks ? `${pctOf(n, m.items)}% ticked` : undefined}>
                <div className="ph-bar"><div style={{ width: `${ticks ? pctOf(n, m.items) : 0}%`, background: m.color }} /></div>
                <span>{ticks ? `${pctOf(n, m.items)}% ticked` : " "}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
