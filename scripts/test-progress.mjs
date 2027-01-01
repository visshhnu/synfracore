// G0 — learner progress that follows the user. Every number the feature
// relies on is proven here by a fixture: the sync merge (union only, no
// deletes, duplicates ignored, the 2,000-row cap), the API body validation
// (bad slug -> 400, score > total -> 400, oversize -> 413), the dashboard
// % complete and the UTC streak (month end, year end, leap day, gap day),
// and that every REAL item id in the repo passes the id rules.
// Run with: npm run test:progress

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-test-progress-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({
      entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false,
      alias: { "@": ROOT }, logLevel: "silent",
    });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { validateProgressBody, validateSyncBody } = loadModule(join(ROOT, "lib/progress/validate.ts"));
const { planSectionSync, dedupeResults } = loadModule(join(ROOT, "lib/progress/merge.ts"));
const { percentComplete, streakDays } = loadModule(join(ROOT, "lib/progress/stats.ts"));
const { isValidItemId, DAILY_TRACKS, INTERVIEW_LEVELS } = loadModule(join(ROOT, "lib/progress/itemIds.ts"));
const { resultScoreText, resultTitle, resultHref, sectionHref, continueItems } = loadModule(join(ROOT, "lib/progress/present.ts"));
const { parseSectionKey, sectionStorageKey } = loadModule(join(ROOT, "lib/progress/local.ts"));
const { SYNC_ROW_CAP, MAX_BODY_BYTES } = loadModule(join(ROOT, "lib/progress/types.ts"));
const { hasContent, getSectionTotalsByAcademy, getRegisteredContentCount } = loadModule(join(ROOT, "lib/content/index.ts"));
const { isTrackModuleSection, withTrackModules, trackProgress, trackProgressFromRows, trackProgressLabel, TRACK_ACADEMY } = loadModule(join(ROOT, "lib/progress/trackProgress.ts"));
const { tracks } = loadModule(join(ROOT, "lib/data/tracks/cybersecurity.ts"));
const { isPrepItemSection, withPrepItems, prepProgress, prepItemHref, PREP_ACADEMY, prepProgressFromRows } = loadModule(join(ROOT, "lib/progress/prepProgress.ts"));
const { prepWorkbooks } = loadModule(join(ROOT, "lib/data/prep/index.ts"));
const { activityTarget } = loadModule(join(ROOT, "lib/progress/present.ts"));
const { emrCases } = loadModule(join(ROOT, "lib/data/emr/index.ts"));
const { getAllPracticeSlugs } = loadModule(join(ROOT, "lib/data/practice/index.ts"));
const { interviewRoles } = loadModule(join(ROOT, "lib/data/interview-bank/index.ts"));
const { TRACKS } = loadModule(join(ROOT, "lib/daily/tracks.ts"));

