// Client-side error logging — posts to app/api/log-error/route.ts, which
// does the actual Supabase insert with the service-role key (client code
// can never hold that key). Fire-and-forget and fully swallowed on
// failure: a logging failure must never itself break the page the user is
// already having a bad time on. See docs/error-logs-schema.sql for the
// table this ultimately writes to, and why Sentry isn't used instead
// (~650KB gzip, ~96% of the free Workers plan's 3MB limit — see
// docs/OPERATIONAL-GUIDE.md's Sentry section).
//
// Send limits (PERF2 review, 2026-12-17) — the KV budget:
// every POST to /api/log-error costs one Cloudflare KV write (the per-IP
// rate-limit counter, lib/rateLimit.ts `kv.put`), and Workers Free allows
// 1,000 KV writes per day for the whole account. Since ErrorLogListener
// also catches hydration errors (#418), one bad deploy could make every
// visitor log on every page view, use up the day's writes and break every
// other KV feature (rate limits, blog). So, in the browser:
//   - the same message + route is sent at most once per browser session
//     (sessionStorage key with a short hash; an in-memory set when storage
//     is unavailable);
//   - at most MAX_LOGS_PER_PAGE_LOAD logs are sent per page load.
// Both are enforced before fetch(); tested in scripts/test-error-log-limits.mjs.
export type ErrorLogSource = "client-boundary" | "global-boundary" | "unhandled";

export const MAX_LOGS_PER_PAGE_LOAD = 3;
export const SESSION_KEY_PREFIX = "synfra-errlog:";

// Module state lives for one page load (a full reload starts it again).
let sentThisPageLoad = 0;
const seenWithoutStorage = new Set<string>();

/** Short, stable hash (FNV-1a, 32-bit, hex) of message + route. */
export function errorLogKey(message: string, route: string | null): string {
  let h = 0x811c9dc5;
  const s = `${route ?? ""}\u0000${message}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** True the first time this key is seen in this browser session; records it. */
function firstTimeThisSession(key: string): boolean {
  try {
    const storage = window.sessionStorage;
    const k = SESSION_KEY_PREFIX + key;
    if (storage.getItem(k) !== null) return false;
    storage.setItem(k, "1");
    return true;
  } catch {
    // Storage blocked or full (private mode, quota): fall back to memory.
    if (seenWithoutStorage.has(key)) return false;
    seenWithoutStorage.add(key);
    return true;
  }
}

/** Test hook: forget the per-page-load state (as a new page load would). */
export function resetErrorLogLimitsForTests() {
  sentThisPageLoad = 0;
  seenWithoutStorage.clear();
}

export function logClientError(params: {
  message: string;
  stack?: string | null;
  source: ErrorLogSource;
  digest?: string | null;
}) {
  try {
    if (typeof window === "undefined") return;
    if (sentThisPageLoad >= MAX_LOGS_PER_PAGE_LOAD) return;
    const route = window.location.pathname;
    if (!firstTimeThisSession(errorLogKey(params.message, route))) return;
    sentThisPageLoad++;
    const body = JSON.stringify({
      message: params.message,
      stack: params.stack ?? null,
      source: params.source,
      digest: params.digest ?? null,
      route,
    });
    // navigator.sendBeacon doesn't let us set a JSON content-type reliably
    // across browsers, and this fires rarely enough (only on real errors)
    // that a fire-and-forget fetch with keepalive is simpler and just as
    // safe to send during/right before unload.
    fetch("/api/log-error", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never let logging itself throw.
  }
}
