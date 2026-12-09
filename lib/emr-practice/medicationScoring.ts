// EMR v2.1 Part 3 — scores the Medication review tab.
// Kept apart from scoring.ts on purpose: the medication score is shown on
// its own ("Medication review: x/y") and never changes the coding score.
import type { EmrCase, MedicationReviewEntry } from "@/lib/data/emr/types";

export const NO_DX = "no-documented-dx";
export const NO_DX_LABEL = "No matching diagnosis documented — don't code it from the medicine";
/** Added to the feedback of a queryWorthy entry only. */
export const QUERY_WORTHY_NOTE = "Here a query could change the codes — send one.";

/** One learner answer per medicine: "" (not answered), NO_DX, or the exact
 * text of a documented diagnosis. */
export type MedicationAnswer = string;

export type MedicationRowResult = {
  entry: MedicationReviewEntry;
  given: MedicationAnswer;
  status: "correct" | "wrong" | "empty";
  /** The answer shown as the key: NO_DX or a documented diagnosis. */
  expected: string;
};

export type MedicationScore = { rows: MedicationRowResult[]; correct: number; total: number };

export function expectedAnswer(entry: MedicationReviewEntry): string {
  return entry.answer === "supported" ? entry.supports ?? "" : NO_DX;
}

export function isMedicationAnswerCorrect(entry: MedicationReviewEntry, given: MedicationAnswer): boolean {
  if (!given) return false;
  if (given === expectedAnswer(entry)) return true;
  return (entry.alsoAccept ?? []).includes(given);
}

export function scoreMedicationReview(emrCase: EmrCase, answers: MedicationAnswer[]): MedicationScore {
  const rows = emrCase.medicationReview.map((entry, i): MedicationRowResult => {
    const given = answers[i] ?? "";
    const status = !given ? "empty" : isMedicationAnswerCorrect(entry, given) ? "correct" : "wrong";
    return { entry, given, status, expected: expectedAnswer(entry) };
  });
  return { rows, correct: rows.filter((r) => r.status === "correct").length, total: rows.length };
}
