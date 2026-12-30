// Phase-D3 Part 2: track metadata shared between the /daily picker, the
// pool loader, and the exam-countdown cards (lib/data/examDates.ts tags
// its entries with these same track ids).
export type TrackId = "tech-ai" | "data" | "healthcare" | "govt-exams" | "marketing" | "all";

export const TRACKS: { id: TrackId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "tech-ai", label: "Tech & AI" },
  { id: "data", label: "Data" },
  { id: "healthcare", label: "Healthcare Coding" },
  { id: "govt-exams", label: "Govt Exams" },
  { id: "marketing", label: "Marketing" },
];

export const DEFAULT_TRACK: TrackId = "all";

export function isTrackId(value: string): value is TrackId {
  return TRACKS.some((t) => t.id === value);
}

export type DailyPoolQuestion = {
  id: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  setSlug: string;
  setTitle: string;
  /** PRAC1 B2: present (true) only when the source question keeps its option order. */
  fixedOptions?: boolean;
};

/** scripts/generate-daily-pool.mjs splits the pool into one static JSON
 * file per track whenever the combined size is over 400 KiB (true today —
 * see its own run output), and writes a single combined daily-pool.json
 * otherwise. Fetched client-side, once per track, from a plain static
 * asset — no API route, no backend. Tries the per-track file first and
 * falls back to the combined file so this keeps working either way. */
export async function loadDailyPool(track: TrackId): Promise<DailyPoolQuestion[]> {
  const perTrack = await fetch(`/data/daily-pool-${track}.json`);
  if (perTrack.ok) return perTrack.json();

  const combined = await fetch("/data/daily-pool.json");
  if (!combined.ok) throw new Error(`Could not load the daily pool for track "${track}" (HTTP ${combined.status}).`);
  const data = await combined.json();
  if (data && data.split) {
    throw new Error(`Daily pool for track "${track}" is missing (per-track file 404, combined file is a split marker).`);
  }
  return data[track] ?? [];
}
