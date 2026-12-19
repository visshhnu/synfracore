"use client";
// One prep section's items: search, level filter, hide-done, try-first
// (each answer is inside a closed <details>, so it also works without JS)
// and an "I can do this" tick per item. Reading notes (`read: true`) start
// open — there is nothing to try first — and their tick reads "Read". Item bodies are rendered on the
// server (PrepItemBody) and passed in, so this file ships no content logic.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { usePrepTicks } from "./usePrepTicks";
import { writeLastVisit } from "./prepLocal";

export type PrepListItem = { id: string; level: string; title: string; searchText: string; label: string; read?: boolean };

type Props = { workbook: string; section: string; sectionTitle: string; color: string; items: PrepListItem[]; bodies: Record<string, ReactNode> };

const LEVEL_ORDER = ["Basic", "Intermediate", "Advanced", "Scenario"];

export default function PrepSectionList({ workbook, section, sectionTitle, color, items, bodies }: Props) {
  const ids = useMemo(() => items.map((i) => i.id), [items]);
  const { done, ready, toggle } = usePrepTicks(workbook, ids);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");
  const [hideDone, setHideDone] = useState(false);

  // Phase 7: "Continue where you left off" on /prep (this browser only).
  useEffect(() => { writeLastVisit({ workbook, section, sectionTitle }); }, [workbook, section, sectionTitle]);

  // A link to /prep/<wb>/<section>#<item> (e.g. from the dashboard) opens that item.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (el instanceof HTMLDetailsElement) { el.open = true; el.scrollIntoView({ block: "start" }); }
  }, []);

  const levels = LEVEL_ORDER.filter((l) => items.some((i) => i.level === l));
  const q = query.trim().toLowerCase();
  const shown = items.filter((i) =>
    (level === "all" || i.level === level) &&
    (!hideDone || !done.has(i.id)) &&
    (!q || i.searchText.includes(q)));
  const doneCount = ids.filter((id) => done.has(id)).length;

  const control = { fontSize: "13px", padding: "7px 10px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--bg-2)", color: "var(--text-1)", fontFamily: "inherit" } as const;

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", marginBottom: "16px" }}>
        <input type="search" aria-label="Search this section" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} style={{ ...control, flex: "1 1 200px", minWidth: 0 }} />
        {levels.length > 1 && (
          <select aria-label="Level" value={level} onChange={(e) => setLevel(e.target.value)} style={control}>
            <option value="all">All levels</option>
            {levels.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        )}
        <label style={{ fontSize: "13px", color: "var(--text-3)", display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
          <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} /> Hide done
        </label>
        <span style={{ fontSize: "13px", fontWeight: 600, color }} aria-live="polite">{ready ? `${doneCount} of ${ids.length} done` : ""}</span>
      </div>

      {shown.length === 0 && <p style={{ fontSize: "14px", color: "var(--text-4)" }}>Nothing matches. Clear the search or filters.</p>}

      {shown.map((item) => {
        const isDone = done.has(item.id);
        return (
          <details key={item.id} id={item.id} open={item.read || undefined} style={{ border: `1px solid ${isDone ? color + "55" : "var(--border)"}`, borderRadius: "12px", background: "var(--bg-2)", marginBottom: "10px", padding: "0 16px" }}>
            <summary style={{ cursor: "pointer", padding: "14px 0" }}>
              {/* summary keeps display: list-item so the open/close marker shows */}
              <span style={{ display: "inline-flex", gap: "10px", alignItems: "baseline", width: "calc(100% - 24px)", verticalAlign: "top" }}>
              {item.label && <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-4)", flexShrink: 0 }}>{item.label}</span>}
              <span style={{ fontSize: "15px", fontWeight: 600, color: "var(--text-1)", flex: 1 }}>{item.title}</span>
              <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "20px", background: `${color}14`, color, fontWeight: 600, flexShrink: 0 }}>{item.level}</span>
              {isDone && <span aria-label="done" style={{ color, fontWeight: 700, flexShrink: 0 }}>✓</span>}
              </span>
            </summary>
            <div style={{ paddingBottom: "14px" }}>
              {bodies[item.id]}
              <button
                type="button"
                onClick={() => toggle(item.id)}
                aria-pressed={isDone}
                style={{ marginTop: "12px", padding: "6px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: 600, border: `1px solid ${color}`, background: isDone ? color : "transparent", color: isDone ? "#fff" : color, cursor: "pointer", fontFamily: "inherit" }}
              >
                {item.read ? (isDone ? "✓ Read" : "Mark as read") : (isDone ? "✓ I can do this" : "I can do this")}
              </button>
            </div>
          </details>
        );
      })}
      <p style={{ fontSize: "11px", color: "var(--text-4)", marginTop: "14px" }}>
        Ticks are saved in this browser, and to your account when you&apos;re signed in.
      </p>
    </div>
  );
}
