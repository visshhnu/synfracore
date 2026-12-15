// SEC1 Stage 3 — mock exam scoring and certificate rules. Pure: no DOM,
// network or database, so the same code runs in the browser (the mock
// page), in the Worker (GET /api/certificate/[track]) and in
// scripts/test-mock-cert.mjs.

export type MockQuestion = { id: string; correct: number; domain?: string };
export type MockModule = { num: number; title: string; level: 1 | 2 | 3; practiceDomain: string };

export type Tally = { score: number; total: number; pct: number };
export type TopicTally = Tally & { num: number; title: string; level: 1 | 2 | 3 };
export type MockScore = Tally & { byLevel: Record<1 | 2 | 3, Tally>; byTopic: TopicTally[] };

export const pctOf = (score: number, total: number): number => (total > 0 ? Math.round((score / total) * 100) : 0);

/** Unanswered questions count as wrong. A question whose domain is not a
 * module of the track still counts towards the overall score. */
export function scoreMock(questions: MockQuestion[], answers: Record<string, number>, modules: MockModule[]): MockScore {
  const byDomain = new Map(modules.map((m) => [m.practiceDomain, m]));
  const levels: Record<1 | 2 | 3, { score: number; total: number }> = { 1: { score: 0, total: 0 }, 2: { score: 0, total: 0 }, 3: { score: 0, total: 0 } };
  const topics = new Map<number, { score: number; total: number }>();
  let score = 0;
  for (const q of questions) {
    const right = answers[q.id] === q.correct ? 1 : 0;
    score += right;
    const m = q.domain ? byDomain.get(q.domain) : undefined;
    if (!m) continue;
    levels[m.level].score += right;
    levels[m.level].total += 1;
    const t = topics.get(m.num) ?? { score: 0, total: 0 };
    t.score += right;
    t.total += 1;
    topics.set(m.num, t);
  }
  const tally = (t: { score: number; total: number }): Tally => ({ ...t, pct: pctOf(t.score, t.total) });
  return {
    ...tally({ score, total: questions.length }),
    byLevel: { 1: tally(levels[1]), 2: tally(levels[2]), 3: tally(levels[3]) },
    byTopic: modules.filter((m) => topics.has(m.num)).map((m) => ({ num: m.num, title: m.title, level: m.level, ...tally(topics.get(m.num)!) })),
  };
}

/** Sub-scores saved with the result (ResultDetail rules: short camelCase
 * keys, numbers only — never free text). */
export function mockResultDetail(s: MockScore, minutesUsed: number): Record<string, number> {
  return {
    level1: s.byLevel[1].score, level2: s.byLevel[2].score, level3: s.byLevel[3].score,
    minutes: Math.max(0, Math.min(100000, Math.round(minutesUsed))),
  };
}

/** "mm:ss" for the countdown. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export type Eligibility = {
  modulesDone: number;
  modulesTotal: number;
  bestMockPct: number | null;
  passPct: number;
  eligible: boolean;
};

/** Both conditions, no rounding up: every module ticked AND a best mock
 * score at or above the pass mark. */
export function certificateEligibility(modulesDone: number, modulesTotal: number, bestMockPct: number | null, passPct: number): Eligibility {
  const eligible = modulesTotal > 0 && modulesDone >= modulesTotal && bestMockPct !== null && bestMockPct >= passPct;
  return { modulesDone, modulesTotal, bestMockPct, passPct, eligible };
}

/** Best percentage from saved results (score/total rows), or null. */
export function bestPct(rows: { score: number; total: number }[]): number | null {
  let best: number | null = null;
  for (const r of rows) {
    if (!(r.total > 0)) continue;
    const p = pctOf(r.score, r.total);
    if (best === null || p > best) best = p;
  }
  return best;
}

/** Minimum length for CERT_ID_SECRET. A shorter value is treated as missing. */
export const CERT_ID_SECRET_MIN_LENGTH = 32;

/** True only for a secret long enough to use. */
export function isUsableCertSecret(secret: string | undefined | null): secret is string {
  return typeof secret === "string" && secret.length >= CERT_ID_SECRET_MIN_LENGTH;
}

/** Certificate ID: "SC-" + a track code + 12 hex characters of
 * HMAC-SHA-256(secret, userId + ":" + trackSlug), grouped for reading.
 * The secret is the server-only CERT_ID_SECRET (a Workers secret, never in
 * the repo). The ID is the same every time for one user and track, says
 * nothing about the person, and without the secret nobody can compute it
 * from a user id or check a guess. Changing the secret changes EVERY ID.
 * Throws if the secret is missing or too short: there is deliberately no
 * plain-hash fallback. Web Crypto only (Worker and Node). */
export async function certificateId(userId: string, trackSlug: string, trackCode: string, secret: string): Promise<string> {
  if (!isUsableCertSecret(secret)) throw new Error("CERT_ID_SECRET is missing or too short");
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`${userId}:${trackSlug}`)));
  const hex = Array.from(mac.slice(0, 6), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `SC-${trackCode}-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

export const CERTIFICATE_ID_RE = /^SC-[A-Z0-9]{2,8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/;

/** The one wording the certificate must carry. */
export const CERTIFICATE_DISCLAIMER = "SynfraCore course completion — not an industry certification";
