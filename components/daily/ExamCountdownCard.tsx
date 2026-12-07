"use client";
// Phase-D3 Part 4: a small countdown card for a /learn board or /roadmaps
// page, driven entirely by data/exam-dates.json (official sources only —
// see scripts/check-exam-dates.mjs). Boards whose exam body doesn't have a
// verifiable official date yet (CTET, RRB, Telangana Police) get a plain
// "check the official site" line instead of a guessed date.
import { useState, useEffect } from "react";
import { getExamsForLink, formatCountdown, type ExamDateEntry } from "@/lib/data/examDates";

const OFFICIAL_SITE_FALLBACK: Record<string, { label: string; href: string }> = {
  "/learn/teaching": { label: "ctet.nic.in", href: "https://ctet.nic.in" },
  "/learn/railway": { label: "rrb.indianrailways.gov.in", href: "https://rrb.indianrailways.gov.in" },
  "/learn/police": { label: "tgprb.in", href: "https://tgprb.in" },
};

export default function ExamCountdownCard({ path }: { path: string }) {
  // The countdown text includes "days to <exam>", which depends on "today" —
  // computed client-side only, so a statically prerendered page never bakes
  // in a stale day count from build time.
  const [mounted, setMounted] = useState(false);
  const [exams, setExams] = useState<ExamDateEntry[]>([]);

  useEffect(() => {
    setMounted(true);
    setExams(getExamsForLink(path));
  }, [path]);

  const fallback = OFFICIAL_SITE_FALLBACK[path];
  if (!mounted) return null;
  if (exams.length === 0 && !fallback) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "16px", marginBottom: "16px" }}>
      {exams.length > 0 ? (
        exams.map((e) => (
          <div key={e.id} style={{ fontSize: "13px", color: "var(--text-3)", padding: "10px 14px", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "8px" }}>
            {formatCountdown(e)}
          </div>
        ))
      ) : fallback ? (
        <div style={{ fontSize: "13px", color: "var(--text-3)", padding: "10px 14px", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "8px" }}>
          Next exam date: check the official site —{" "}
          <a href={fallback.href} target="_blank" rel="noopener noreferrer" style={{ color: "#3B82F6", textDecoration: "underline" }}>
            {fallback.label}
          </a>
        </div>
      ) : null}
    </div>
  );
}
