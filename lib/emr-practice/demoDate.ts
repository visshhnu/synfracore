// EMR v2.1 Part 5 — the work queue's "Due" column.
// The Practice EMR's patients have fixed, fictional dates, so "today" is a
// fixed demo date too (shown at the top of the queue). Using the real
// clock would make every chart overdue forever.
export const DEMO_DATE = "2027-02-21";

/** Days a coder has from the start-of-care date to finish coding. */
export const DUE_DAYS_AFTER_SOC = 2;

function toUtc(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

/** YYYY-MM-DD + n days, done in UTC so no timezone can shift the date. */
export function addDays(date: string, days: number): string {
  return new Date(toUtc(date) + days * 86400000).toISOString().slice(0, 10);
}

export function dueDate(startDate: string): string {
  return addDays(startDate, DUE_DAYS_AFTER_SOC);
}

/** The date the coding clock starts from: the resumption-of-care date for a
 * ROC episode (coding restarts when care resumes), otherwise the
 * start-of-care date. */
export function dueBaseDate(patient: { socDate: string; rocDate?: string }, episodeType: string): string {
  return episodeType === "ROC" && patient.rocDate ? patient.rocDate : patient.socDate;
}

/** Overdue = the due date is before the demo date. Due today is not overdue. */
export function isOverdue(socDate: string, demoDate: string = DEMO_DATE): boolean {
  return toUtc(dueDate(socDate)) < toUtc(demoDate);
}
