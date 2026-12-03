// Page-count hint for the two v2 templates (resume builder round 3). No
// real layout engine runs here — DOCX/PDF rendering happens in Word or
// the browser's print dialog, neither of which this code can query, so
// this is a deliberately rough word-count heuristic, good enough for a
// hint ("2 pages: for under 8 years of experience, aim for 1"), not a
// guarantee.

import type { ResumeData } from "./types";
import { resumeToText } from "./exportText";

// Empirically chosen for an 11pt resume with ~0.7in margins — a single
// A4 page comfortably holds somewhere around 500-600 words of resume-
// style short lines and bullets before it overflows.
const WORDS_PER_PAGE = 550;

export function estimateWordCount(data: ResumeData): number {
  return (resumeToText(data).match(/\S+/g) ?? []).length;
}

export function estimatePageCount(data: ResumeData): number {
  return Math.max(1, Math.ceil(estimateWordCount(data) / WORDS_PER_PAGE));
}

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

// Turns one end of a duration ("Nov 2023", "2023", "Present") into a
// fractional year for elapsed-time math — month precision when given,
// else the start of the year.
function parseDatePoint(token: string): number | null {
  const t = token.trim().toLowerCase();
  if (/present|current|now|ongoing/.test(t)) return new Date().getFullYear() + new Date().getMonth() / 12;
  const monthYear = t.match(/^([a-z]{3,9})\.?\s+(\d{4})$/);
  if (monthYear) {
    const month = MONTHS[monthYear[1].slice(0, 3)];
    if (month !== undefined) return parseInt(monthYear[2], 10) + month / 12;
  }
  const yearOnly = t.match(/^(\d{4})$/);
  if (yearOnly) return parseInt(yearOnly[1], 10);
  return null;
}

/**
 * Sums each experience entry's own elapsed time (overlapping roles are
 * each counted in full, which overstates concurrent jobs but is a
 * reasonable default for a page-length hint, not a payroll calculation).
 */
export function estimateYearsOfExperience(data: ResumeData): number {
  let total = 0;
  for (const e of data.experience) {
    const m = e.duration.match(/^(.+?)\s*[-–—]\s*(.+)$/);
    if (!m) continue;
    const start = parseDatePoint(m[1]);
    const end = parseDatePoint(m[2]);
    if (start !== null && end !== null && end > start) total += end - start;
  }
  return Math.round(total);
}

export function buildPageHint(data: ResumeData): string {
  const pages = estimatePageCount(data);
  if (pages <= 1) return "1 page";
  const years = estimateYearsOfExperience(data);
  if (years < 8) return `${pages} pages: for under 8 years of experience, aim for 1`;
  return `${pages} pages`;
}
