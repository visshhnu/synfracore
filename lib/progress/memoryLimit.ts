// Per-isolate, in-memory rate limit for POST /api/progress.
//
// Why not lib/rateLimit.ts (KV) here: every allowed KV-limited request does
// one KV write, and Workers KV on the free plan allows 1,000 writes/day for
// the whole account — the same namespace blog likes and /api/subscribe use.
// A tick-per-section endpoint would spend that budget and break those
// features. /api/progress/sync (once per user per browser) does use the KV
// limiter. This limiter is best-effort (each isolate counts separately),
// which is enough to stop one client hammering the route; the route also
// needs a signed-in Clerk session and caps the body at 4 KB.
const hits = new Map<string, { count: number; resetAt: number }>();
const MAX_KEYS = 5000;

export function isMemoryRateLimited(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    if (hits.size >= MAX_KEYS) hits.clear();
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count++;
  return entry.count > limit;
}
