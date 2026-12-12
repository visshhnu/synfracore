// G0 client helpers: read this browser's existing localStorage progress for
// the one-time sync, write DB ticks back, and keep a small retry queue.
// Every storage access is wrapped: private browsing must keep working.
// The resume builder's storage is personal free text and is NEVER read here.
import type { ProgressBody, SectionRef, SyncResult } from "./types";

export const SECTION_PREFIX = "synfra_progress_";
const EMR_PREFIX = "synfracore-emr-practice:";
const DAILY_KEY = "synfracore-daily:v1";
const INTERVIEW_RE = /^synfracore:interview:([a-z0-9-]+):([a-z]+):best$/;
const PENDING_KEY = "synfra_progress_pending";
const MAX_PENDING = 50;

export const syncedFlagKey = (userId: string) => `synfra_progress_synced_${userId}`;
export const sectionStorageKey = (s: SectionRef) => `${SECTION_PREFIX}${s.academy}_${s.technology}_${s.section}`;

/** Parses a ProgressTracker key. Slugs never contain "_" (kebab-case, plus
 * one "/" in /learn technology slugs), so the 3-way split is unambiguous;
 * anything else is skipped and the server re-checks against the registry. */
export function parseSectionKey(key: string): SectionRef | null {
  if (!key.startsWith(SECTION_PREFIX) || key === PENDING_KEY || key.startsWith("synfra_progress_synced_")) return null;
  const parts = key.slice(SECTION_PREFIX.length).split("_");
  if (parts.length !== 3 || parts.some((p) => !p)) return null;
  return { academy: parts[0], technology: parts[1], section: parts[2] };
}

function storageKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k) keys.push(k);
  }
  return keys;
}

/** Everything this browser knows, shaped for POST /api/progress/sync. */
export function collectLocalProgress(): { sections: SectionRef[]; results: SyncResult[] } {
  const sections: SectionRef[] = [];
  const results: SyncResult[] = [];
  try {
    for (const key of storageKeys()) {
      const s = parseSectionKey(key);
      if (s && window.localStorage.getItem(key) === "1") { sections.push(s); continue; }

      if (key.startsWith(EMR_PREFIX)) {
        const caseId = key.slice(EMR_PREFIX.length);
        const st = JSON.parse(window.localStorage.getItem(key) ?? "null");
        const best = Number(st?.bestScore), attempts = Number(st?.attempts);
        if (attempts > 0 && Number.isInteger(best) && best >= 0 && best <= 100) {
          results.push({ kind: "emr", itemId: caseId, score: best, total: 100, detail: { attempts }, clientRef: `sync-best:emr:${caseId}:${best}` });
        }
        continue;
      }

      if (key === DAILY_KEY) {
        const st = JSON.parse(window.localStorage.getItem(key) ?? "null");
        for (const [ref, score] of Object.entries((st?.completions ?? {}) as Record<string, unknown>)) {
          if (Number.isInteger(score) && (score as number) >= 0 && (score as number) <= 5) {
            results.push({ kind: "daily", itemId: ref, score: score as number, total: 5, clientRef: `daily:${ref}` });
          }
        }
        continue;
      }

      const m = key.match(INTERVIEW_RE);
      if (m) {
        const pct = Number(window.localStorage.getItem(key));
        if (Number.isInteger(pct) && pct >= 0 && pct <= 100) {
          results.push({ kind: "interview", itemId: `${m[1]}:${m[2]}`, score: pct, total: 100, clientRef: `sync-best:interview:${m[1]}:${m[2]}:${pct}` });
        }
      }
    }
  } catch {
    // Unreadable storage: sync whatever was collected before the error.
  }
  return { sections, results };
}

/** Shows ticks saved on other devices. Adds keys only — never removes one. */
export function applyCompletedSections(sections: SectionRef[]): void {
  try {
    for (const s of sections) window.localStorage.setItem(sectionStorageKey(s), "1");
  } catch {
    // Storage full or blocked: the DB still has them; the dashboard shows them.
  }
}

type Pending = { body: ProgressBody; tries: number };

export function readPending(): Pending[] {
  try {
    const raw = window.localStorage.getItem(PENDING_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function writePending(list: Pending[]): void {
  try {
    if (list.length === 0) window.localStorage.removeItem(PENDING_KEY);
    else window.localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-MAX_PENDING)));
  } catch {
    // Nothing more to do: the localStorage copy of the progress itself stays.
  }
}

export function queuePending(body: ProgressBody): void {
  writePending([...readPending(), { body, tries: 1 }]);
}
