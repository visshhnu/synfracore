import Link from "next/link";
import { BookOpen } from "lucide-react";
import type { QuestionPaper } from "@/lib/supabase/questionBank";
import PremiumBadge from "./PremiumBadge";

type Props = {
  paper: QuestionPaper;
  status?: { kind: "in_progress" } | { kind: "submitted"; score: number; total: number } | null;
};

// Presentational, no interactivity. Identical for signed-in/signed-out
// visitors (product decision: the catalog stays public); `status`
// (in-progress/submitted) is only ever passed for a signed-in caller, so it
// degrades to the plain "Start" state automatically when absent.
//
// Structure (CC-TASK-P1): the whole card is still one click target for the
// paper's landing page, but it is no longer one <a> wrapped around
// everything. The Premium badge is its own link (to /premium), and a link
// may not sit inside another link. So the paper link is a transparent
// layer stretched over the card, and the badge sits above that layer.
export default function PaperCard({ paper, status }: Props) {
  return (
    <div className="card-hover" style={{ position: "relative", padding: "20px", borderRadius: "12px", border: "1px solid var(--border)", background: "var(--bg-1)", height: "100%" }}>
      <Link prefetch={false}
        href={`/question-bank/${paper.slug}`}
        aria-label={paper.title}
        style={{ position: "absolute", inset: 0, zIndex: 1, borderRadius: "12px" }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
        <BookOpen size={18} color="var(--text-2)" style={{ flexShrink: 0 }} />
        <span style={{ fontWeight: 700, fontSize: "15px", color: "var(--text-1)" }}>{paper.title}</span>
      </div>

      {paper.is_premium && (
        <div style={{ marginBottom: "10px" }}>
          <PremiumBadge style={{ position: "relative", zIndex: 2 }} />
        </div>
      )}

      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "12px" }}>
        {paper.focus_tags.slice(0, 4).map((tag) => (
          <span key={tag} style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "20px", background: "var(--bg-2)", color: "var(--text-3)" }}>{tag}</span>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "12px", color: "var(--text-3)" }}>
        <span>{paper.question_count} questions · {paper.difficulty}</span>
        {status?.kind === "in_progress" && <span style={{ color: "#3B82F6", fontWeight: 700 }}>Continue →</span>}
        {status?.kind === "submitted" && <span style={{ color: "#10B981", fontWeight: 700 }}>{status.score}/{status.total} →</span>}
      </div>
    </div>
  );
}
