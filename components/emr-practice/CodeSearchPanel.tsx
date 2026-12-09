"use client";
// EMR v2.1 Part 2 — the encoder-style Code Search panel (Ctrl+K).
// Searches the full FY2027 ICD-10-CM Tabular List by words or by code.
// The 26 data files (public/data/icd10/A.json … Z.json) are fetched only
// the first time the panel is opened, never with the page itself.
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ICD_CHUNK_LETTERS, ICD_SEARCH_LIMIT, notesForCode, searchIcd,
  type IcdChunk, type IcdEntry, type IcdNotes,
} from "@/lib/emr-practice/icdSearch";

type Loaded = { entries: IcdEntry[]; notes: Record<string, IcdNotes> };

// One fetch per browser session, shared by every open of the panel.
let cache: Promise<Loaded> | null = null;

function loadAllChunks(onProgress: (done: number) => void): Promise<Loaded> {
  if (!cache) {
    let done = 0;
    cache = Promise.all(
      ICD_CHUNK_LETTERS.map((letter) =>
        fetch(`/data/icd10/${letter}.json`)
          .then((res) => {
            if (!res.ok) throw new Error(`Could not load ${letter}.json`);
            return res.json() as Promise<IcdChunk>;
          })
          .then((chunk) => {
            done++;
            onProgress(done);
            return chunk;
          })
      )
    ).then((chunks) => {
      const entries: IcdEntry[] = [];
      const notes: Record<string, IcdNotes> = {};
      for (const c of chunks) {
        for (const e of c.codes) entries.push(e);
        Object.assign(notes, c.notes);
      }
      return { entries, notes };
    });
    cache.catch(() => { cache = null; });
  }
  return cache;
}

