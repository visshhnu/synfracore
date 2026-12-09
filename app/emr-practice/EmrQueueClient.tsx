"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { emrCases } from "@/lib/data/emr";
import { loadAllProgress } from "@/lib/emr-practice/storage";
import { DEMO_DATE, dueBaseDate, dueDate, isOverdue } from "@/lib/emr-practice/demoDate";

const DIFFICULTY_LABEL: Record<string, string> = { starter: "Starter", core: "Core", tricky: "Tricky" };
const DIFFICULTY_COLOR: Record<string, string> = { starter: "#10B981", core: "#3B82F6", tricky: "#DC2626" };
// Text colour on the tinted badge; red switches per theme so it stays readable in dark mode.
const DIFFICULTY_TEXT: Record<string, string> = { ...DIFFICULTY_COLOR, tricky: "var(--danger-text)" };

const STATUS_FLOW = ["New referral", "Coding pending", "Coded", "In QA", "Returned", "Locked"] as const;

export default function EmrQueueClient() {
  const [progress, setProgress] = useState<Record<string, { status: string; bestScore: number; attempts: number }>>({});
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");

  useEffect(() => {
    setProgress(loadAllProgress());
  }, []);

  const rows = emrCases.map((c) => {
    const p = progress[c.id];
    const status = p?.status ?? "New referral";
    // A locked chart is finished, so it is never shown as overdue.
    const base = dueBaseDate(c.patient, c.episodeType);
    const overdue = status !== "Locked" && isOverdue(base);
    return { case: c, status, overdue, due: dueDate(base), bestScore: p?.bestScore ?? 0, attempts: p?.attempts ?? 0 };
  });

  const filtered = rows.filter((r) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (difficultyFilter !== "all" && r.case.difficulty !== difficultyFilter) return false;
    return true;
  });

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ background: "#FEF3C7", border: "1px solid #FDE68A", borderRadius: "10px", padding: "10px 16px", fontSize: "13px", color: "#92400E", marginBottom: "24px", textAlign: "center" }}>
        Training demo with fictional patients. Not a real medical record system and not affiliated with any EMR vendor.
      </div>

      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(26px,4vw,36px)", fontWeight: 800, marginBottom: "8px" }}>
          SynfraCore Practice EMR
        </h1>
        <p style={{ color: "var(--text-4)", fontSize: "15px", maxWidth: "720px" }}>
          Open a fictional patient chart, read the referral and discharge papers, and choose the diagnosis codes in the order a real coder would. Every answer is checked against the ICD-10-CM Official Guidelines, with the exact section cited.
        </p>
      </div>

      <div style={{ display: "flex", gap: "12px", marginBottom: "16px", flexWrap: "wrap", alignItems: "center" }}>
        <div data-testid="demo-date" style={{ fontSize: "13px", fontWeight: 700, padding: "6px 12px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-2)" }} title="These patients have fixed, fictional dates, so the queue uses a fixed 'today'. Coding is due 2 days after the start-of-care date (after the resumption-of-care date for a ROC).">
          Demo date: {DEMO_DATE}
        </div>
        <label style={{ fontSize: "13px", display: "flex", alignItems: "center", gap: "6px" }}>
          Status:
          <select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-1)" }}>
            <option value="all">All statuses</option>
            {STATUS_FLOW.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label style={{ fontSize: "13px", display: "flex", alignItems: "center", gap: "6px" }}>
          Difficulty:
          <select aria-label="Filter by difficulty" value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)}
            style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-1)" }}>
            <option value="all">All difficulties</option>
            <option value="starter">Starter</option>
            <option value="core">Core</option>
            <option value="tricky">Tricky</option>
          </select>
        </label>
      </div>

      <div style={{ overflowX: "auto", border: "1px solid var(--border)", borderRadius: "10px" }}>
        <table style={{ width: "100%", minWidth: "900px", borderCollapse: "collapse", fontSize: "13px" }}>
          <thead>
            <tr style={{ background: "var(--bg-2)", textAlign: "left" }}>
              {["Patient", "MRN", "Episode", "Referral/SOC Date", "Due", "Difficulty", "Status", "Assigned To", "Best Score"].map((h) => (
                <th key={h} style={{ padding: "10px 12px", fontWeight: 700, color: "var(--text-3)", borderBottom: "1px solid var(--border)", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.case.id} style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "10px 12px", minWidth: "200px" }}>
                  <Link href={`/emr-practice/${r.case.id}`} style={{ color: "var(--accent)", fontWeight: 600, textDecoration: "none" }}>
                    {r.case.patient.name}
                  </Link>
                  <div style={{ color: "var(--text-4)", fontSize: "11px" }}>{r.case.title}</div>
                </td>
                <td style={{ padding: "10px 12px", color: "var(--text-3)", whiteSpace: "nowrap" }}>{r.case.patient.mrn}</td>
                <td style={{ padding: "10px 12px", color: "var(--text-3)" }}>{r.case.episodeType}</td>
                <td style={{ padding: "10px 12px", color: "var(--text-3)", whiteSpace: "nowrap" }}>{r.case.patient.socDate}</td>
                <td data-testid={`due-${r.case.id}`} style={{ padding: "10px 12px", whiteSpace: "nowrap", color: r.overdue ? "var(--danger-text)" : "var(--text-3)", fontWeight: r.overdue ? 700 : 400 }}>
                  {r.due}{r.overdue ? " · overdue" : ""}
                </td>
                <td style={{ padding: "10px 12px" }}>
                  <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "10px", background: `${DIFFICULTY_COLOR[r.case.difficulty]}18`, color: DIFFICULTY_TEXT[r.case.difficulty], fontWeight: 700 }}>
                    {DIFFICULTY_LABEL[r.case.difficulty]}
                  </span>
                </td>
                <td style={{ padding: "10px 12px", color: "var(--text-2)" }}>{r.status}</td>
                <td style={{ padding: "10px 12px", color: "var(--text-3)" }}>You</td>
                <td style={{ padding: "10px 12px", color: "var(--text-3)" }}>{r.attempts > 0 ? `${r.bestScore}%` : "—"}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={9} style={{ padding: "20px", textAlign: "center", color: "var(--text-4)" }}>No charts match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
