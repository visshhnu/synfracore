// EMR v2.1 — search over the FY2027 ICD-10-CM Tabular List, used by the
// Practice EMR's Code Search panel and by scripts/test-icd-search.mjs.
// Pure functions, no network: the caller hands in the loaded chunk data
// (public/data/icd10/A.json … Z.json, see
// scripts/generate-icd-search-chunks.mjs).
import { normalizeIcdCode } from "./normalizeIcdCode";

/** [code, long description] — every entry is a billable code. */
export type IcdEntry = [string, string];

/** The note types the FY2027 data file actually holds. Includes, Excludes1,
 * Excludes2 and "code also" notes are NOT in the data — the panel says so. */
export type IcdNotes = { useAdditionalCode?: string[][]; codeFirst?: string[][] };

export type IcdChunk = { codes: IcdEntry[]; notes: Record<string, IcdNotes> };

export type IcdResult = { code: string; description: string; matchedBy: "code" | "words" };

export const ICD_SEARCH_LIMIT = 50;
export const ICD_CHUNK_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function looksLikeCode(token: string): boolean {
  // A letter (or a 1/0 typed for I/O) followed by a digit: "I13", "e11.22", "150.32".
  return /^[A-Za-z01][0-9]/.test(token);
}

function wordScore(descLower: string, tokens: string[]): number {
  // One point per token that starts a word in the description, so a search
  // for "kidney" ranks "kidney disease" above a word that merely contains it.
  let score = 0;
  for (const t of tokens) {
    const at = descLower.indexOf(t);
    if (at === 0 || (at > 0 && /[^a-z0-9]/.test(descLower[at - 1]))) score++;
  }
  return score;
}

/**
 * Search rules:
 *  - empty query: nothing.
 *  - a single code-shaped token: the exact code first, then every code that
 *    starts with it (dot optional), in code order.
 *  - words: case-insensitive, every word must appear in the description, in
 *    any order. Best match first (words that start a word, then the shorter
 *    description, then code order).
 *  - at most `limit` results; `total` is the full match count.
 */
export function searchIcd(entries: IcdEntry[], query: string, limit = ICD_SEARCH_LIMIT): { results: IcdResult[]; total: number } {
  const q = query.trim();
  if (!q) return { results: [], total: 0 };
  const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);

  const out: IcdResult[] = [];
  const seen = new Set<string>();

  if (tokens.length === 1 && looksLikeCode(tokens[0])) {
    const normalized = normalizeIcdCode(tokens[0]);
    const bare = normalized.replace(/\./g, "");
    const exact: IcdResult[] = [];
    const prefix: IcdResult[] = [];
    for (const [code, description] of entries) {
      if (code === normalized) exact.push({ code, description, matchedBy: "code" });
      else if (code.replace(/\./g, "").startsWith(bare)) prefix.push({ code, description, matchedBy: "code" });
    }
    for (const r of [...exact, ...prefix]) {
      out.push(r);
      seen.add(r.code);
    }
  }

  const wordMatches: { r: IcdResult; score: number; len: number }[] = [];
  for (const [code, description] of entries) {
    if (seen.has(code)) continue;
    const lower = description.toLowerCase();
    if (tokens.every((t) => lower.includes(t))) {
      wordMatches.push({ r: { code, description, matchedBy: "words" }, score: wordScore(lower, tokens), len: description.length });
    }
  }
  wordMatches.sort((a, b) => b.score - a.score || a.len - b.len || (a.r.code < b.r.code ? -1 : 1));
  for (const m of wordMatches) out.push(m.r);

  return { results: out.slice(0, limit), total: out.length };
}

/** What a coding row says about a typed code (fix round B4).
 *  - "chart": in this chart's code list (public/data/emr-codes.json).
 *  - "other": a real billable FY2027 code, just not one of this chart's.
 *  - "partial": the start of real codes (e.g. "E11" or "E11.2") — not billable
 *    on its own.
 *  - "invalid": not an FY2027 ICD-10-CM code at all.
 *  - "loading": the letter's chunk isn't loaded yet.
 * `normalized` must already be normalizeIcdCode()'d. */
export type TypedCodeInfo =
  | { kind: "chart" | "other"; description: string }
  | { kind: "partial" | "invalid" | "loading" };

export function describeTypedCode(
  normalized: string,
  chartLookup: Record<string, string> | null | undefined,
  chunk: IcdChunk | null | undefined,
): TypedCodeInfo {
  const fromChart = chartLookup?.[normalized];
  if (fromChart) return { kind: "chart", description: fromChart };
  if (!/^[A-Z]/.test(normalized)) return { kind: "invalid" };
  if (!chunk) return { kind: "loading" };
  const hit = chunk.codes.find(([code]) => code === normalized);
  if (hit) return { kind: "other", description: hit[1] };
  const bare = normalized.replace(/\./g, "");
  if (bare.length >= 3 && chunk.codes.some(([code]) => code.replace(/\./g, "").startsWith(bare))) return { kind: "partial" };
  return { kind: "invalid" };
}

export const TYPED_CODE_TEXT = {
  notInChart: "(not in this chart's answer codes)",
  invalid: "Not a valid FY2027 ICD-10-CM code",
  partial: "Not a billable code on its own — real codes start like this but need more characters.",
  loading: "Looking up this code…",
};

/** Notes that apply to a code: its own, then each parent's (E11.22 → E11.2 → E11). */
export function notesForCode(notes: Record<string, IcdNotes>, code: string): { from: string; notes: IcdNotes }[] {
  const out: { from: string; notes: IcdNotes }[] = [];
  const dot = code.indexOf(".");
  const levels: string[] = [code];
  if (dot !== -1) {
    for (let len = code.length - 1; len > dot + 1; len--) levels.push(code.slice(0, len));
    levels.push(code.slice(0, dot));
  }
  const seenText = new Set<string>();
  for (const level of levels) {
    const n = notes[level];
    if (!n) continue;
    // A child usually repeats its parent's note; show each note once.
    const fresh: IcdNotes = {};
    for (const key of ["useAdditionalCode", "codeFirst"] as const) {
      const groups = (n[key] ?? []).filter((g) => {
        const sig = `${key}:${g.join("|")}`;
        if (seenText.has(sig)) return false;
        seenText.add(sig);
        return true;
      });
      if (groups.length > 0) fresh[key] = groups;
    }
    if (fresh.useAdditionalCode || fresh.codeFirst) out.push({ from: level, notes: fresh });
  }
  return out;
}
