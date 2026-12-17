// SynfraCore — client error-log send limits (PERF2 review, 2026-12-17).
//
// Each /api/log-error POST costs one KV write (lib/rateLimit.ts); Workers
// Free allows 1,000 KV writes/day. lib/errorLog.ts must send the same
// message + route at most once per browser session, and at most 3 logs per
// page load. Runs lib/errorLog.ts (bundled with esbuild) against a fake
// window, sessionStorage and fetch.
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log(`  FAIL: ${m}`); } };

function loadFresh() {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-test-errlog-"));
  const out = join(dir, "mod.cjs");
  try {
    const r = buildSync({ entryPoints: [join(ROOT, "lib/errorLog.ts")], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(out, r.outputFiles[0].contents);
    return require(out);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), size: () => m.size };
}

function setup({ storage, path = "/privacy" } = {}) {
  const posts = [];
  globalThis.fetch = (url, init) => { posts.push({ url, body: JSON.parse(init.body) }); return Promise.resolve({ ok: true }); };
  const win = { location: { pathname: path } };
  Object.defineProperty(win, "sessionStorage", { get() { if (storage === "throws") throw new Error("SecurityError"); return storage; } });
  globalThis.window = win;
  return posts;
}

const mod = loadFresh();
const { logClientError, resetErrorLogLimitsForTests, MAX_LOGS_PER_PAGE_LOAD, SESSION_KEY_PREFIX, errorLogKey } = mod;
ok(MAX_LOGS_PER_PAGE_LOAD === 3, "page-load cap is 3");

// 1. same message + route: once per session, across page loads
{
  const store = memoryStorage();
  let posts = setup({ storage: store });
  resetErrorLogLimitsForTests();
  for (let i = 0; i < 5; i++) logClientError({ message: "Minified React error #418", source: "unhandled" });
  ok(posts.length === 1, `same message + route sent once in a page load (sent ${posts.length})`);
  ok(store.getItem(SESSION_KEY_PREFIX + errorLogKey("Minified React error #418", "/privacy")) === "1", "session key recorded");
  resetErrorLogLimitsForTests(); // next page load, same session (storage kept)
  posts = setup({ storage: store });
  logClientError({ message: "Minified React error #418", source: "unhandled" });
  ok(posts.length === 0, "same message + route not sent again on the next page load in the same session");
  posts = setup({ storage: store, path: "/academies" });
  logClientError({ message: "Minified React error #418", source: "unhandled" });
  ok(posts.length === 1 && posts[0].body.route === "/academies", "same message on a different route is sent");
}

// 2. at most 3 per page load, even with distinct messages
{
  const store = memoryStorage();
  const posts = setup({ storage: store });
  resetErrorLogLimitsForTests();
  for (let i = 0; i < 10; i++) logClientError({ message: `error ${i}`, source: "unhandled" });
  ok(posts.length === 3, `distinct messages capped at 3 per page load (sent ${posts.length})`);
  ok(store.size() === 3, "messages not sent are not marked as seen (can be logged on a later page load)");
  resetErrorLogLimitsForTests();
  const posts2 = setup({ storage: store });
  for (let i = 0; i < 10; i++) logClientError({ message: `error ${i}`, source: "unhandled" });
  ok(posts2.length === 3 && posts2[0].body.message === "error 3", "next page load sends the next 3 unseen messages");
}

// 3. storage unavailable: memory fallback still dedupes, cap still holds, never throws
{
  const posts = setup({ storage: "throws" });
  resetErrorLogLimitsForTests();
  let threw = false;
  try { for (let i = 0; i < 4; i++) logClientError({ message: "same", source: "unhandled" }); } catch { threw = true; }
  ok(!threw, "no throw when sessionStorage is blocked");
  ok(posts.length === 1, `blocked storage: same message sent once (sent ${posts.length})`);
  for (let i = 0; i < 5; i++) logClientError({ message: `m${i}`, source: "unhandled" });
  ok(posts.length === 3, `blocked storage: cap of 3 still holds (sent ${posts.length})`);
}

// 4. setItem throws (quota): fallback, no throw
{
  const quota = { getItem: () => null, setItem: () => { throw new Error("QuotaExceededError"); } };
  const posts = setup({ storage: quota });
  resetErrorLogLimitsForTests();
  logClientError({ message: "q", source: "unhandled" });
  logClientError({ message: "q", source: "unhandled" });
  ok(posts.length === 1, `storage quota error: same message sent once (sent ${posts.length})`);
}

// 5. hash: short, stable, route-sensitive
ok(/^[0-9a-f]{8}$/.test(errorLogKey("x", "/a")) && errorLogKey("x", "/a") === errorLogKey("x", "/a") && errorLogKey("x", "/a") !== errorLogKey("x", "/b"), "key is 8 hex chars, stable, route-sensitive");

// 6. limits are checked before fetch, and the KV reason is documented
const src = readFileSync(join(ROOT, "lib/errorLog.ts"), "utf8");
ok(src.indexOf("MAX_LOGS_PER_PAGE_LOAD) return") < src.indexOf('fetch("/api/log-error"'), "cap checked before fetch");
ok(/1,000 KV writes per day/.test(src) && /lib\/rateLimit\.ts/.test(src), "KV-budget reason in the comment");

delete globalThis.window;
console.log(`test:error-log-limits — ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