export default function CodeSearchPanel({ open, onClose, onUse, targetLabel }: {
  open: boolean;
  onClose: () => void;
  onUse: (code: string, description: string) => void;
  targetLabel: string;
}) {
  const [data, setData] = useState<Loaded | null>(null);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open || data) return;
    let cancelled = false;
    setFailed(false);
    loadAllChunks((n) => { if (!cancelled) setProgress(n); })
      .then((d) => { if (!cancelled) setData(d); })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [open, data]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const found = useMemo(() => (data ? searchIcd(data.entries, query) : { results: [], total: 0 }), [data, query]);
  const selectedEntry = selected ? found.results.find((r) => r.code === selected) ?? null : null;
  const selectedNotes = useMemo(() => (data && selectedEntry ? notesForCode(data.notes, selectedEntry.code) : []), [data, selectedEntry]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Code search"
      // Above the site header (zIndex 9999 in components/layout/Navbar.tsx).
      style={{ position: "fixed", inset: 0, zIndex: 10020, background: "rgba(0,0,0,0.45)", display: "flex", justifyContent: "flex-end" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ width: "min(560px, 100vw)", height: "100%", background: "var(--bg-1)", borderLeft: "1px solid var(--border)", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
            <h2 style={{ fontSize: "16px", fontWeight: 800, margin: 0, flex: 1 }}>Code search — ICD-10-CM FY2027</h2>
            <button type="button" onClick={onClose} aria-label="Close code search" style={{ border: "1px solid var(--border)", background: "var(--bg-2)", color: "var(--text-2)", borderRadius: "6px", padding: "4px 10px", cursor: "pointer", fontSize: "13px" }}>Close (Esc)</button>
          </div>
          <p style={{ fontSize: "12px", color: "var(--text-3)", margin: "0 0 10px 0", lineHeight: 1.5 }}>
            Real coders usually start in the Alphabetic Index. This demo searches the Tabular List only.
          </p>
          <label htmlFor="icd-search-input" style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>Search by words or by code</label>
          <input
            id="icd-search-input"
            ref={inputRef}
            type="search"
            value={query}
            placeholder="e.g. diabetes kidney, or I13"
            onChange={(e) => { setQuery(e.target.value); setSelected(null); }}
            style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px", borderRadius: "7px", border: "1px solid var(--border)", background: "var(--bg-2)", color: "var(--text-1)", fontSize: "14px" }}
          />
          <div aria-live="polite" style={{ fontSize: "12px", color: "var(--text-3)", marginTop: "6px", minHeight: "17px" }}>
            {failed
              ? "The code list could not be loaded. Check your connection, close this panel and open it again."
              : !data
                ? `Loading the code list… ${progress} of ${ICD_CHUNK_LETTERS.length} files`
                : query.trim() === ""
                  ? `${data.entries.length.toLocaleString("en-US")} billable codes loaded. Type to search.`
                  : found.total === 0
                    ? "No codes match. Every word you type must be in the code's description."
                    : found.total > ICD_SEARCH_LIMIT
                      ? `Showing the first ${ICD_SEARCH_LIMIT} of ${found.total.toLocaleString("en-US")} matches. Add a word to narrow it down.`
                      : `${found.total} match${found.total === 1 ? "" : "es"}.`}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "8px 10px" }}>
          {selectedEntry && (
            <div data-testid="icd-detail" style={{ border: "1px solid var(--accent)", borderRadius: "8px", padding: "12px 14px", margin: "4px 0 12px", background: "var(--bg-2)" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
                <strong style={{ fontSize: "16px", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" }}>{selectedEntry.code}</strong>
                <BillableTag />
              </div>
              <p style={{ fontSize: "13px", margin: "6px 0 10px", lineHeight: 1.5 }}>{selectedEntry.description}</p>

              <h3 style={{ fontSize: "12px", fontWeight: 700, margin: "0 0 6px" }}>Tabular notes</h3>
              {selectedNotes.length === 0 ? (
                <p style={{ fontSize: "12px", color: "var(--text-3)", margin: "0 0 8px" }}>
                  No &ldquo;use additional code&rdquo; or &ldquo;code first&rdquo; note is loaded for this code or its category.
                </p>
              ) : (
                selectedNotes.map((level) => (
                  <div key={level.from} style={{ marginBottom: "8px" }}>
                    <div style={{ fontSize: "11px", color: "var(--text-3)", marginBottom: "2px" }}>
                      {level.from === selectedEntry.code ? `At ${level.from}` : `From ${level.from} (applies to the codes under it)`}
                    </div>
                    <NoteGroups title="Use additional code" groups={level.notes.useAdditionalCode} />
                    <NoteGroups title="Code first" groups={level.notes.codeFirst} />
                  </div>
                ))
              )}
              <p style={{ fontSize: "12px", color: "#92400E", background: "#FEF3C7", border: "1px solid #FDE68A", borderRadius: "6px", padding: "7px 9px", margin: "4px 0 10px", lineHeight: 1.5 }}>
                Excludes1 notes are not loaded in this demo yet — check the official tabular list. Includes, Excludes2 and &ldquo;code also&rdquo; notes are not loaded either.
              </p>
              <button
                type="button"
                onClick={() => { onUse(selectedEntry.code, selectedEntry.description); onClose(); }}
                style={{ padding: "8px 14px", borderRadius: "7px", border: "none", background: "var(--accent-fill)", color: "white", fontWeight: 600, fontSize: "13px", cursor: "pointer" }}
              >
                Use this code
              </button>
              <span style={{ fontSize: "12px", color: "var(--text-3)", marginLeft: "10px" }}>Fills: {targetLabel}</span>
            </div>
          )}

          <ul style={{ listStyle: "none", margin: 0, padding: 0 }} aria-label="Search results">
            {found.results.map((r) => (
              <li key={r.code}>
                <button
                  type="button"
                  onClick={() => setSelected(r.code)}
                  aria-pressed={selected === r.code}
                  style={{
                    display: "flex", gap: "10px", alignItems: "baseline", width: "100%", textAlign: "left", padding: "8px 8px", cursor: "pointer",
                    border: "none", borderBottom: "1px solid var(--border)", background: selected === r.code ? "var(--bg-2)" : "transparent", color: "var(--text-1)", fontSize: "13px",
                  }}
                >
                  <span style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontWeight: 700, minWidth: "76px" }}>{r.code}</span>
                  <span style={{ flex: 1, lineHeight: 1.45 }}>{r.description}</span>
                  <BillableTag />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function BillableTag() {
  return (
    <span style={{ fontSize: "10px", fontWeight: 700, padding: "1px 7px", borderRadius: "9px", background: "#D1FAE5", color: "#065F46", whiteSpace: "nowrap" }}>
      billable
    </span>
  );
}

function NoteGroups({ title, groups }: { title: string; groups?: string[][] }) {
  if (!groups || groups.length === 0) return null;
  return (
    <div style={{ marginBottom: "4px" }}>
      <div style={{ fontSize: "12px", fontWeight: 700 }}>{title}</div>
      <ul style={{ margin: "2px 0 0", paddingLeft: "18px", fontSize: "12px", lineHeight: 1.5 }}>
        {groups.map((group, i) => (
          <li key={i}>
            {group[0]}
            {group.length > 1 && (
              <ul style={{ margin: 0, paddingLeft: "16px" }}>
                {group.slice(1).map((line, j) => <li key={j}>{line}</li>)}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
