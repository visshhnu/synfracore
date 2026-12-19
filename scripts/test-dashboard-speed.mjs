// PERF4 — /dashboard server path: same data, fewer round trips in a row.
//
// Runs the real query functions (real @supabase/supabase-js) against a
// small in-memory PostgREST stand-in with a simulated 250 ms per DB round
// trip and the Workers limit of 6 connections waiting for response headers
// (a 7th waits for a free slot:
// https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections).
// "before" replays the old page order exactly (Clerk -> upsert -> 8 reads);
// "after" is lib/progress/dashboard.ts loadDashboard(). Checks the data is
// identical, the edge cases keep the old result, and prints before/after.
// Run with: npm run test:dashboard-speed

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const { createClient } = require("@supabase/supabase-js");

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-test-dash-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({
      entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false,
      alias: { "@": ROOT }, logLevel: "silent", packages: "external",
    });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const dash = loadModule(join(ROOT, "lib/progress/dashboard.ts"));
const q = loadModule(join(ROOT, "lib/supabase/queries.ts"));

let failures = 0;
function check(name, condition, detail) {
  if (condition) console.log(`  ok - ${name}`);
  else { failures++; console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`); }
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Same keys, each value identical (key order of the container is irrelevant).
const sameData = (a, b) => eq(Object.keys(a).sort(), Object.keys(b).sort()) && Object.keys(a).every((k) => eq(a[k], b[k]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- fixture rows (two users, so the user_id filter is exercised) ----------
const U = "user_sim_1";
const OTHER = "user_sim_2";
const iso = (n) => new Date(Date.UTC(2026, 11, 17, 12, 0, 0) - n * 3_600_000).toISOString();
const TABLES = {
  user_domain_preferences: [
    { user_id: U, academy_slug: "devops", created_at: iso(1) },
    { user_id: U, academy_slug: "cloud", created_at: iso(2) },
    { user_id: OTHER, academy_slug: "ai", created_at: iso(3) },
  ],
  lesson_progress: [
    { user_id: U, academy_slug: "devops", technology_slug: "docker", section_slug: "overview", status: "completed", completed_at: iso(1), created_at: iso(1) },
    { user_id: U, academy_slug: "devops", technology_slug: "docker", section_slug: "fundamentals", status: "in_progress", completed_at: null, created_at: iso(2) },
    { user_id: U, academy_slug: "cloud", technology_slug: "aws", section_slug: "overview", status: "completed", completed_at: iso(3), created_at: iso(3) },
    { user_id: U, academy_slug: "roadmaps", technology_slug: "cybersecurity", section_slug: "m1", status: "completed", completed_at: iso(4), created_at: iso(4) },
    { user_id: U, academy_slug: "roadmaps", technology_slug: "cybersecurity", section_slug: "m2", status: "in_progress", completed_at: null, created_at: iso(5) },
    { user_id: OTHER, academy_slug: "roadmaps", technology_slug: "cybersecurity", section_slug: "m3", status: "completed", completed_at: iso(6), created_at: iso(6) },
    // Phase 5: prep-workbook ticks ride on the same read (prepRows).
    { user_id: U, academy_slug: "prep", technology_slug: "mis", section_slug: "s01", status: "completed", completed_at: iso(7), created_at: iso(7) },
    { user_id: U, academy_slug: "prep", technology_slug: "mis", section_slug: "s02", status: "in_progress", completed_at: null, created_at: iso(8) },
    { user_id: OTHER, academy_slug: "prep", technology_slug: "mis", section_slug: "s03", status: "completed", completed_at: iso(9), created_at: iso(9) },
  ],
  recent_activity: Array.from({ length: 30 }, (_, i) => ({
    id: `act-${i}`, user_id: i % 7 === 6 ? OTHER : U, activity_type: i % 2 ? "lesson_viewed" : "lesson_completed",
    academy_slug: "devops", technology_slug: `tech-${i % 4}`, section_slug: "overview", metadata: null, created_at: iso(i),
  })),
  bookmarks: Array.from({ length: 7 }, (_, i) => ({
    id: `bm-${i}`, user_id: U, academy_slug: "devops", technology_slug: "docker", section_slug: `s${i}`, title: `Bookmark ${i}`, created_at: iso(i),
  })),
  quiz_attempts: [
    { user_id: U, academy_slug: "devops", technology_slug: "docker", score: 3, total: 5, created_at: iso(1) },
    { user_id: U, academy_slug: "cloud", technology_slug: "aws", score: 5, total: 5, created_at: iso(2) },
    { user_id: OTHER, academy_slug: "cloud", technology_slug: "aws", score: 0, total: 5, created_at: iso(3) },
  ],
  practice_results: Array.from({ length: 6 }, (_, i) => ({
    id: `pr-${i}`, user_id: U, kind: "practice", item_id: "aws-ccp", score: i, total: 10, detail: null, created_at: iso(i),
  })),
};
const PROFILE = { id: U, email: "sim@example.invalid", full_name: "Sim User", avatar_url: null, role: "user", onboarding_completed: true };

// ---- simulated network ------------------------------------------------------
function makeNet({ dbMs = 250, clerkMs = 100, limit = 6 } = {}) {
  let waiting = 0;
  let maxWaiting = 0;
  const queue = [];
  const counts = { db: 0, clerk: 0 };
  async function acquire() {
    if (waiting < limit) waiting++;
    else await new Promise((r) => queue.push(r));
    maxWaiting = Math.max(maxWaiting, waiting);
  }
  function release() {
    const next = queue.shift();
    if (next) next(); else waiting--;
  }

  // Minimal PostgREST: select, col=eq.v, order=col.desc|asc, limit; POST = upsert users.
  function respond(url, init) {
    const u = new URL(url);
    const table = u.pathname.replace(/^\/rest\/v1\//, "");
    const accept = new Headers(init?.headers).get("accept") ?? "";
    if ((init?.method ?? "GET") !== "GET") {
      return accept.includes("vnd.pgrst.object") ? PROFILE : [PROFILE];
    }
    let rows = [...(TABLES[table] ?? [])];
    let cols = null;
    for (const [k, v] of u.searchParams) {
      if (k === "select") cols = v === "*" ? null : v.split(",").map((s) => s.trim());
      else if (k === "order") {
        const [col, dir] = v.split(".");
        rows.sort((a, b) => (a[col] < b[col] ? -1 : a[col] > b[col] ? 1 : 0) * (dir === "desc" ? -1 : 1));
      } else if (k === "limit") continue;
      else if (v.startsWith("eq.")) rows = rows.filter((r) => String(r[k]) === v.slice(3));
    }
    const limitParam = u.searchParams.get("limit");
    if (limitParam) rows = rows.slice(0, Number(limitParam));
    return cols ? rows.map((r) => Object.fromEntries(cols.map((c) => [c, r[c]]))) : rows;
  }

  async function dbFetch(url, init) {
    counts.db++;
    await acquire();
    await sleep(dbMs);
    release();
    return new Response(JSON.stringify(respond(String(url), init)), { status: 200, headers: { "content-type": "application/json" } });
  }
  async function clerkCurrentUser() {
    counts.clerk++;
    await acquire();
    await sleep(clerkMs);
    release();
    return { id: U, firstName: "Sim", lastName: "User", primaryEmailAddress: { emailAddress: PROFILE.email }, imageUrl: null };
  }
  const supabase = createClient("https://sim.supabase.invalid", "sim-anon-key", {
    global: { fetch: dbFetch },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return { supabase, clerkCurrentUser, counts, maxWaiting: () => maxWaiting };
}

// ensureUserRecord's one round trip (upsert ... select().single()).
async function simEnsureUser(supabase, user, extra = {}) {
  if (!user) return { profile: null, errorMessage: null };
  const { data, error } = await supabase.from("users").upsert({ id: user.id, email: PROFILE.email }, { onConflict: "id" }).select().single();
  return error ? { profile: null, errorMessage: error.message } : { profile: data, errorMessage: null, ...extra };
}

// The page as it was before PERF4 (app/dashboard/page.tsx at d12a273), step for step.
async function before(net) {
  const clerkUser = await net.clerkCurrentUser();
  const { profile } = await simEnsureUser(net.supabase, clerkUser);
  const userId = clerkUser?.id ?? "";
  const s = net.supabase;
  const [domainPrefs, progressSummary, recentActivity, bookmarks, quizSummary, practiceResults, activityLog, trackRows] = await Promise.all([
    q.getDomainPreferences(s, userId),
    q.getProgressSummary(s, userId),
    q.getRecentActivity(s, userId, 20),
    q.getBookmarks(s, userId, 5),
    q.getQuizSummary(s, userId),
    // DASH2 widened two of the same reads (practice_results limit 5 -> 100,
    // recent_activity + activity_type, academy_slug); the request count and
    // shape are unchanged, so "before" reads them the same way.
    dash.getPracticeResults(s, userId, dash.PRACTICE_RESULTS_LIMIT),
    dash.getActivityLog(s, userId),
    dash.getTrackModuleRows(s, userId),
  ]);
  // prepRows (Phase 5) did not exist before PERF4; it is the expected
  // filter of the fixture, so "same data" still compares every field.
  const prepRows = [{ academy_slug: "prep", technology_slug: "mis", section_slug: "s01" }];
  // DASH2: derived from the same two reads (expected values of the fixture).
  const completedKeys = TABLES.lesson_progress.filter((r) => r.user_id === U && r.status === "completed").map((r) => `${r.academy_slug}|${r.technology_slug}|${r.section_slug}`);
  // DASH2 fix 3: completed_at rides on the same lesson_progress read.
  const completionTimes = TABLES.lesson_progress.filter((r) => r.user_id === U && r.status === "completed").map((r) => ({ academy_slug: r.academy_slug, completed_at: r.completed_at }));
  const activityTimes = activityLog.map((r) => r.created_at);
  return { profile, data: { domainPrefs, progressSummary, recentActivity, bookmarks, quizSummary, practiceResults, activityTimes, trackRows, prepRows, completedKeys, completionTimes, activityLog } };
}

function after(net, { sessionUserId = U, relinked = false, clerkNull = false } = {}) {
  return dash.loadDashboard({
    getClerkUser: () => (clerkNull ? Promise.resolve(null) : net.clerkCurrentUser()),
    getSessionUserId: async () => sessionUserId,
    ensureUser: (u) => simEnsureUser(net.supabase, u, relinked ? { relinked: true } : {}),
    fetchData: (uid) => dash.getDashboardData(net.supabase, uid),
  });
}

async function timedRun(fn) {
  const t0 = performance.now();
  const out = await fn();
  return { out, ms: Math.round(performance.now() - t0) };
}

// ---- 1. same data -----------------------------------------------------------
console.log("\n== same data on screen");
{
  const b = await before(makeNet({ dbMs: 5, clerkMs: 5 }));
  const a = await after(makeNet({ dbMs: 5, clerkMs: 5 }));
  check("fixture is non-trivial (rows in every list)", Object.values(b.data).every((v) => (Array.isArray(v) ? v.length > 0 : v.totalAttempts > 0)));
  check("same set of fields", eq(Object.keys(b.data).sort(), Object.keys(a.data).sort()));
  for (const key of Object.keys(b.data)) check(`${key} identical`, eq(b.data[key], a.data[key]), `before=${JSON.stringify(b.data[key])}\n         after =${JSON.stringify(a.data[key])}`);
  check("profile identical", eq(b.profile, a.profile));
  check("merged lesson_progress == getProgressSummary + getTrackModuleRows", eq(b.data.trackRows, [{ academy_slug: "roadmaps", technology_slug: "cybersecurity", section_slug: "m1" }]));
  check("prepRows: this user's completed prep ticks only, from the same read", eq(a.data.prepRows, [{ academy_slug: "prep", technology_slug: "mis", section_slug: "s01" }]));
  check("completionTimes (DASH2 fix 3): this user's completed rows only, with completed_at, from the same read", a.data.completionTimes.length === 4 && a.data.completionTimes.every((r) => typeof r.completed_at === "string"), JSON.stringify(a.data.completionTimes));
}

console.log("\n== edge cases keep the old result");
{
  const net = makeNet({ dbMs: 5, clerkMs: 5 });
  const r = await after(net, { clerkNull: true });
  check("no Clerk user -> empty data, no profile (as before)", sameData(r.data, dash.EMPTY_DASHBOARD_DATA) && r.profile === null);

  const net2 = makeNet({ dbMs: 5, clerkMs: 5 });
  const r2 = await after(net2, { sessionUserId: null });
  const b2 = await before(makeNet({ dbMs: 5, clerkMs: 5 }));
  check("no session id -> reads after Clerk (old order), same data", sameData(r2.data, b2.data) && net2.counts.db === 8, `db=${net2.counts.db}`);

  const net3 = makeNet({ dbMs: 5, clerkMs: 5 });
  const r3 = await after(net3, { relinked: true });
  check("relinked -> re-read after the upsert (old order), same data", sameData(r3.data, b2.data) && net3.counts.db === 1 + 7 + 7, `db=${net3.counts.db}`);

  const net4 = makeNet({ dbMs: 5, clerkMs: 5 });
  await after(net4);
  check("normal load: 1 upsert + 7 reads (was 1 + 8), 1 Clerk call", net4.counts.db === 8 && net4.counts.clerk === 1);
}

// ---- 2. before / after at 250 ms per DB round trip --------------------------
console.log("\n== timing: 250 ms per DB round trip, 6-connection limit");
const results = [];
for (const clerkMs of [100, 250]) {
  const nb = makeNet({ dbMs: 250, clerkMs });
  const b = await timedRun(() => before(nb));
  const na = makeNet({ dbMs: 250, clerkMs });
  const a = await timedRun(() => after(na));
  results.push({ clerkMs, before: b.ms, after: a.ms, dbBefore: nb.counts.db, dbAfter: na.counts.db });
  console.log(`  Clerk ${clerkMs} ms: before ${b.ms} ms (${nb.counts.db} DB requests) -> after ${a.ms} ms (${na.counts.db} DB requests)`);
  check(`Clerk ${clerkMs} ms: before is Clerk + 3 DB round trips in a row`, b.ms >= clerkMs + 750 - 20 && b.ms < clerkMs + 750 + 200);
  check(`Clerk ${clerkMs} ms: after is 2 DB round trips (no Clerk wait in front)`, a.ms >= 500 - 20 && a.ms < Math.max(500, clerkMs + 250) + 200);
  check(`Clerk ${clerkMs} ms: never more than 6 waiting`, nb.maxWaiting() <= 6 && na.maxWaiting() <= 6);
}

console.log(failures === 0 ? "\nAll dashboard-speed tests passed." : `\n${failures} dashboard-speed test(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