let failures = 0;
function check(name, condition, detail) {
  if (condition) console.log(`  ok - ${name}`);
  else { failures++; console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`); }
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Fixture registry for validation tests (the real one is tested separately).
const FIXTURE_SECTIONS = new Set(["devops/docker/overview", "devops/docker/fundamentals", "education/cbse10/maths/real-numbers"]);
const hasFixture = (a, t, s) => FIXTURE_SECTIONS.has(`${a}/${t}/${s}`);
const S = (academy, technology, section) => ({ academy, technology, section });

console.log("\n== merge: union only");
{
  const local = [S("devops", "docker", "overview"), S("devops", "docker", "fundamentals"), S("devops", "docker", "overview"), S("cloud", "aws", "overview")];
  const existing = [
    { ...S("devops", "docker", "overview"), status: "completed" },      // already done
    { ...S("cloud", "aws", "overview"), status: "in_progress" },          // un-ticked elsewhere
    { ...S("devops", "k8s", "overview"), status: "completed" },           // only in DB
  ];
  const plan = planSectionSync(local, existing, 2000);
  check("a section missing from the DB is inserted", eq(plan.insert, [S("devops", "docker", "fundamentals")]), JSON.stringify(plan.insert));
  check("an in_progress DB row ticked locally is upgraded to completed", eq(plan.upgrade, [S("cloud", "aws", "overview")]), JSON.stringify(plan.upgrade));
  check("already-completed and repeated payload rows are unchanged (2)", plan.unchanged === 2, String(plan.unchanged));
  check("a plan never contains a delete", !("delete" in plan) && !("remove" in plan));
  check("a DB-only completion is left alone (not in insert/upgrade)", ![...plan.insert, ...plan.upgrade].some((s) => s.technology === "k8s"));
  const none = planSectionSync([], existing, 2000);
  check("an empty browser changes nothing in the DB", none.insert.length === 0 && none.upgrade.length === 0);
}
{
  const many = Array.from({ length: 2500 }, (_, i) => S("devops", `tech-${i}`, "overview"));
  const plan = planSectionSync(many, [], 2000);
  check("the cap is respected: 2,500 new rows -> 2,000 planned", plan.insert.length === 2000 && plan.overCap === 500, `${plan.insert.length} / over ${plan.overCap}`);
  const dupes = Array.from({ length: 3000 }, () => S("devops", "docker", "overview"));
  const d = planSectionSync(dupes, [], 2000);
  check("3,000 copies of one row are one insert, not a cap hit", d.insert.length === 1 && d.overCap === 0 && d.unchanged === 2999);
}
{
  const r = (ref, score = 1) => ({ kind: "daily", itemId: "all:2026-12-01", score, total: 5, clientRef: ref });
  const out = dedupeResults([r("a"), r("b"), r("a", 5), r("c")], 2);
  check("results: a repeated clientRef is ignored (first one kept)", out.duplicates === 1 && out.keep[0].score === 1);
  check("results: the cap is respected", out.keep.length === 2 && out.overCap === 1, JSON.stringify(out));
}

console.log("\n== body validation");
{
  const v = (o) => validateProgressBody(JSON.stringify(o), hasFixture);
  const ok = v({ type: "section", academy: "devops", technology: "docker", section: "overview", completed: true });
  check("an EMR v3 review result (8 detail keys) passes", v({ type: "result", kind: "emr", itemId: "case-01", score: 78, total: 100, detail: { coding: 100, medCorrect: 4, medTotal: 5, oasis: 75, poc: 67, sdoh: 0, overall: 78, locked: true } }).ok === true);
  check("a valid section tick passes", ok.ok === true);
  check("a /learn section (technology with one '/') passes", v({ type: "section", academy: "education", technology: "cbse10/maths", section: "real-numbers", completed: true }).ok === true);
  const badSlug = v({ type: "section", academy: "DevOps!", technology: "docker", section: "overview", completed: true });
  check("bad slug -> 400", badSlug.ok === false && badSlug.status === 400, JSON.stringify(badSlug));
  const unknown = v({ type: "section", academy: "devops", technology: "docker", section: "nope", completed: true });
  check("a slug that is not in the registry -> 400", unknown.ok === false && unknown.status === 400 && unknown.error === "unknown section");
  const trav = v({ type: "section", academy: "devops", technology: "../etc", section: "overview", completed: true });
  check("path tricks in a slug -> 400", trav.ok === false && trav.status === 400);
  const over = v({ type: "result", kind: "emr", itemId: "case-03", score: 101, total: 100 });
  check("score > total -> 400", over.ok === false && over.status === 400 && /greater than total/.test(over.error), JSON.stringify(over));
  check("negative score -> 400", v({ type: "result", kind: "emr", itemId: "case-03", score: -1, total: 100 }).status === 400);
  check("fractional score -> 400", v({ type: "result", kind: "emr", itemId: "case-03", score: 1.5, total: 100 }).status === 400);
  check("total 0 -> 400", v({ type: "result", kind: "daily", itemId: "all:2026-12-01", score: 0, total: 0 }).status === 400);
  check("total over 1000 -> 400", v({ type: "result", kind: "practice-set", itemId: "x", score: 1, total: 1001 }).status === 400);
  check("a valid EMR result with sub-scores passes", v({ type: "result", kind: "emr", itemId: "case-03", score: 80, total: 100, detail: { coding: 80, medCorrect: 4, medTotal: 4, locked: false } }).ok === true);
  check("free text in detail -> 400", v({ type: "result", kind: "emr", itemId: "case-03", score: 80, total: 100, detail: { note: "my typed note" } }).status === 400);
  check("too many detail keys -> 400", v({ type: "result", kind: "emr", itemId: "case-03", score: 80, total: 100, detail: Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`k${i}`, 1])) }).status === 400);
  check("a userId in the body is refused (unexpected field) -> 400", v({ type: "section", academy: "devops", technology: "docker", section: "overview", completed: true, userId: "user_evil" }).status === 400);
  check("unknown kind -> 400", v({ type: "result", kind: "xp", itemId: "x", score: 1, total: 1 }).status === 400);
  check("wrong itemId for kind -> 400", v({ type: "result", kind: "emr", itemId: "../case-03", score: 1, total: 100 }).status === 400);
  check("unknown type -> 400", v({ type: "delete" }).status === 400);
  check("client-sent server-only activity type -> 400", v({ type: "activity", activityType: "lesson_completed", academy: "devops", technology: "docker", section: "overview" }).status === 400);
  check("a lesson_viewed activity passes", v({ type: "activity", activityType: "lesson_viewed", academy: "devops", technology: "docker", section: "overview" }).ok === true);
  check("not JSON -> 400", validateProgressBody("{oops", hasFixture).status === 400);
  const big = JSON.stringify({ type: "result", kind: "emr", itemId: "case-03", score: 1, total: 100, pad: "x".repeat(MAX_BODY_BYTES) });
  const r413 = validateProgressBody(big, hasFixture);
  check(`oversize (> ${MAX_BODY_BYTES} bytes) -> 413`, r413.ok === false && r413.status === 413, JSON.stringify(r413).slice(0, 120));
  const multibyte = JSON.stringify({ type: "section", academy: "devops", technology: "docker", section: "overview", completed: true, x: "€".repeat(1400) });
  check("the size limit counts bytes, not characters (1,400 x '€' = 4,200+ bytes) -> 413", validateProgressBody(multibyte, hasFixture).status === 413);
}
{
  const sec = { academy: "devops", technology: "docker", section: "overview" };
  const res = { kind: "daily", itemId: "all:2026-12-01", score: 3, total: 5, clientRef: "daily:all:2026-12-01" };
  const ok = validateSyncBody(JSON.stringify({ sections: [sec, { ...sec, section: "gone" }], results: [res, { ...res, score: 9 }] }), hasFixture);
  check("sync: bad rows are skipped, good rows kept", ok.ok && ok.value.sections.length === 1 && ok.value.results.length === 1 && ok.value.skipped === 2, JSON.stringify(ok));
  const noRef = validateSyncBody(JSON.stringify({ sections: [], results: [{ ...res, clientRef: undefined }] }), hasFixture);
  check("sync: a result without clientRef is skipped (needed for no-duplicate merges)", noRef.ok && noRef.value.results.length === 0 && noRef.value.skipped === 1);
  const many = validateSyncBody(JSON.stringify({ sections: Array.from({ length: 2500 }, () => sec), results: [] }), hasFixture);
  check(`sync: 2,500 rows -> only ${SYNC_ROW_CAP} read, truncated flag set`, many.ok && many.value.sections.length === SYNC_ROW_CAP && many.value.truncated === true);
  const huge = validateSyncBody(JSON.stringify({ sections: [], results: [], pad: "x".repeat(600 * 1024) }), hasFixture);
  check("sync: oversize (> 512 KB) -> 413", huge.ok === false && huge.status === 413);
  check("sync: extra top-level field -> 400", validateSyncBody(JSON.stringify({ sections: [], results: [], userId: "x" }), hasFixture).status === 400);
}

console.log("\n== % complete");
check("3 of 12 = 25%", percentComplete(3, 12) === 25);
check("1 of 3 = 33% (rounded down, never overstated)", percentComplete(1, 3) === 33);
check("2 of 3 = 66%", percentComplete(2, 3) === 66);
check("12 of 12 = 100%", percentComplete(12, 12) === 100);
check("more completed than registered (a section was removed) is capped at 100%", percentComplete(13, 12) === 100);
check("unknown total -> 0%", percentComplete(5, 0) === 0);
check("0 of 120 = 0%", percentComplete(0, 120) === 0);

console.log("\n== streak (UTC days)");
check("crossing a month end: 29 Nov, 30 Nov, 1 Dec -> 3", streakDays(["2026-11-29T08:00:00Z", "2026-11-30T23:59:00Z", "2026-12-01T00:01:00Z"], "2026-12-01T10:00:00Z") === 3);
check("gap day: 28 Nov, (none 29), 30 Nov, 1 Dec -> 2", streakDays(["2026-11-28T10:00:00Z", "2026-11-30T10:00:00Z", "2026-12-01T10:00:00Z"], "2026-12-01T12:00:00Z") === 2);
check("nothing yet today, yesterday active -> streak still stands", streakDays(["2026-11-30T10:00:00Z", "2026-12-01T10:00:00Z"], "2026-12-02T05:00:00Z") === 2);
check("a whole day with nothing -> 0", streakDays(["2026-11-30T10:00:00Z"], "2026-12-02T05:00:00Z") === 0);
check("crossing a year end: 31 Dec, 1 Jan -> 2", streakDays(["2026-12-31T20:00:00Z", "2027-01-01T01:00:00Z"], "2027-01-01T09:00:00Z") === 2);
check("leap day: 28 Feb, 29 Feb, 1 Mar 2028 -> 3", streakDays(["2028-02-28T12:00:00Z", "2028-02-29T12:00:00Z", "2028-03-01T12:00:00Z"], "2028-03-01T13:00:00Z") === 3);
check("many activities on one day count once", streakDays(["2026-12-01T01:00:00Z", "2026-12-01T02:00:00Z", "2026-12-01T03:00:00Z"], "2026-12-01T04:00:00Z") === 1);
check("UTC, not local time: 23:30 IST on 1 Dec is 18:00Z on 1 Dec", streakDays(["2026-12-01T23:30:00+05:30"], "2026-12-01T19:00:00Z") === 1);
check("UTC, not local time: 03:00 IST on 2 Dec is 21:30Z on 1 Dec", streakDays(["2026-12-02T03:00:00+05:30"], "2026-12-02T01:00:00Z") === 1);
check("no activity at all -> 0", streakDays([], "2026-12-01T00:00:00Z") === 0);

console.log("\n== item ids: every real id passes, junk fails");
{
  const caseIds = emrCases.map((c) => c.id);
  check(`all ${caseIds.length} EMR case ids pass`, caseIds.length > 0 && caseIds.every((id) => isValidItemId("emr", id)), caseIds.filter((id) => !isValidItemId("emr", id)).join(", "));
  const slugs = getAllPracticeSlugs();
  check(`all ${slugs.length} practice-set slugs pass`, slugs.length > 0 && slugs.every((s) => isValidItemId("practice-set", s)), slugs.filter((s) => !isValidItemId("practice-set", s)).join(", "));
  const roles = Object.keys(interviewRoles);
  const ids = roles.flatMap((r) => INTERVIEW_LEVELS.map((l) => `${r}:${l}`));
  check(`all ${roles.length} interview roles x ${INTERVIEW_LEVELS.length} levels pass`, ids.every((id) => isValidItemId("interview", id)), ids.filter((id) => !isValidItemId("interview", id)).join(", "));
  const realTracks = TRACKS.map((t) => t.id);
  check("the daily track list matches lib/daily/tracks.ts", eq([...realTracks].sort(), [...DAILY_TRACKS].sort()), `${realTracks} vs ${DAILY_TRACKS}`);
  check("every daily track + date passes", realTracks.every((t) => isValidItemId("daily", `${t}:2026-12-12`)));
  for (const [kind, id] of [["emr", "case-3"], ["emr", "case-03; drop"], ["daily", "all:12-12-2026"], ["daily", "nope:2026-12-12"], ["interview", "devops-engineer:expert"], ["practice-set", "Bad Slug"], ["question-bank", "x".repeat(101)]]) {
    check(`junk ${kind} id "${id.slice(0, 24)}" fails`, !isValidItemId(kind, id));
  }
}

console.log("\n== real content registry");
{
  const totals = getSectionTotalsByAcademy();
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  check("section totals cover every registry key (sum >= unique files)", sum >= getRegisteredContentCount() && sum > 0, `${sum} vs ${getRegisteredContentCount()}`);
  check("devops has sections registered", (totals.devops ?? 0) > 0, String(totals.devops));
  check("hasContent accepts a real devops section", hasContent("devops", "docker", "overview"));
  check("hasContent refuses a made-up section", !hasContent("devops", "docker", "no-such-section"));
}

console.log("\n== dashboard wording, links and localStorage keys");
check("EMR v3 review line lists every sub-score", resultScoreText({ kind: "emr", item_id: "case-01", score: 78, total: 100, detail: { coding: 100, medCorrect: 4, medTotal: 5, oasis: 75, poc: 67, sdoh: 0, overall: 78, locked: true } }) === "overall 78% — coding 100%, medications 80%, OASIS 75%, POC 67%, SDOH 0%");
check("EMR line reads 'coding 80%, medications 100%'", resultScoreText({ kind: "emr", item_id: "case-03", score: 80, total: 100, detail: { medCorrect: 4, medTotal: 4 } }) === "coding 80%, medications 100%");
check("EMR title is 'EMR case 3'", resultTitle("emr", "case-03") === "EMR case 3");
check("daily line reads '4/5 (80%)'", resultScoreText({ kind: "daily", item_id: "all:2026-12-01", score: 4, total: 5 }) === "4/5 (80%)");
check("interview links to its practice page", resultHref("interview", "devops-engineer:mid") === "/interview/devops-engineer/practice");
check("/learn content links to /learn, not /academies", sectionHref("education", "cbse10/maths", "real-numbers") === "/learn/cbse10/maths/real-numbers");
check("academy content links to /academies", sectionHref("devops", "docker", "overview") === "/academies/devops/docker/overview");
{
  const rows = [
    { activity_type: "lesson_completed", academy_slug: "devops", technology_slug: "docker", section_slug: "overview" },
    { activity_type: "quiz_attempted", academy_slug: "devops", technology_slug: "docker", section_slug: "overview" },
    { activity_type: "onboarding_completed", academy_slug: null, technology_slug: null, section_slug: null },
    { activity_type: "practice_completed", academy_slug: null, technology_slug: null, section_slug: null, metadata: { kind: "emr", itemId: "case-03" } },
    { activity_type: "lesson_completed", academy_slug: "cloud", technology_slug: "aws", section_slug: "fundamentals" },
    { activity_type: "lesson_completed", academy_slug: "ai", technology_slug: "ml", section_slug: "overview" },
  ];
  const items = continueItems(rows, 3);
  check("Continue = last 3 DISTINCT places, skipping rows with no link", eq(items.map((i) => i.href), ["/academies/devops/docker/overview", "/emr-practice/case-03", "/academies/cloud/aws/fundamentals"]), JSON.stringify(items.map((i) => i.href)));
}
{
  const s = S("devops", "docker", "overview");
  check("a ProgressTracker key round-trips", eq(parseSectionKey(sectionStorageKey(s)), s));
  check("the real ProgressTracker key format is parsed", eq(parseSectionKey("synfra_progress_devops_docker_overview"), s));
  check("the sync flag key is not read as a section", parseSectionKey("synfra_progress_synced_user_123") === null);
  check("the retry-queue key is not read as a section", parseSectionKey("synfra_progress_pending") === null);
}

// ── Career-track module ticks (SEC1, 2026-12-14) ─────────────────────
{
  const track = tracks[0];
  const n = track.modules.length;
  const first = track.modules[0].slug, second = track.modules[1].slug;
  check("track modules are stored under the pseudo-academy \"roadmaps\"", TRACK_ACADEMY === "roadmaps");
  check("a real track module is a valid section", isTrackModuleSection("roadmaps", track.slug, first));
  check("an unknown module is not", !isTrackModuleSection("roadmaps", track.slug, "no-such-module"));
  check("an unknown track is not", !isTrackModuleSection("roadmaps", "no-such-track", first));
  check("a module slug under a real academy is not a track module", !isTrackModuleSection("security", track.slug, first));
  const gate = withTrackModules(() => false);
  const tick = (section, academy = "roadmaps") => validateProgressBody(JSON.stringify({ type: "section", academy, technology: track.slug, section, completed: true }), gate);
  check("POST body: a module tick passes validation", tick(first).ok === true);
  check("POST body: an unknown module tick is rejected (400)", tick("no-such-module").ok === false && tick("no-such-module").status === 400);
  check("withTrackModules still accepts ordinary content sections", withTrackModules((a, t, s) => a === "devops" && t === "docker" && s === "overview")("devops", "docker", "overview"));
  const sync = validateSyncBody(JSON.stringify({ sections: [{ academy: "roadmaps", technology: track.slug, section: first }, { academy: "roadmaps", technology: track.slug, section: "gone" }], results: [] }), gate);
  check("sync: module ticks are kept, a stale module is skipped", sync.ok && sync.value.sections.length === 1 && sync.value.skipped === 1, JSON.stringify(sync));

  check("progress maths: none done = 0%", eq(trackProgress(track, []), { done: 0, total: n, pct: 0, doneSlugs: [] }));
  const two = trackProgress(track, [second, first, first, "stale-slug"]);
  check("progress maths: duplicates and unknown slugs are ignored; order follows the track", two.done === 2 && eq(two.doneSlugs, [first, second]), JSON.stringify(two));
  check("progress maths: floor, never rounds up to look finished", trackProgress({ modules: Array.from({ length: 3 }, (_, i) => ({ slug: "m" + i })) }, ["m0", "m1"]).pct === 66);
  check("progress maths: all done = 100%", trackProgress(track, track.modules.map((m) => m.slug)).pct === 100);
  check("progress maths: works for any module count (13 and 17)", trackProgress({ modules: Array.from({ length: 13 }, (_, i) => ({ slug: "m" + i })) }, ["m0"]).pct === 7 && trackProgress({ modules: Array.from({ length: 17 }, (_, i) => ({ slug: "m" + i })) }, ["m0"]).pct === 5);
  check("progress maths: an empty track is 0%, not NaN", trackProgress({ modules: [] }, ["x"]).pct === 0);
  check("label: \"x of N modules complete\"", trackProgressLabel({ done: 3, total: n }) === `3 of ${n} modules complete`);
  const rows = [
    { academy_slug: "roadmaps", technology_slug: track.slug, section_slug: first },
    { academy_slug: "roadmaps", technology_slug: "other-track", section_slug: first },
    { academy_slug: "security", technology_slug: track.slug, section_slug: second },
  ];
  const list = trackProgressFromRows(rows);
  check("dashboard: only this track's \"roadmaps\" rows count", list.length === 1 && list[0].slug === track.slug && list[0].done === 1 && list[0].total === n, JSON.stringify(list));
  check("dashboard: no rows = no track card", trackProgressFromRows([]).length === 0);
  check("module tick key round-trips through the G0 sync parser", eq(parseSectionKey(sectionStorageKey(S("roadmaps", track.slug, first))), S("roadmaps", track.slug, first)));
  check("module link goes to the module page", sectionHref("roadmaps", track.slug, first) === `/roadmaps/${track.slug}/${first}`);
  check("module practice result title names the module", resultTitle("practice-set", "cybersecurity-level-2", { module: 10 }) === "Cybersecurity Level 2 Practice Questions — module 10");
  check("practice result title without a module is the set's own title", resultTitle("practice-set", "cybersecurity-level-2") === "Cybersecurity Level 2 Practice Questions");
  check("every track practice set id passes the practice-set id rule", Object.values(track.practiceSetByLevel).every((id) => isValidItemId("practice-set", id)));
}

// ── Prep workbook item ticks (Phase 1, 2026-12-18) ───────────────────
{
  const wb = prepWorkbooks[0];
  // A section with several items, by slug (Phase 2 put a 1-item section first).
  const sec = wb.sections.find((x) => x.slug === "doubts"), item = sec.items[0].id;
  const glossaryItem = wb.sections.find((x) => x.slug === "glossary").items[0].id;
  check("prep items are stored under the pseudo-academy \"prep\"", PREP_ACADEMY === "prep");
  check("a real prep item is a valid section", isPrepItemSection("prep", wb.slug, item) && isPrepItemSection("prep", wb.slug, glossaryItem));
  check("an unknown prep item / workbook is not", !isPrepItemSection("prep", wb.slug, "zz99") && !isPrepItemSection("prep", "no-such-workbook", item));
  check("a prep item id under a real academy is not a prep item", !isPrepItemSection("healthcare", wb.slug, item));
  const gate = withPrepItems(withTrackModules(() => false));
  const tick = (section, academy = "prep") => validateProgressBody(JSON.stringify({ type: "section", academy, technology: wb.slug, section, completed: true }), gate);
  check("POST body: a prep item tick passes validation", tick(item).ok === true);
  check("POST body: an unknown prep item tick is rejected (400)", tick("zz99").ok === false && tick("zz99").status === 400);
  check("withPrepItems keeps track modules and content sections", gate("roadmaps", tracks[0].slug, tracks[0].modules[0].slug) && withPrepItems((a) => a === "devops")("devops", "docker", "overview"));
  const sync = validateSyncBody(JSON.stringify({ sections: [S("prep", wb.slug, item), S("prep", wb.slug, "gone")], results: [] }), gate);
  check("sync: prep ticks are kept, a stale item is skipped", sync.ok && sync.value.sections.length === 1 && sync.value.skipped === 1, JSON.stringify(sync));
  check("prep tick key round-trips through the G0 sync parser (ids have no \"_\")", prepWorkbooks.every((w) => w.sections.every((x) => x.items.every((i) => eq(parseSectionKey(sectionStorageKey(S("prep", w.slug, i.id))), S("prep", w.slug, i.id))))));
  check("prep link goes to the section page, opened at the item", sectionHref("prep", wb.slug, item) === `/prep/${wb.slug}/${sec.slug}#${item}`);
  check("an unknown prep item links to the workbook, unknown workbook to /prep", prepItemHref(wb.slug, "zz99") === `/prep/${wb.slug}` && prepItemHref("nope", "x") === "/prep");
  const t = activityTarget({ activity_type: "lesson_completed", academy_slug: "prep", technology_slug: wb.slug, section_slug: item });
  check("Continue list names the prep item", t && t.label === `${sec.title}: ${sec.items[0].title}` && t.href.endsWith(`#${item}`), JSON.stringify(t));
  const ids = sec.items.map((i) => i.id);
  check("prep maths: duplicates and unknown ids ignored, floor %", eq(prepProgress(ids.slice(0, 3), [ids[0], ids[0], "zz99"]), { done: 1, total: 3, pct: 33 }));
  check("prep maths: empty = 0%, not NaN", prepProgress([], ["x"]).pct === 0);
  const totalItems = prepWorkbooks.reduce((n, w) => n + w.sections.reduce((m, x) => m + x.items.length, 0), 0);
  // PREP17 launch (2027-01-01): 2,125 listed prep items passed one call's
  // SYNC_ROW_CAP (2,000). ProgressSync.tsx already sends SYNC_ROW_CAP-row
  // chunks (lesson ticks and results share them), each call counting
  // against the 20/hour sync limit, so the real property is a small number
  // of calls. Kept tight: a third call means revisit the cap (server-side
  // change, owner decision) rather than growing silently.
  const syncCalls = Math.ceil(totalItems / SYNC_ROW_CAP);
  check(`every prep item syncs in at most 2 chunked calls (${totalItems} items, SYNC_ROW_CAP ${SYNC_ROW_CAP})`, syncCalls <= 2);
  // Phase 5 dashboard card: ticked/total for every workbook.
  const row = (academy, technology, section) => ({ academy_slug: academy, technology_slug: technology, section_slug: section });
  const cards = prepProgressFromRows([row("prep", wb.slug, ids[0]), row("prep", wb.slug, ids[0]), row("prep", wb.slug, "zz99"), row("healthcare", wb.slug, ids[1]), row("prep", "no-such-workbook", ids[1])]);
  check("dashboard card: one row per workbook, in registry order", eq(cards.map((c) => c.slug), prepWorkbooks.map((w) => w.slug)));
  const mine = cards.find((c) => c.slug === wb.slug);
  const wbTotal = wb.sections.reduce((n, x) => n + x.items.length, 0);
  check("dashboard card: duplicate, unknown-id and other-academy rows ignored", mine.done === 1 && mine.total === wbTotal, JSON.stringify(mine));
  check("dashboard card: untouched workbooks show 0 of their total", cards.filter((c) => c.slug !== wb.slug).every((c) => c.done === 0 && c.total > 0));
}

// ---- Phase 7: /prep hub (estimates, buckets, this browser's ticks + last visit)
console.log("\n== /prep hub");
{
  const C = loadModule(join(ROOT, "lib/data/prep/catalog.ts"));
  const L = loadModule(join(ROOT, "components/prep/prepLocal.ts"));
  const { prepWorkbooks } = loadModule(join(ROOT, "lib/data/prep/index.ts"));
  const hh = prepWorkbooks.find((w) => w.slug === "home-health");
  // 47 notes × 6 + 62 Q&A × 4 + 6 glossary × 6 + 10 charts × 20 = 766 min, + 40 × 1.5 = 826 min → 13.8 h → 14
  check("hub: estimate = item minutes by type + mock questions, nearest half hour", C.estimateHours(hh, 40) === 14 && C.estimateHours(hh, 0) === 13);
  check("hub: time buckets (under 10 / 10–20 / over 20 hours)", C.timeBucket(9.5) === "under-10" && C.timeBucket(10) === "10-20" && C.timeBucket(19.5) === "10-20" && C.timeBucket(20) === "over-20");
  check("hub: every item type has a minutes estimate", ["qa", "glossary", "note", "chart", "task"].every((t) => C.MINUTES_PER_ITEM[t] > 0));
  check("hub: last updated falls back to the newest checked date", /^\d{4}-\d{2}-\d{2}$/.test(C.lastUpdated(hh) ?? ""));

  const store = new Map();
  const ls = { get length() { return store.size; }, key: (i) => [...store.keys()][i] ?? null, getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  globalThis.window = { localStorage: ls };
  ls.setItem("synfra_progress_prep_mis_s01", "1");
  ls.setItem("synfra_progress_prep_mis_s02", "1");
  ls.setItem("synfra_progress_prep_mis_s03", "0");
  ls.setItem("synfra_progress_prep_mis-advanced_x1", "1"); // a different slug, not "mis"
  ls.setItem("synfra_progress_prep_home-health_db01", "1");
  ls.setItem("synfra_progress_devops_docker_overview", "1"); // not prep
  ls.setItem("synfra_progress_pending", "[]");
  check("hub: tick counts per workbook from the G0 keys (only '1', exact slug)", eq(L.tickCounts(), { mis: 2, "mis-advanced": 1, "home-health": 1 }));
  check("hub: % capped at 100 and 0 for no items", L.pctOf(3, 4) === 75 && L.pctOf(9, 4) === 100 && L.pctOf(1, 0) === 0);
  check("hub: no last visit yet", L.readLastVisit() === null);
  L.writeLastVisit({ workbook: "mis", section: "sql-tasks", sectionTitle: "SQL tasks S01–S13" });
  const lv = L.readLastVisit();
  check("hub: last visit round-trips (workbook, section, title, time)", lv?.workbook === "mis" && lv.section === "sql-tasks" && lv.sectionTitle === "SQL tasks S01–S13" && !Number.isNaN(Date.parse(lv.at)));
  check("hub: last-visit key is outside the sync prefix (never uploaded)", !L.PREP_LAST_KEY.startsWith("synfra_progress_"));
  ls.setItem(L.PREP_LAST_KEY, JSON.stringify({ workbook: "../evil", section: "x" }));
  check("hub: a tampered last visit is ignored", L.readLastVisit() === null);
  ls.setItem(L.PREP_LAST_KEY, "{not json");
  check("hub: a corrupt last visit is ignored", L.readLastVisit() === null);
  globalThis.window = { get localStorage() { throw new Error("blocked"); } };
  check("hub: blocked storage → no ticks, no visit, no throw", eq(L.tickCounts(), {}) && L.readLastVisit() === null);
  delete globalThis.window;
}

// ---- Phase 8: learning paths (progress math, this browser's done-checks)
console.log("\n== learning paths");
{
  const P = loadModule(join(ROOT, "lib/paths/progress.ts"));
  const { resolvePath } = loadModule(join(ROOT, "lib/paths/resolve.ts"));
  const { learningPaths } = loadModule(join(ROOT, "lib/data/paths/index.ts"));
  const PL = loadModule(join(ROOT, "lib/progress/practiceLocal.ts"));
  const L = loadModule(join(ROOT, "components/paths/pathLocal.ts"));

  // A small fixture path: 2 lessons, 3 prep items over 2 pages, 1 case, 1 mock.
  const steps = [
    { title: "Lessons", kind: "lessons", base: "data|excel|", groups: [{ h: "/academies/data/excel/fundamentals", ids: ["fundamentals"] }, { h: "/academies/data/excel/intermediate", ids: ["intermediate"] }] },
    { title: "Workbook", kind: "prep", base: "prep|mis|", anchor: true, groups: [{ h: "/prep/mis/a", ids: ["a1", "a2"] }, { h: "/prep/mis/b", ids: ["b1"] }] },
    { title: "Case", kind: "emr", base: "emr:", groups: [{ h: "/emr-practice/case-01", ids: ["case-01"] }] },
    { title: "Mock", kind: "mock", base: "set:", groups: [{ h: "/practice/prep-mis-mock", ids: ["prep-mis-mock"] }] },
  ];
  const none = P.pathProgress(steps, () => false);
  check("paths: nothing done → 0%, not started, resume = the first unit", none.pct === 0 && !none.started && none.current === 0 && none.resumeHref === "/academies/data/excel/fundamentals", JSON.stringify(none));
  const done1 = new Set(["data|excel|fundamentals", "data|excel|intermediate", "prep|mis|a1"]);
  const p1 = P.pathProgress(steps, (k) => done1.has(k));
  // step fractions 1, 1/3, 0, 0 → 1.333/4 = 33%
  check("paths: % = mean of step fractions (every step weighs the same)", p1.pct === 33 && p1.stepsDone === 1, JSON.stringify(p1));
  check("paths: resume = first unfinished unit of the first unfinished step, with its #item", p1.current === 1 && p1.resumeHref === "/prep/mis/a#a2", JSON.stringify(p1));
  const part = P.pathProgress(steps, (k) => k === "prep|mis|a1" || k === "prep|mis|b1");
  // step fractions 0, 2/3, 0, 0 → 0.667/4 = 16%: partial credit, no step fully done
  check("paths: partial credit — part-done steps move the bar, 'steps done' counts only 100% steps", part.pct === 16 && part.stepsDone === 0 && part.steps[1].done === 2 && !part.steps[1].complete, JSON.stringify(part));
  check("paths: kinds started", [...P.kindsStarted(steps, p1)].sort().join() === "lessons,prep");
  const all = P.pathProgress(steps, () => true);
  check("paths: everything done → 100%, no resume", all.pct === 100 && all.current === null && all.resumeHref === null && all.stepsDone === 4);
  const isDone = P.serverIsDone(new Set(["data|excel|fundamentals", "prep|mis|b1"]), [{ kind: "emr", item_id: "case-01" }, { kind: "practice-set", item_id: "prep-mis-mock" }, { kind: "daily", item_id: "prep-mis-mock" }]);
  check("paths: server done-check reads lesson keys, EMR and practice-set results only", isDone("data|excel|fundamentals") && isDone("prep|mis|b1") && isDone("emr:case-01") && isDone("set:prep-mis-mock") && !isDone("emr:case-02") && !isDone("data|excel|intermediate"));
  const real = learningPaths.map((p) => resolvePath(p));
  check("paths: real paths resolve, every step has units", real.every((ss) => ss.length > 0 && ss.every((s) => P.unitKeys(s).length > 0)));
  const misOrder = learningPaths.find((p) => p.slug === "mis-executive").steps.filter((s) => s.kind !== "lessons").map((s) => s.workbook ?? s.set);
  check("paths: MIS path runs Excel & VBA (Beginner) before MIS, workbooks then mocks (owner order)", eq(misOrder, ["excel-vba", "excel-vba", "excel-vba", "excel-vba", "mis", "mis", "mis", "mis", "prep-excel-vba-mock", "prep-mis-mock"]), JSON.stringify(misOrder));
  check("paths: prep units are real item keys (prep|<wb>|<item>)", real[0].filter((s) => s.kind === "prep").every((s) => P.unitKeys(s).every((k) => /^prep\|(mis|excel-vba)\|[a-z0-9-]+$/.test(k))));

  const store = new Map();
  const ls = { get length() { return store.size; }, key: (i) => [...store.keys()][i] ?? null, getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  globalThis.window = { localStorage: ls };
  check("paths: practice best key is outside the sync prefix (never uploaded)", !PL.PRACTICE_BEST_PREFIX.startsWith("synfra_progress_"));
  PL.writePracticeBest("prep-mis-mock", 20, 40);
  PL.writePracticeBest("prep-mis-mock", 12, 40); // lower: kept 20
  check("paths: practice best keeps the higher score", eq(PL.readPracticeBest("prep-mis-mock"), { score: 20, total: 40 }));
  PL.writePracticeBest("../evil", 1, 2);
  PL.writePracticeBest("prep-mis-mock", 41, 40);
  check("paths: bad slug or score > total is not written", store.size === 1 && PL.readPracticeBest("prep-mis-mock").score === 20);
  ls.setItem("synfra_practice_best_x", "{bad");
  check("paths: a corrupt best is ignored", PL.readPracticeBest("x") === null);
  ls.setItem("synfra_progress_data_excel_fundamentals", "1");
  ls.setItem("synfra_progress_prep_mis_a1", "0");
  ls.setItem("synfracore-emr-practice:case-01", JSON.stringify({ status: "submitted", bestScore: 70, attempts: 1 }));
  ls.setItem("synfracore-emr-practice:case-02", JSON.stringify({ status: "in-progress", bestScore: 0, attempts: 0 }));
  check("paths: local done-check — lesson tick, '0' is not done, EMR needs an attempt, mock needs a finish",
    L.localIsDone("data|excel|fundamentals") && !L.localIsDone("prep|mis|a1") && L.localIsDone("emr:case-01") && !L.localIsDone("emr:case-02") && L.localIsDone("set:prep-mis-mock") && !L.localIsDone("set:prep-excel-vba-mock") && !L.localIsDone("bad-key"));
  globalThis.window = { get localStorage() { throw new Error("blocked"); } };
  check("paths: blocked storage → nothing done, no throw", !L.localIsDone("data|excel|fundamentals") && !L.localIsDone("set:prep-mis-mock"));
  PL.writePracticeBest("prep-mis-mock", 1, 2); // must not throw
  delete globalThis.window;
}

if (failures > 0) {
  console.error(`\ntest:progress — ${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\ntest:progress — all checks passed.");
