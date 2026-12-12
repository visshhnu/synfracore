"use client";
// EMR v2.1 Part 1 — the referral packet viewer: a page list on the left,
// one "scanned" page on the right, "Page X of Y", and a find-in-packet box
// (Ctrl+F) with highlight and next/previous across every page.
import { useEffect, useImperativeHandle, useMemo, useRef, useState, forwardRef } from "react";
import type { EmrCase } from "@/lib/data/emr/types";
import { buildPacket, faxReceivedDate, searchPacket, type BuiltPage } from "@/lib/emr-practice/packet";
import AbbreviatedText from "@/components/emr-practice/AbbreviatedText";

export type PacketViewerHandle = {
  goToTitle: (pageTitle: string) => void;
  /** EMR v3 "Show me": open the page and highlight the line holding quote. */
  goToQuote: (pageTitle: string, quote: string) => void;
};

// Paper colours are fixed (not theme tokens): a scanned page is grey paper
// with dark ink in both light and dark mode.
const PAPER = "#EEEDE8";
const PAPER_EDGE = "#C9C7BF";
const INK = "#1F2328";
const INK_SOFT = "#4B5058";
const STAMP = "#9B1C1C";

function HighlightedLine({ line, ranges, activeStart }: { line: string; ranges: { start: number; length: number }[]; activeStart: number | null }) {
  if (ranges.length === 0) return <>{line}</>;
  const out: React.ReactNode[] = [];
  let at = 0;
  ranges.forEach((r, i) => {
    if (r.start > at) out.push(<span key={`t${i}`}>{line.slice(at, r.start)}</span>);
    const active = r.start === activeStart;
    out.push(
      <mark
        key={`m${i}`}
        data-active-hit={active ? "true" : undefined}
        style={{ background: active ? "#F59E0B" : "#FDE68A", color: "#1F2328", padding: "0 1px", borderRadius: "2px", outline: active ? "2px solid #92400E" : "none" }}
      >
        {line.slice(r.start, r.start + r.length)}
      </mark>
    );
    at = r.start + r.length;
  });
  if (at < line.length) out.push(<span key="end">{line.slice(at)}</span>);
  return <>{out}</>;
}

