import type { EmrCase } from "@/lib/data/emr/types";
import { normalizeIcdCode } from "./normalizeIcdCode";

export type CodeRow = {
  slot: "primary" | "secondary";
  code: string;
  onsetOrExacerbation: "onset" | "exacerbation" | "";
  date: string;
  codingNote: string;
};

export type RowResult = {
  row: CodeRow;
  status: "correct" | "wrong-position" | "wrong" | "empty";
  matchedAnswer?: { code: string; why: string; guideline: string };
  matchedMistake?: { wrongCode: string; whyWrong: string };
};

export type ScoreResult = {
  rowResults: RowResult[];
  missingRequired: { code: string; why: string; guideline: string }[];
  score: number; // 0-100
  primaryCorrect: boolean;
};

// Exported so scripts/test-emr-input.mjs can exercise the exact comparison
// scoring uses, not just normalizeIcdCode in isolation.
export function codeMatchesAnswer(code: string, answerCode: string, acceptAlso?: Record<string, string[]>): boolean {
  if (!code.trim()) return false;
  const normalized = normalizeIcdCode(code);
  if (normalized === answerCode) return true;
  const alts = acceptAlso?.[answerCode];
  return !!alts?.includes(normalized);
}

export function scoreCase(emrCase: EmrCase, rows: CodeRow[]): ScoreResult {
  const { primary, secondary, acceptAlso } = emrCase.answer;
  const requiredSecondary = secondary.filter((s) => s.required);
  const optionalSecondary = secondary.filter((s) => !s.required);

  const primaryRow = rows.find((r) => r.slot === "primary");
  const secondaryRows = rows.filter((r) => r.slot === "secondary" && r.code.trim() !== "");

  const rowResults: RowResult[] = [];

  // Primary row.
  const primaryCorrect = !!primaryRow && codeMatchesAnswer(primaryRow.code, primary.code, acceptAlso);
  if (primaryRow) {
    if (!primaryRow.code.trim()) {
      rowResults.push({ row: primaryRow, status: "empty" });
    } else if (primaryCorrect) {
      rowResults.push({ row: primaryRow, status: "correct", matchedAnswer: primary });
    } else {
      // Correct code, but filed as a secondary answer instead of primary -> wrong position.
      const asSecondary = secondary.find((s) => codeMatchesAnswer(primaryRow.code, s.code, acceptAlso));
      const mistake = emrCase.commonMistakes.find((m) => m.wrongCode === normalizeIcdCode(primaryRow.code));
      rowResults.push({
        row: primaryRow,
        status: asSecondary ? "wrong-position" : "wrong",
        matchedAnswer: asSecondary,
        matchedMistake: mistake,
      });
    }
  }

  // Secondary rows.
  const usedAnswerCodes = new Set<string>();
  for (const row of secondaryRows) {
    const answerMatch = secondary.find((s) => !usedAnswerCodes.has(s.code) && codeMatchesAnswer(row.code, s.code, acceptAlso));
    if (answerMatch) {
      usedAnswerCodes.add(answerMatch.code);
      rowResults.push({ row, status: "correct", matchedAnswer: answerMatch });
      continue;
    }
    // Is this code actually the primary answer, filed as a secondary? -> wrong position.
    if (codeMatchesAnswer(row.code, primary.code, acceptAlso)) {
      rowResults.push({ row, status: "wrong-position", matchedAnswer: primary });
      continue;
    }
    const mistake = emrCase.commonMistakes.find((m) => m.wrongCode === normalizeIcdCode(row.code));
    rowResults.push({ row, status: "wrong", matchedMistake: mistake });
  }

  const missingRequired = requiredSecondary
    .filter((s) => !usedAnswerCodes.has(s.code))
    .map((s) => ({ code: s.code, why: s.why, guideline: s.guideline }));

  // Scoring: primary 40%, required secondaries split over 60%. With zero
  // required secondaries, the primary is worth the full 100%.
  let score = 0;
  if (requiredSecondary.length === 0) {
    score = primaryCorrect ? 100 : 0;
  } else {
    const primaryPoints = primaryCorrect ? 40 : 0;
    const perSecondary = 60 / requiredSecondary.length;
    const secondaryPoints = usedAnswerCodes.size === 0
      ? 0
      : requiredSecondary.filter((s) => usedAnswerCodes.has(s.code)).length * perSecondary;
    score = Math.round(primaryPoints + secondaryPoints);
  }

  void optionalSecondary; // optional secondaries never penalize or inflate the score.

  return { rowResults, missingRequired, score, primaryCorrect };
}
