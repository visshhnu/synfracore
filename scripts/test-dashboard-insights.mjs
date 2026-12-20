#!/usr/bin/env node
// test:dashboard-insights (DASH2, 2026-12-19): the dashboard v2 maths in
// lib/progress/insights.ts and lib/progress/dashboardView.ts, against
// fixtures. Pure: no network, no database, no build.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
function loadModule(entryPoint) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-test-insights-"));
  const out = join(dir, "mod.cjs");
  try {
    const r = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(out, r.outputFiles[0].contents);
    return require(out);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const I = loadModule(join(ROOT, "lib/progress/insights.ts"));
const { buildDashboardView } = loadModule(join(ROOT, "lib/progress/dashboardView.ts"));
const F = loadModule(join(ROOT, "lib/progress/dashboardFixture.ts"));
const { prepWorkbooks } = loadModule(join(ROOT, "lib/data/prep/index.ts"));

let failures = 0;
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function check(name, ok, detail = "") { console.log(`  ${ok ? "ok  " : "FAIL"} - ${name}`); if (!ok) { failures++; if (detail) console.log(`         ${detail}`); } }

const NOW = "2026-12-19T10:00:00.000Z";
const day = (n, h = 9) => new Date(Date.parse(NOW) - n * 86_400_000 - (10 - h) * 3_600_000).toISOString();

console.log("\n== 7-day trends");
{
  const times = [day(0), day(0), day(3), day(6, 1), day(7), day(13, 23), day(14)];
  const t = I.trend7(times, (x) => x, NOW);
  check("last 7 UTC days (today..6 days ago) vs 7..13 days ago; day 14 excluded", eq(t, { last7: 4, prev7: 2, delta: 2 }), JSON.stringify(t));
  check("weights (questions answered) are summed", I.trend7([{ at: day(1), n: 12 }, { at: day(8), n: 5 }], (x) => x.at, NOW, (x) => x.n).delta === 7);
  check("a future timestamp is ignored", I.trend7([new Date(Date.parse(NOW) + 2 * 86_400_000).toISOString()], (x) => x, NOW).last7 === 0);
  check("UTC day boundary: 00:30 today counts as today", I.trend7(["2026-12-19T00:30:00Z", "2026-12-12T23:59:00Z"], (x) => x, NOW).last7 === 1);
  const a = I.activeDaysTrend([day(0), day(0, 1), day(1), day(8), day(9), day(10)], NOW);
  check("active days count distinct days, not events", eq(a, { last7: 2, prev7: 3, delta: -1 }), JSON.stringify(a));
  check("trend text", I.trendText({ last7: 3, prev7: 1, delta: 2 }) === "+2 vs last week" && I.trendText({ last7: 0, prev7: 2, delta: -2 }, " days") === "−2 days vs last week" && I.trendText({ last7: 0, prev7: 0, delta: 0 }) === "none this week" && I.trendText({ last7: 2, prev7: 2, delta: 0 }) === "same as last week");
}

console.log("\n== activity chart");
{
  const days = I.activityDays([day(0), day(1), day(1), day(2), day(4)], NOW, 30);
  check("30 days, oldest first, ending today", days.length === 30 && days[29].date === "2026-12-19" && days[0].date === "2026-11-20");
  check("counts per day", days[28].count === 2 && days[26].count === 0);
  check("streak days highlighted: today back to the first gap", eq(days.slice(-5).map((d) => d.streak), [false, false, true, true, true]));
  const y = I.activityDays([day(1), day(2)], NOW, 30);
  check("nothing today yet: streak still counts from yesterday", y[29].streak === false && y[28].streak && y[27].streak && !y[26].streak);
  check("no activity: no streak days", I.activityDays([], NOW, 30).every((d) => !d.streak && d.count === 0));
}

console.log("\n== practice stats, areas and score series");
{
  const R = (kind, item_id, score, total, n = 0) => ({ kind, item_id, score, total, created_at: day(n) });
  const results = [R("practice-set", "docker-dca-practice", 3, 10, 1), R("practice-set", "docker-dca-practice", 3, 4, 2), R("practice-set", "typescript-practice", 9, 10, 3), R("daily", "data:2026-12-10", 4, 5, 4), R("emr", "case-01", 90, 100, 5), R("practice-set", "seo-practice", 0, 4, 6)];
  const s = I.practiceStats(results);
  check("answered = questions in question-count results only (EMR 0–100 scores excluded)", s.answered === 33 && s.correct === 19 && s.avgPct === 58, JSON.stringify(s));
  const areas = I.practiceAreas(results);
  check("areas need at least 5 answers (seo-practice with 4 is left out)", !areas.some((a) => a.key.includes("seo")));
  check("weakest first: docker 6/14 = 43%", areas[0].key === "practice-set:docker-dca-practice" && areas[0].avgPct === 43 && areas[0].answered === 14, JSON.stringify(areas[0]));
  check("Daily 5 grouped by track, linked to /daily", areas.some((a) => a.key === "daily:data" && a.href === "/daily" && a.title === "Daily 5 (Data)"), JSON.stringify(areas));
  const series = I.scoreSeries([R("practice-set", "cybersecurity-mock-exam", 45, 60, 1), R("practice-set", "typescript-practice", 9, 10, 3), R("daily", "data:x", 5, 5, 2), R("question-bank", "bchhc-paper-1", 30, 50, 9)]);
  check("score series: practice sets + question bank, oldest first, daily excluded", eq(series.map((p) => p.pct), [60, 90, 75]), JSON.stringify(series));
  check("pass mark only where one exists (career-track mock 70%)", eq(series.map((p) => p.passPct), [null, null, 70]));
  check("score series keeps the newest `max`", I.scoreSeries(Array.from({ length: 30 }, (_, i) => R("practice-set", "typescript-practice", i % 10, 10, 30 - i)), 20).length === 20);
}

console.log("\n== next best step (rule order)");
{
  const base = { recent: [], completedKeys: new Set(), results: [], trackSlugs: [], prep: [] };
  const lesson = (key, href = `/academies/${key.split("|").join("/")}`) => ({ href, label: key, activityType: "lesson_viewed", key });
  const weakResults = [{ kind: "practice-set", item_id: "docker-dca-practice", score: 6, total: 12 }, { kind: "practice-set", item_id: "typescript-practice", score: 18, total: 20 }];
  const prep = [{ slug: "mis", done: 3, sections: [{ slug: "sql-tasks", title: "SQL tasks", done: 3, total: 14 }, { slug: "power-query", title: "Power Query", done: 0, total: 5 }, { slug: "start", title: "Start", done: 2, total: 2 }] }];

  const r1 = I.nextBestStep({ ...base, recent: [lesson("data|excel|fundamentals"), lesson("data|power-bi|intermediate")], completedKeys: new Set(["data|excel|fundamentals"]), results: weakResults });
  check("1. resume: newest NOT completed lesson, before the weakest area", r1.rule === "resume" && r1.href === "/academies/data/power-bi/intermediate", JSON.stringify(r1));
  const r1b = I.nextBestStep({ ...base, recent: [{ href: "/prep/mis/sql-tasks#s01", label: "x", activityType: "lesson_viewed", key: "prep|mis|s01" }, { href: "/practice/x", label: "y", activityType: "practice_completed", key: null }], results: weakResults });
  check("1. prep items and practice results are not 'lessons' to resume", r1b.rule === "weakest", JSON.stringify(r1b));
  check("2. weakest area with its reason line", r1b.title === "Practise again: Docker DCA Practice Questions" && r1b.href === "/practice/docker-dca-practice" && r1b.reason === "Your lowest score is Docker DCA Practice Questions, 50% over 12 answers.", JSON.stringify(r1b));
  const r2 = I.nextBestStep({ ...base, results: [{ kind: "practice-set", item_id: "docker-dca-practice", score: 2, total: 4 }], trackSlugs: ["cybersecurity-ethical-hacking"] });
  check("2. fewer than 5 answers is not 'weakest' → 3. track mock not yet taken", r2.rule === "mock" && r2.href === "/roadmaps/cybersecurity-ethical-hacking/mock-exam", JSON.stringify(r2));
  const r3 = I.nextBestStep({ ...base, trackSlugs: ["cybersecurity-ethical-hacking"], results: [{ kind: "practice-set", item_id: "cybersecurity-mock-exam", score: 1, total: 2 }], prep });
  check("3. track mock already taken → the started prep workbook's mock", r3.rule === "mock" && r3.href === "/practice/prep-mis-mock", JSON.stringify(r3));
  const r4 = I.nextBestStep({ ...base, prep, results: [{ kind: "practice-set", item_id: "prep-mis-mock", score: 3, total: 4 }] });
  check("4. mock taken → the section with the fewest ticks (by share, unfinished only)", r4.rule === "prep" && r4.href === "/prep/mis/power-query" && r4.reason.includes("0 of 5"), JSON.stringify(r4));
  const r5 = I.nextBestStep({ ...base, prep: [{ slug: "mis", done: 0, sections: prep[0].sections.map((s) => ({ ...s, done: 0 })) }] });
  check("5. nothing started → a first step, not a prep section", r5.rule === "start" && r5.href === "/academies", JSON.stringify(r5));

  // Phase 8: a learning path the learner follows across two kinds of step.
  const onPath = new Set(["data|mis-overview|overview", "data|excel|fundamentals", "prep|mis|s01"]);
  const misMock = [{ kind: "practice-set", item_id: "prep-mis-mock", score: 3, total: 4 }];
  const rp = I.nextBestStep({ ...base, completedKeys: onPath, prep, results: misMock });
  check("4. path: lessons + workbook started → next unfinished path step, before the prep section", rp.rule === "path" && rp.href === "/academies/data/excel/intermediate" && rp.title === "Next on your MIS Executive path: Excel for MIS" && /^You are \d+% through the MIS Executive learning path \(2 of 14 steps fully done\)\.$/.test(rp.reason), JSON.stringify(rp));
  const rpOne = I.nextBestStep({ ...base, completedKeys: new Set(["prep|mis|s01"]), prep, results: misMock });
  check("4. path: workbook ticks + its mock (no lessons) are not 'following the path' → prep rule as before", rpOne.rule === "prep", JSON.stringify(rpOne));
  const rpLess = I.nextBestStep({ ...base, completedKeys: new Set(["data|excel|fundamentals", "data|sql|fundamentals"]) });
  check("4. path: lessons alone are not 'following the path' either → start", rpLess.rule === "start", JSON.stringify(rpLess));
  const rpCap = I.nextBestStep({ ...base, completedKeys: onPath, prep, results: misMock, resultsCap: 100 });
  check("4. path: capped results read is said in the reason", rpCap.rule === "path" && rpCap.reason.endsWith("Mock tests are checked in your last 100 results."), JSON.stringify(rpCap));
  const rpMock = I.nextBestStep({ ...base, completedKeys: onPath, prep });
  check("4. path: the started workbook's untaken mock (rule 3) still comes first", rpMock.rule === "mock" && rpMock.href === "/practice/prep-mis-mock", JSON.stringify(rpMock));
}

console.log("\n== Ask AI prompt is privacy-safe");
{
  const v = buildDashboardView({ ...F.fixtureActive, nowIso: F.FIXTURE_NOW, sectionTotals: { data: 120, databases: 80, devops: 200 } });
  const p = v.aiPrompt;
  check("prompt has counts and topic names", /completed 17 lessons/.test(p) && /Data Analytics|Data/.test(p) && /practice questions/.test(p), p);
  check("no name, email, user id or date in the prompt", !/Test|Learner|example\.com|user_fixture|@|2026-/.test(p), p);
  check("prompt fits the AI Assistant prefill (≤ 1500 chars)", p.length <= 1500);
}

console.log("\n== dashboard view on fixtures");
{
  const v = buildDashboardView({ ...F.fixtureActive, nowIso: F.FIXTURE_NOW, sectionTotals: { data: 120, databases: 80, devops: 200 } });
  check("lessons completed = real academies only (prep/roadmaps excluded)", v.lessonsCompleted === 17, String(v.lessonsCompleted));
  check("streak = 5 (today back to 4 days ago)", v.streak === 5, String(v.streak));
  check("practice: 234 answered, 163 correct (70%), EMR excluded", v.practice.answered === 234 && v.practice.avgPct === 70, JSON.stringify(v.practice));
  check("prep items ticked = 8", v.prepTicked === 8);
  check("next step = resume the open Power BI lesson", v.nextStep.rule === "resume" && v.nextStep.href === "/academies/data/power-bi/intermediate", JSON.stringify(v.nextStep));
  check("score chart has the 70% pass mark for the track mock", v.scores.some((s) => s.passPct === 70));
  check("practice list still shows the newest 5", v.latestResults.length === 5 && v.latestResults[0].id === "p1");
  check("every card's data is present (domains, prep, tracks, continue)", v.domains.length === 3 && prepWorkbooks.length >= 4 && eq(v.prepList.map((w) => w.slug).sort(), prepWorkbooks.map((w) => w.slug).sort()) && v.tracks.length === 1 && v.continueList.length === 3, JSON.stringify({ domains: v.domains.length, prep: v.prepList.map((w) => w.slug), tracks: v.tracks.length, continue: v.continueList.length }));
  const n = buildDashboardView({ ...F.fixtureNew, nowIso: F.FIXTURE_NOW, sectionTotals: {} });
  check("new learner: friendly empty state, start step, zero stats", n.isNew && n.nextStep.rule === "start" && n.lessonsCompleted === 0 && n.streak === 0 && n.scores.length === 0 && n.prepList.every((w) => w.done === 0));
}

console.log("\n== capped reads are labelled (DASH2 review)");
{
  const L = loadModule(join(ROOT, "lib/progress/readLimits.ts"));
  const base = { ...F.fixtureActive, nowIso: F.FIXTURE_NOW, sectionTotals: { data: 120, databases: 80, devops: 200 } };
  const results = (n) => Array.from({ length: n }, (_, i) => ({ ...F.fixtureActive.practiceResults[i % F.fixtureActive.practiceResults.length], id: `r${i}`, created_at: day(i % 60) }));
  check("limits are 100 practice results and 1,000 activity rows", L.PRACTICE_RESULTS_LIMIT === 100 && L.ACTIVITY_LOG_LIMIT === 1000);
  check("capLabel wording", I.capLabel(100) === "(last 100)" && I.capLabel(1000, "activities") === "(last 1,000 activities)" && I.capLabel(100, "results") === "(last 100 results)");

  const at100 = buildDashboardView({ ...base, practiceResults: results(100) });
  const at99 = buildDashboardView({ ...base, practiceResults: results(99) });
  check("100 practice results (= the read limit) → practice capped, labelled (last 100)", at100.caps.practice && at100.capText.practice === "(last 100)");
  check("99 practice results → not capped", !at99.caps.practice);
  check("the fixture (10 results) is not capped", !buildDashboardView(base).caps.practice);
  check("AI prompt says the practice figure covers the last 100 results", /in my last 100 results/.test(at100.aiPrompt) && !/in my last/.test(at99.aiPrompt), at100.aiPrompt);
  const nsBase = { recent: [], completedKeys: new Set(), trackSlugs: [], prep: [], results: [{ kind: "practice-set", item_id: "docker-dca-practice", score: 6, total: 12 }] };
  const weak = I.nextBestStep({ ...nsBase, resultsCap: 100 });
  check("weakest-area reason says (last 100 results) when capped", weak.rule === "weakest" && /\(last 100 results\)\.$/.test(weak.reason), JSON.stringify(weak));
  const weakUncapped = I.nextBestStep(nsBase);
  check("…and not when uncapped", !/last 100/.test(weakUncapped.reason), weakUncapped.reason);

  // 1,000 activity rows all inside the last 10 days: the read hit its limit and
  // older rows are missing, so the 30-day chart and the 7-vs-7 trends are capped.
  const dense = Array.from({ length: 1000 }, (_, i) => day(i % 10));
  const capped = buildDashboardView({ ...base, activityTimes: dense, activityLog: dense.map((t) => ({ created_at: t, activity_type: "lesson_completed", academy_slug: "data" })) });
  check("1,000 activity rows within 10 days → chart and active-days trend capped, (last 1,000 activities)", capped.caps.chart && capped.caps.activeDays && capped.capText.activity === "(last 1,000 activities)", JSON.stringify(capped.caps));
  check("…and a 10-day streak that reaches the oldest row read is capped", capped.streak === 10 && capped.caps.streak, `${capped.streak} ${JSON.stringify(capped.caps)}`);
  // 1,000 rows reaching back 40 days: every window the dashboard shows is complete.
  const spread = Array.from({ length: 1000 }, (_, i) => day(i % 41));
  const full = buildDashboardView({ ...base, activityTimes: spread, activityLog: spread.map((t) => ({ created_at: t, activity_type: "lesson_completed", academy_slug: "data" })) });
  check("1,000 rows with the oldest 40 days ago → chart and active-days trend not capped", !full.caps.chart && !full.caps.activeDays, JSON.stringify(full.caps));
  check("…but a 41-day streak back to the oldest row is still capped", full.streak === 41 && full.caps.streak, `${full.streak} ${JSON.stringify(full.caps)}`);
  const f = buildDashboardView(base);
  check("the fixture (under 1,000 rows) is not capped anywhere", !f.caps.chart && !f.caps.activeDays && !f.caps.streak && !f.caps.practice, JSON.stringify(f.caps));
  // 999 rows: under the limit, so nothing is missing however dense.
  const d999 = dense.slice(0, 999);
  check("999 rows within 10 days → not capped", !buildDashboardView({ ...base, activityTimes: d999, activityLog: [] }).caps.chart);
}

console.log("\n== lessons and prep 7-day trends come from lesson_progress.completed_at (DASH2 fix 3)");
{
  const base = { ...F.fixtureActive, nowIso: F.FIXTURE_NOW, sectionTotals: { data: 120, databases: 80, devops: 200 } };
  const v = buildDashboardView(base);
  check("fixture: lessons 4 this week vs 2 last (roadmaps and prep excluded)", eq(v.trends.lessons, { last7: 4, prev7: 2, delta: 2 }), JSON.stringify(v.trends.lessons));
  check("fixture: prep 5 this week vs 2 last", eq(v.trends.prep, { last7: 5, prev7: 2, delta: 3 }), JSON.stringify(v.trends.prep));
  // Synced ticks: completions with no lesson_completed activity row at all.
  const synced = buildDashboardView({ ...base, activityLog: [], activityTimes: [] });
  check("synced ticks count: same lessons/prep trends with an empty activity log", eq(synced.trends.lessons, v.trends.lessons) && eq(synced.trends.prep, v.trends.prep));
  // Activity rows with no matching completion (e.g. a re-tick) no longer move the trend.
  const extra = Array.from({ length: 6 }, (_, i) => ({ created_at: day(i), activity_type: "lesson_completed", academy_slug: i % 2 ? "data" : "prep" }));
  const noisy = buildDashboardView({ ...base, activityLog: [...F.fixtureActive.activityLog, ...extra], activityTimes: [...F.fixtureActive.activityTimes, ...extra.map((r) => r.created_at)] });
  check("lesson_completed activity rows do not change the lessons/prep trends", eq(noisy.trends.lessons, v.trends.lessons) && eq(noisy.trends.prep, v.trends.prep));
  check("…while the 30-day activity chart still counts them", noisy.activity.reduce((n, x) => n + x.count, 0) === v.activity.reduce((n, x) => n + x.count, 0) + 6);
  const none = buildDashboardView({ ...base, completionTimes: [] });
  check("no completions → 'none this week' for lessons and prep", none.trends.lessons.last7 === 0 && none.trends.prep.last7 === 0 && I.trendText(none.trends.lessons) === "none this week");
  check("a capped activity log does not touch lessons/prep trends", eq(buildDashboardView({ ...base, activityTimes: Array.from({ length: 1000 }, (_, i) => day(i % 10)), activityLog: [] }).trends.lessons, v.trends.lessons));
}

console.log("\n== the tiles show the cap label (rendered HTML)");
{
  // Render the real DashboardScreen to HTML: react, react-dom and next stay
  // external (loaded from node_modules), everything else is bundled.
  // Written inside node_modules/.cache so the externals resolve from the repo.
  mkdirSync(join(ROOT, "node_modules/.cache"), { recursive: true });
  const dir = mkdtempSync(join(ROOT, "node_modules/.cache/synfracore-test-insights-"));
  const out = join(dir, "render.cjs");
  let render;
  try {
    const r = buildSync({
      stdin: { contents: 'export { renderToStaticMarkup } from "react-dom/server"; export { createElement } from "react"; export { default as DashboardScreen } from "@/components/dashboard/DashboardScreen";', resolveDir: ROOT, loader: "ts" },
      bundle: true, platform: "node", format: "cjs", write: false, jsx: "automatic", alias: { "@": ROOT },
      external: ["react", "react-dom", "react/*", "react-dom/*", "next", "next/*"], logLevel: "silent",
    });
    writeFileSync(out, r.outputFiles[0].contents);
    render = require(out);
  } finally { rmSync(dir, { recursive: true, force: true }); }
  global.__renderDashboard = (data) => render.renderToStaticMarkup(render.createElement(render.DashboardScreen, { clerkUser: F.fixtureClerkUser, profile: F.fixtureProfile, syncError: false, data, nowIso: F.FIXTURE_NOW, sectionTotals: { data: 120, databases: 80, devops: 200 } }));
  const html = (data) => render.renderToStaticMarkup(render.createElement(render.DashboardScreen, { clerkUser: F.fixtureClerkUser, profile: F.fixtureProfile, syncError: false, data, nowIso: F.FIXTURE_NOW, sectionTotals: { data: 120, databases: 80, devops: 200 } }));
  const results = (n) => Array.from({ length: n }, (_, i) => ({ ...F.fixtureActive.practiceResults[i % F.fixtureActive.practiceResults.length], id: `r${i}`, created_at: day(i % 60) }));
  const tile = (h, id) => (h.match(new RegExp(`data-testid="${id}"[\\s\\S]*?</div></div>`)) ?? [""])[0];
  const h100 = html({ ...F.fixtureActive, practiceResults: results(100) });
  const h99 = html({ ...F.fixtureActive, practiceResults: results(99) });
  check("practice tile reads 'Practice questions (last 100)' at 100 results", /Practice questions \(last 100\)/.test(tile(h100, "stat-practice")), tile(h100, "stat-practice").slice(0, 300));
  check("…and plain 'Practice questions' at 99", /Practice questions/.test(tile(h99, "stat-practice")) && !/last 100/.test(h99));
  const dense = Array.from({ length: 1000 }, (_, i) => day(i % 10));
  const hAct = html({ ...F.fixtureActive, activityTimes: dense, activityLog: dense.map((t) => ({ created_at: t, activity_type: "lesson_completed", academy_slug: "data" })) });
  check("capped activity: streak label, active-days note and chart caption say (last 1,000 activities) — 3 places", (hAct.match(/\(last 1,000 activities\)/g) ?? []).length === 3 && /Current streak \(last 1,000 activities\)/.test(hAct) && /last 30 days, UTC \(last 1,000 activities\)/.test(hAct), String((hAct.match(/\(last 1,000 activities\)/g) ?? []).length));
  check("…but not the lessons or prep tiles (their trends come from lesson_progress)", !/last 1,000/.test(tile(hAct, "stat-lessons")) && !/last 1,000/.test(tile(hAct, "stat-prep")));
  const hFix = html(F.fixtureActive);
  check("the uncapped fixture shows no cap label anywhere", !/\(last 1,000|\(last 100/.test(hFix));
}

console.log("\n== real titles, not slug-cased text (DASH2 fix 4)");
{
  const T = loadModule(join(ROOT, "lib/progress/titles.ts"));
  const P = loadModule(join(ROOT, "lib/progress/present.ts"));
  const { pathToFileURL } = await import("node:url");
  const G = await import(pathToFileURL(join(ROOT, "scripts/generate-dashboard-titles.mjs")).href);
  const { readFileSync } = await import("node:fs");
  check("lib/data/titles.generated.ts is up to date (else: npm run generate:dashboard-titles)", readFileSync(join(ROOT, "lib/data/titles.generated.ts"), "utf8").replace(/\r\n/g, "\n") === G.render(G.loadTitles()));

  // Registry titles.
  check("technology titles from the registry", T.technologyTitle("data", "power-bi") === "Power BI" && T.technologyTitle("databases", "postgresql") === "PostgreSQL" && T.technologyTitle("databases", "sql") === "SQL Mastery");
  check("prep workbook, career track and module titles", T.technologyTitle("prep", "mis") === "MIS Interview Prep: SQL, Power Query, Power BI and Python" && T.technologyTitle("roadmaps", "cybersecurity-ethical-hacking") === "Cybersecurity & Ethical Hacking" && T.sectionTitle("roadmaps", "cybersecurity-ethical-hacking", "networks-for-security") === "How Computers and Networks Work, for Security", T.technologyTitle("prep", "mis"));
  check("a known slug under the wrong academy still gets its title", T.technologyTitle("old-academy", "power-bi") === "Power BI");
  check("section labels from navigation", T.sectionTitle("data", "power-bi", "interview") === "Interview Q&A" && T.sectionTitle("data", "power-bi", "intermediate") === "Intermediate");
  check("Continue / resume label: 'Power BI — Intermediate'", P.activityTarget({ activity_type: "lesson_viewed", academy_slug: "data", technology_slug: "power-bi", section_slug: "intermediate" }).label === "Power BI — Intermediate");
  check("…'PostgreSQL — Advanced', 'SQL Mastery — Overview'", P.activityTarget({ activity_type: "lesson_viewed", academy_slug: "databases", technology_slug: "postgresql", section_slug: "advanced" }).label === "PostgreSQL — Advanced" && P.activityTarget({ activity_type: "lesson_viewed", academy_slug: "databases", technology_slug: "sql", section_slug: null }).label === "SQL Mastery — Overview");

  // Practice sets and interview roles: their own titles.
  check("practice set: its own title", P.resultTitle("practice-set", "docker-dca-practice") === "Docker DCA Practice Questions" && P.resultTitle("practice-set", "prep-mis-mock") === "MIS Interview Mock Test (Prep Workbook)");
  check("interview role: its own title", P.resultTitle("interview", "data-analyst:beginner") === "Interview practice: Data Analyst (beginner)");

  // Fallback only when no title exists.
  check("fallback: acronym map", T.slugTitle("power-bi") === "Power BI" && T.slugTitle("mis") === "MIS" && T.slugTitle("sql") === "SQL" && T.slugTitle("postgresql") === "PostgreSQL" && T.slugTitle("aws-ai-vba-oasis-dca") === "AWS AI VBA OASIS DCA");
  check("fallback: unknown practice set and question-bank paper", P.resultTitle("practice-set", "new-sql-drill") === "Practice set: New SQL Drill" && P.resultTitle("question-bank", "jee-main-2024-paper-1") === "Question bank: JEE Main 2024 Paper 1");
  check("fallback: unknown technology", T.technologyTitle("data", "looker-bi") === "Looker BI");
  check("saved topic: registry title over a slug-cased stored title", T.bookmarkTitle({ academy_slug: "data", technology_slug: "power-bi", section_slug: "intermediate", title: "Power bi — intermediate" }) === "Power BI — Intermediate");
  check("saved topic: stored title kept when the registry has none", T.bookmarkTitle({ academy_slug: "x", technology_slug: "unknown-thing", section_slug: "overview", title: "My Saved Note" }) === "My Saved Note");

  // The whole rendered dashboard, fed slug-only data in every card.
  const base = { ...F.fixtureActive };
  const data = {
    ...base,
    recentActivity: [
      { id: "s1", activity_type: "lesson_viewed", academy_slug: "data", technology_slug: "power-bi", section_slug: "intermediate", metadata: null, created_at: day(0) },
      { id: "s2", activity_type: "lesson_completed", academy_slug: "databases", technology_slug: "postgresql", section_slug: "advanced", metadata: null, created_at: day(0, 8) },
      { id: "s3", activity_type: "lesson_viewed", academy_slug: "databases", technology_slug: "sql", section_slug: "overview", metadata: null, created_at: day(0, 7) },
      { id: "s4", activity_type: "practice_completed", academy_slug: null, technology_slug: null, section_slug: null, metadata: { kind: "practice-set", itemId: "prep-mis-mock" }, created_at: day(1) },
      { id: "s5", activity_type: "lesson_completed", academy_slug: "prep", technology_slug: "mis", section_slug: "s01", metadata: null, created_at: day(1, 8) },
      ...base.recentActivity,
    ],
    practiceResults: [
      { id: "x1", kind: "practice-set", item_id: "prep-mis-mock", score: 3, total: 10, detail: null, created_at: day(0) },
      { id: "x2", kind: "practice-set", item_id: "docker-dca-practice", score: 2, total: 10, detail: null, created_at: day(1) },
      ...base.practiceResults,
    ],
    quizSummary: { totalAttempts: 3, averageScorePct: 40, weakTopics: [{ academySlug: "data", technologySlug: "power-bi", scorePct: 30 }, { academySlug: "databases", technologySlug: "postgresql", scorePct: 45 }] },
    bookmarks: [{ id: "b9", academy_slug: "databases", technology_slug: "sql", section_slug: "fundamentals", title: "Sql — fundamentals", created_at: day(2) }],
  };
  const view = buildDashboardView({ ...data, nowIso: F.FIXTURE_NOW, sectionTotals: { data: 120, databases: 80, devops: 200 } });
  check("Ask-AI prompt uses the weakest set's real title", /Docker DCA Practice Questions/.test(view.aiPrompt) && !/docker dca practice/.test(view.aiPrompt), view.aiPrompt);
  check("Continue list uses real titles", view.continueList.some((c) => c.label === "Power BI — Intermediate"), JSON.stringify(view.continueList.map((c) => c.label)));

  const html = global.__renderDashboard(data);
  const text = html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
  const BAD = ["Power bi", "Power Bi", "Mis ", " Mis", "Sql", "Postgresql", "prep mis mock", "docker dca practice", "power bi", "postgresql"];
  const found = BAD.filter((b) => text.includes(b));
  check("rendered dashboard: none of the slug-cased strings anywhere", found.length === 0, `found: ${found.join(" | ")}`);
  check("rendered dashboard: real titles in recent activity, quiz, saved topics and results", ["Power BI", "PostgreSQL", "SQL Mastery — Fundamentals", "MIS Interview Mock Test (Prep Workbook)", "Docker DCA Practice Questions"].every((t) => text.includes(t)), ["Power BI", "PostgreSQL", "SQL Mastery — Fundamentals", "MIS Interview Mock Test (Prep Workbook)", "Docker DCA Practice Questions"].filter((t) => !text.includes(t)).join(" | "));
}

if (failures) { console.error(`\ntest:dashboard-insights — ${failures} check(s) failed.`); process.exit(1); }
console.log("\ntest:dashboard-insights — all checks passed.");
