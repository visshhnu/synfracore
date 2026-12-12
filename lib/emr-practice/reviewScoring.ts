// EMR v3 — scores Step 3 (OASIS review), Step 4 (Plan of Care review) and
// Step 5 (SDOH codes). Kept apart from scoring.ts and medicationScoring.ts:
// the coding score never changes because of these steps.
//
// Rules (proved by scripts/test-emr-v3.mjs):
//   OASIS and POC — 1 point per item when the status is right and, for an
//   inconsistent item, the action is right too. Consistent items count, so
//   marking everything "inconsistent" loses those points.
//   SDOH — +1 per correct code, −1 per wrong code, never below 0.
//   Overall — the plain average of the five sub-scores (coding,
//   medications, OASIS, POC, SDOH), each as a percent.
import type { CaseReview, ReviewAction, ReviewItem, SdohAnswer, SdohNotCoded } from "@/lib/data/emr/types";
import { normalizeIcdCode } from "./normalizeIcdCode";

export type ReviewStatus = "consistent" | "inconsistent";

export type ReviewAnswer = {
  status: ReviewStatus | "";
  /** Only read when status is "inconsistent". */
  action: Exclude<ReviewAction, "no action"> | "";
  note?: string;
};

export const ACTION_LABELS: Record<ReviewAction, string> = {
  "no action": "No action",
  "flag to clinician": "Flag to the clinician",
  "fix code": "Fix the code",
};

export type ReviewRowResult = {
  item: ReviewItem;
  given: ReviewAnswer;
  correct: boolean;
  empty: boolean;
};

export type ReviewScore = { rows: ReviewRowResult[]; correct: number; total: number; percent: number };

export function isReviewAnswerCorrect(item: ReviewItem, given: ReviewAnswer | undefined): boolean {
  if (!given || !given.status) return false;
  if (given.status !== item.status) return false;
  if (item.status === "consistent") return true;
  return given.action === item.correctAction;
}

export function scoreReviewItems(items: ReviewItem[], answers: Record<string, ReviewAnswer>): ReviewScore {
  const rows = items.map((item): ReviewRowResult => {
    const given = answers[item.itemId] ?? { status: "", action: "" };
    return { item, given, correct: isReviewAnswerCorrect(item, given), empty: !given.status };
  });
  const correct = rows.filter((r) => r.correct).length;
  return { rows, correct, total: rows.length, percent: percent(correct, rows.length) };
}

/** How a learner's answer reads in the feedback ("Inconsistent — flag to
 * the clinician"). */
export function answerText(a: { status: string; action?: string } | undefined): string {
  if (!a || !a.status) return "Not answered";
  if (a.status === "consistent") return "Consistent — no action";
  const action = a.action ? ACTION_LABELS[a.action as ReviewAction] : "no action chosen";
  return `Inconsistent — ${action.toLowerCase()}`;
}

export function keyText(item: ReviewItem): string {
  return answerText({ status: item.status, action: item.correctAction });
}

// ── SDOH ────────────────────────────────────────────────────────────────
export type SdohWrong = { code: string; explanation: SdohNotCoded | null };

export type SdohScore = {
  matched: SdohAnswer[];
  missed: SdohAnswer[];
  wrong: SdohWrong[];
  /** +1 per match, −1 per wrong code, floor 0. */
  points: number;
  /** The number of codes in the key. */
  max: number;
  percent: number;
};

export function scoreSdoh(review: Pick<CaseReview, "sdohAnswer" | "sdohNotCoded">, entered: string[]): SdohScore {
  const seen = new Set<string>();
  const codes: string[] = [];
  for (const raw of entered) {
    if (!raw || !raw.trim()) continue;
    const c = normalizeIcdCode(raw);
    if (seen.has(c)) continue;
    seen.add(c);
    codes.push(c);
  }
  const matched = review.sdohAnswer.filter((a) => seen.has(a.code));
  const missed = review.sdohAnswer.filter((a) => !seen.has(a.code));
  const keyCodes = new Set(review.sdohAnswer.map((a) => a.code));
  const wrong = codes
    .filter((c) => !keyCodes.has(c))
    .map((code) => ({ code, explanation: review.sdohNotCoded.find((n) => n.wouldBeCode === code) ?? null }));
  const max = review.sdohAnswer.length;
  const points = Math.max(0, matched.length - wrong.length);
  // A chart where no SDOH code applies: full marks for adding none.
  const pct = max === 0 ? (wrong.length === 0 ? 100 : 0) : percent(points, max);
  return { matched, missed, wrong, points, max, percent: pct };
}

// ── Summary ─────────────────────────────────────────────────────────────
export type SubScores = {
  coding: number;
  medications: number;
  oasis: number;
  poc: number;
  sdoh: number;
  overall: number;
};

export function subScores(parts: Omit<SubScores, "overall">): SubScores {
  const list = [parts.coding, parts.medications, parts.oasis, parts.poc, parts.sdoh];
  const overall = Math.round(list.reduce((a, b) => a + b, 0) / list.length);
  return { ...parts, overall };
}

export function percent(n: number, d: number): number {
  return d > 0 ? Math.round((n / d) * 100) : 0;
}
