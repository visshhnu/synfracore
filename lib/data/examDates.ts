// Phase-D3 Part 4: official exam dates only — never a guessed or
// "expected" date. Every entry's `source` must be an official domain and
// every `links` entry must resolve to a real route; both are enforced by
// scripts/check-exam-dates.mjs (check:exam-dates), not by this file.
import examDatesJson from "@/data/exam-dates.json";
import { getISTDateString } from "@/lib/daily/engine";

export type ExamDateEntry = {
  id: string;
  name: string;
  type: "exact" | "window";
  date?: string; // "exact" only
  windowStart?: string; // "window" only
  windowEnd?: string; // "window" only
  notification?: string;
  applyBy?: string;
  source: string;
  sourceNote: string;
  lastVerified: string;
  tracks: string[];
  links: string[];
};

export const examDates: ExamDateEntry[] = examDatesJson as ExamDateEntry[];

/** The date (or window end, for a "window" entry) used to decide whether
 * an entry is in the past. */
function entryEndDate(entry: ExamDateEntry): string {
  return entry.type === "exact" ? entry.date! : entry.windowEnd!;
}

/** Past dates are hidden automatically at runtime (computed in IST) — not
 * removed from data/exam-dates.json, which stays a complete record. */
export function isUpcoming(entry: ExamDateEntry, nowIST: string): boolean {
  return entryEndDate(entry) >= nowIST;
}

/** `track === "all"` shows every upcoming entry, regardless of its own
 * `tracks` tag — no exam-dates entry is literally tagged "all", so a
 * strict filter there would always show nothing. */
export function getExamsForTrack(track: string, now: Date = new Date()): ExamDateEntry[] {
  const nowIST = getISTDateString(now);
  return examDates.filter((e) => (track === "all" || e.tracks.includes(track)) && isUpcoming(e, nowIST));
}

export function getExamsForLink(path: string, now: Date = new Date()): ExamDateEntry[] {
  const nowIST = getISTDateString(now);
  return examDates.filter((e) => e.links.includes(path) && isUpcoming(e, nowIST));
}

function daysBetween(fromIST: string, toIST: string): number {
  const [fy, fm, fd] = fromIST.split("-").map(Number);
  const [ty, tm, td] = toIST.split("-").map(Number);
  const fromMs = Date.UTC(fy, fm - 1, fd);
  const toMs = Date.UTC(ty, tm - 1, td);
  return Math.round((toMs - fromMs) / 86_400_000);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDisplayDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function formatSourceChecked(lastVerified: string): string {
  return `checked ${formatDisplayDate(lastVerified)}`;
}

/** The exact display line from the task spec, e.g. "168 days to UPSC
 * Prelims (23 May 2027) · Source: UPSC Annual Calendar 2027 · checked 6
 * Dec 2026", or "Tentative: Jan-Mar 2027 · Source: ... · checked ..." for
 * a "window" entry. */
export function formatCountdown(entry: ExamDateEntry, now: Date = new Date()): string {
  const nowIST = getISTDateString(now);
  const sourceBit = `Source: ${entry.sourceNote} · ${formatSourceChecked(entry.lastVerified)}`;

  if (entry.type === "window") {
    const [, sm] = entry.windowStart!.split("-").map(Number);
    const [ey, em] = entry.windowEnd!.split("-").map(Number);
    const range = sm === em ? `${MONTHS[sm - 1]} ${ey}` : `${MONTHS[sm - 1]}–${MONTHS[em - 1]} ${ey}`;
    return `Tentative: ${range} · ${sourceBit}`;
  }

  const days = daysBetween(nowIST, entry.date!);
  const shortName = entry.name.replace(/\s+\d{4}$/, "");
  return `${days} day${days === 1 ? "" : "s"} to ${shortName} (${formatDisplayDate(entry.date!)}) · ${sourceBit}`;
}