const PacketViewer = forwardRef<PacketViewerHandle, { emrCase: EmrCase; includeReview?: boolean }>(function PacketViewer({ emrCase, includeReview = false }, ref) {
  // EMR v3: the OASIS excerpt and Plan of Care draft join the packet (at
  // the end) only after the first Submit to QA — they show codes.
  const pages = useMemo(() => buildPacket(emrCase, { includeReview }), [emrCase, includeReview]);
  // The line a "Show me" link points at: highlighted until another page opens.
  const [focusLine, setFocusLine] = useState<{ pageIndex: number; lineIndex: number } | null>(null);
  const faxDate = useMemo(() => faxReceivedDate(emrCase), [emrCase]);
  const [pageIndex, setPageIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [hitIndex, setHitIndex] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  const hits = useMemo(() => searchPacket(pages, query), [pages, query]);
  const activeHit = hits.length > 0 ? hits[Math.min(hitIndex, hits.length - 1)] : null;

  useImperativeHandle(ref, () => ({
    goToTitle(pageTitle: string) {
      const i = pages.findIndex((p) => p.pageTitle === pageTitle);
      if (i >= 0) { setPageIndex(i); setFocusLine(null); }
    },
    goToQuote(pageTitle: string, quote: string) {
      const i = pages.findIndex((p) => p.pageTitle === pageTitle);
      if (i < 0) return;
      const lineIndex = pages[i].lines.findIndex((l) => l.includes(quote));
      setPageIndex(i);
      setFocusLine(lineIndex >= 0 ? { pageIndex: i, lineIndex } : null);
    },
  }), [pages]);

  // Bring a "Show me" line into view, in the packet pane and on a phone
  // (where the packet sits above the review steps).
  useEffect(() => {
    if (!focusLine) return;
    const el = paperRef.current?.querySelector("[data-focus-line='true']");
    if (el && "scrollIntoView" in el) (el as HTMLElement).scrollIntoView({ block: "center", behavior: "smooth" });
  }, [focusLine, pageIndex]);

  // "/" (when not typing in a field) or Ctrl+Shift+F focuses the packet
  // search. Plain Ctrl+F is left to the browser's own Find.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
      const slash = e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey;
      const ctrlShiftF = (e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "f";
      if (slash || ctrlShiftF) {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Moving to a hit also moves to its page. Done in the handlers (not in an
  // effect) so a search never renders the wrong page first.
  function goToHit(list: typeof hits, index: number) {
    setHitIndex(index);
    if (list[index]) setPageIndex(list[index].pageIndex);
  }

  // Scroll the active hit into view once its page is showing.
  useEffect(() => {
    if (!activeHit) return;
    const el = paperRef.current?.querySelector("[data-active-hit='true']");
    if (el && "scrollIntoView" in el) (el as HTMLElement).scrollIntoView({ block: "center", behavior: "auto" });
  }, [activeHit, pageIndex]);

  function step(dir: 1 | -1) {
    if (hits.length === 0) return;
    goToHit(hits, (Math.min(hitIndex, hits.length - 1) + dir + hits.length) % hits.length);
  }

  const page: BuiltPage = pages[Math.min(pageIndex, pages.length - 1)];
  const hitsPerPage = useMemo(() => {
    const m = new Map<number, number>();
    for (const h of hits) m.set(h.pageIndex, (m.get(h.pageIndex) ?? 0) + 1);
    return m;
  }, [hits]);
  const searching = query.trim().length >= 2;

  const smallBtn: React.CSSProperties = {
    padding: "5px 9px", fontSize: "12px", borderRadius: "5px", border: "1px solid var(--border)", background: "var(--bg-2)", color: "var(--text-2)", cursor: "pointer",
  };

  return (
    <div>
      {/* Find in packet */}
      <div style={{ display: "flex", gap: "6px", alignItems: "center", padding: "10px 12px", borderBottom: "1px solid var(--border)", flexWrap: "wrap" }}>
        <label htmlFor="packet-search" style={{ fontSize: "12px", fontWeight: 600 }}>Find in packet</label>
        <input
          id="packet-search"
          ref={searchRef}
          type="search"
          value={query}
          placeholder="e.g. furosemide"
          aria-describedby="packet-search-hint"
          onChange={(e) => { setQuery(e.target.value); goToHit(searchPacket(pages, e.target.value), 0); }}
          onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
            if (e.key === "Escape") { setQuery(""); setHitIndex(0); }
          }}
          style={{ flex: "1 1 150px", minWidth: "120px", padding: "6px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-1)", fontSize: "13px" }}
        />
        <span id="packet-search-hint" style={{ fontSize: "11px", color: "var(--text-3)", whiteSpace: "nowrap" }}>
          <kbd style={kbdStyle}>/</kbd> or <kbd style={kbdStyle}>Ctrl+Shift+F</kbd>
        </span>
        <span aria-live="polite" style={{ fontSize: "12px", color: "var(--text-3)", minWidth: "74px" }}>
          {searching ? (hits.length > 0 ? `${Math.min(hitIndex, hits.length - 1) + 1} of ${hits.length}` : "No matches") : ""}
        </span>
        <button type="button" onClick={() => step(-1)} disabled={hits.length === 0} aria-label="Previous match" style={smallBtn}>↑ Prev</button>
        <button type="button" onClick={() => step(1)} disabled={hits.length === 0} aria-label="Next match" style={smallBtn}>↓ Next</button>
      </div>

      <div className="emr-packet-grid" style={{ display: "grid", gridTemplateColumns: "minmax(150px, 190px) minmax(0, 1fr)" }}>
        {/* Page list */}
        <nav aria-label="Packet pages" style={{ borderRight: "1px solid var(--border)", maxHeight: "78vh", overflowY: "auto" }}>
          <div style={{ padding: "8px 10px", fontSize: "11px", fontWeight: 700, color: "var(--text-3)", borderBottom: "1px solid var(--border)" }}>
            Referral packet · {pages.length} pages
          </div>
          <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {pages.map((p, i) => {
              const selected = i === pageIndex;
              const n = hitsPerPage.get(i);
              const firstReview = p.isReview && !pages[i - 1]?.isReview;
              return (
                <li key={p.id}>
                  {firstReview && (
                    <div style={{ padding: "8px 10px 4px", fontSize: "11px", fontWeight: 700, color: "var(--text-3)", borderTop: "1px solid var(--border)" }}>
                      Agency drafts for review
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => { setPageIndex(i); setFocusLine(null); }}
                    aria-current={selected ? "page" : undefined}
                    style={{
                      display: "flex", gap: "8px", width: "100%", textAlign: "left", padding: "7px 10px", fontSize: "12px", cursor: "pointer",
                      border: "none", borderLeft: selected ? "3px solid var(--accent)" : "3px solid transparent",
                      background: selected ? "var(--bg-2)" : "transparent", color: selected ? "var(--text-1)" : "var(--text-2)", fontWeight: selected ? 700 : 400,
                    }}
                  >
                    <span style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", color: "var(--text-3)", minWidth: "18px" }}>{p.pageNumber}</span>
                    <span style={{ flex: 1 }}>{p.pageTitle}</span>
                    {n ? <span title={`${n} search matches`} style={{ fontSize: "10px", fontWeight: 700, background: "#FDE68A", color: "#1F2328", borderRadius: "8px", padding: "1px 6px", alignSelf: "center" }}>{n}</span> : null}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* The page */}
        <div style={{ padding: "14px", maxHeight: "78vh", overflowY: "auto" }}>
          <div
            ref={paperRef}
            data-testid="packet-page"
            style={{
              position: "relative", background: PAPER, color: INK, border: `1px solid ${PAPER_EDGE}`, borderRadius: "2px",
              padding: "18px 20px 14px", boxShadow: "0 1px 4px rgba(0,0,0,0.18)", minHeight: "420px",
              backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.012) 0px, rgba(0,0,0,0.012) 1px, transparent 1px, transparent 3px)",
            }}
          >
            <div style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: "11px", color: INK_SOFT, borderBottom: `1px dashed ${PAPER_EDGE}`, paddingBottom: "8px", marginBottom: "14px", display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
              <span>SYNFRACORE PRACTICE EMR — FICTIONAL RECORD — {page.pageTitle.toUpperCase()}</span>
              <span>{page.isReview ? "AGENCY DRAFT" : page.origin === "fax" ? "FAXED PAGE" : "AGENCY RECORD"}{page.date ? ` · ${page.date}` : ""}</span>
            </div>

            {page.origin === "fax" && faxDate && (
              <div
                aria-label={`Stamp: received via fax ${faxDate}`}
                style={{
                  position: "absolute", top: "44px", right: "18px", transform: "rotate(-7deg)", border: `2px solid ${STAMP}`, color: STAMP,
                  padding: "3px 9px", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: "11px", fontWeight: 700,
                  letterSpacing: "0.06em", opacity: 0.8, borderRadius: "3px", background: "rgba(238,237,232,0.85)", pointerEvents: "none", textAlign: "center",
                }}
              >
                RECEIVED VIA FAX<br />{faxDate}
              </div>
            )}

            <PageBody page={page} pageIndex={Math.min(pageIndex, pages.length - 1)} hits={hits} activeHit={activeHit} searching={searching}
              focusLineIndex={focusLine && focusLine.pageIndex === Math.min(pageIndex, pages.length - 1) ? focusLine.lineIndex : null} />

            <div style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: "11px", color: INK_SOFT, textAlign: "right", marginTop: "18px", borderTop: `1px dashed ${PAPER_EDGE}`, paddingTop: "6px" }}>
              Page {page.pageNumber} of {pages.length}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px" }}>
            <button type="button" onClick={() => { setPageIndex((i) => Math.max(0, i - 1)); setFocusLine(null); }} disabled={pageIndex === 0} style={smallBtn}>← Previous page</button>
            <button type="button" onClick={() => { setPageIndex((i) => Math.min(pages.length - 1, i + 1)); setFocusLine(null); }} disabled={pageIndex >= pages.length - 1} style={smallBtn}>Next page →</button>
          </div>
        </div>
      </div>
    </div>
  );
});

export default PacketViewer;

const kbdStyle: React.CSSProperties = {
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: "11px", padding: "0 4px",
  border: "1px solid var(--border)", borderRadius: "3px", background: "var(--bg-2)", color: "var(--text-2)",
};

function PageBody({ page, pageIndex, hits, activeHit, searching, focusLineIndex }: {
  page: BuiltPage;
  pageIndex: number;
  hits: { pageIndex: number; lineIndex: number; start: number; length: number }[];
  activeHit: { pageIndex: number; lineIndex: number; start: number } | null;
  searching: boolean;
  focusLineIndex: number | null;
}) {
  if (page.docType === "blank") {
    return (
      <div style={{ minHeight: "300px", display: "flex", alignItems: "center", justifyContent: "center", color: "#6B7078", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: "12px" }}>
        {page.lines[0]}
      </div>
    );
  }

  const isMedList = page.docKey === "medicationList";
  const body = page.lines.map((line, lineIndex) => {
    const ranges = hits.filter((h) => h.pageIndex === pageIndex && h.lineIndex === lineIndex);
    const activeStart = activeHit && activeHit.pageIndex === pageIndex && activeHit.lineIndex === lineIndex ? activeHit.start : null;
    const table = line.includes(" | ");
    // EMR v3 agency drafts: "## " starts a section heading.
    const heading = page.isReview && line.startsWith("## ");
    const focused = focusLineIndex === lineIndex;
    const style: React.CSSProperties = {
      margin: table ? "0 0 3px 0" : "0 0 11px 0", lineHeight: 1.65, fontSize: table ? "12px" : "13px",
      fontFamily: table ? "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" : undefined,
      whiteSpace: table ? "pre-wrap" : undefined, overflowWrap: "anywhere",
      ...(heading ? { fontWeight: 700, fontSize: "12px", letterSpacing: "0.04em", textTransform: "uppercase", borderBottom: "1px solid #C9C7BF", margin: "14px 0 6px 0", paddingBottom: "2px" } : {}),
      ...(focused ? { background: "#FDE68A", outline: "2px solid #92400E", borderRadius: "2px" } : {}),
    };
    if (heading) {
      return <p key={lineIndex} style={style} data-focus-line={focused ? "true" : undefined}>{line.slice(3)}</p>;
    }
    // While searching, show plain text with highlights. Otherwise keep the
    // abbreviation tooltips (h/o, s/p, SOB …).
    const content = searching
      ? <HighlightedLine line={line} ranges={ranges} activeStart={activeStart} />
      : <AbbrLine text={line} />;
    return isMedList
      ? <li key={lineIndex} style={{ ...style, margin: "0 0 6px 0" }} data-focus-line={focused ? "true" : undefined}>{content}</li>
      : <p key={lineIndex} style={style} data-focus-line={focused ? "true" : undefined}>{content}</p>;
  });

  return (
    <>
      {page.docType === "duplicate" && (
        <p style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: "11px", color: "#6B7078", margin: "0 0 10px 0" }}>
          [This page was sent twice in the fax. It is the same as the earlier copy.]
        </p>
      )}
      {page.docType === "unreadable" && (
        <div aria-hidden="true" style={{ margin: "0 0 14px 0" }}>
          {[92, 78, 96, 64, 88, 70, 94, 58].map((w, i) => (
            <div key={i} style={{ height: "9px", width: `${w}%`, margin: "0 0 9px 0", borderRadius: "2px", background: "linear-gradient(90deg, rgba(31,35,40,0.34), rgba(31,35,40,0.10) 40%, rgba(31,35,40,0.28) 70%, rgba(31,35,40,0.06))", filter: "blur(2.5px)" }} />
          ))}
        </div>
      )}
      {isMedList ? <ul style={{ paddingLeft: "20px", margin: 0 }}>{body}</ul> : body}
    </>
  );
}

// One line with abbreviation tooltips. AbbreviatedText renders its own <p>
// per paragraph; a single line is one paragraph, so unwrap it with a span
// layout instead of nesting <p> inside <p>.
function AbbrLine({ text }: { text: string }) {
  return <AbbreviatedText text={text} inline />;
}
