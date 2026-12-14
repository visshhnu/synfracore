// SEC1 Stage 3 — mock exam and completion certificate. Proves by fixture:
//   * the mock set's shape: 60 questions, every domain is a real module of
//     the track, every level and module is covered, none is in the
//     practiceSets index (no untimed /practice page, no Daily pool) and
//     none shares question text with the 170 module questions;
//   * scoring by level and by module, unanswered = wrong;
//   * the result body the page sends passes the real /api/progress
//     validator (kind practice-set, detail keys, clientRef);
//   * certificate rules: all modules AND best mock >= pass mark, at the
//     exact boundary, with stale module slugs ignored;
//   * the certificate ID: stable, per user and track, no user id inside,
//     matches its format; and the disclaimer wording;
//   * the dashboard links a mock result to the mock page, not /practice.
// Run with: npm run test:mock-cert

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-test-mock-"));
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

const M = loadModule(join(ROOT, "lib/tracks/mockExam.ts"));
const { tracks } = loadModule(join(ROOT, "lib/data/tracks/cybersecurity.ts"));
const { practiceSets, mockExamSets, getMockExamSet, getPracticeSet } = loadModule(join(ROOT, "lib/data/practice/index.ts"));
const { validateProgressBody } = loadModule(join(ROOT, "lib/progress/validate.ts"));
const { trackProgress } = loadModule(join(ROOT, "lib/progress/trackProgress.ts"));
const { resultHref, resultTitle } = loadModule(join(ROOT, "lib/progress/present.ts"));

let failures = 0;
function check(name, ok, detail = "") {
  if (ok) console.log(`  ✓ ${name}`);
  else {
    failures++;
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const track = tracks.find((t) => t.mockExam);
check("a track has a mock exam", Boolean(track));
const mock = getMockExamSet(track.mockExam.setSlug);
const modules = track.modules.map((m) => ({ num: m.num, title: m.title, level: m.level, practiceDomain: m.practiceDomain }));

console.log("Mock set");
check("60 questions", mock?.questions.length === 60, String(mock?.questions.length));
check("90 minutes, 70% pass mark", track.mockExam.minutes === 90 && track.mockExam.passPct === 70);
const domains = new Set(modules.map((m) => m.practiceDomain));
check("every question's domain is a module of the track", mock.questions.every((q) => domains.has(q.domain)), mock.questions.filter((q) => !domains.has(q.domain)).map((q) => q.id).join(", "));
check("all 17 modules covered", new Set(mock.questions.map((q) => q.domain)).size === track.modules.length);
check("not in the practiceSets index (no /practice page, no Daily pool)", !practiceSets.some((s) => s.slug === mock.slug) && !getPracticeSet(mock.slug));
check("listed in mockExamSets", mockExamSets.some((s) => s.slug === mock.slug));
const moduleSetQuestions = new Set(Object.values(track.practiceSetByLevel).flatMap((slug) => getPracticeSet(slug).questions.map((q) => q.question.trim().toLowerCase())));
check(`no question text reused from the ${moduleSetQuestions.size} module questions`, moduleSetQuestions.size === 170 && mock.questions.every((q) => !moduleSetQuestions.has(q.question.trim().toLowerCase())), String(moduleSetQuestions.size));
check("levels are mixed through the exam (first 17 = one per module)", new Set(mock.questions.slice(0, 17).map((q) => q.domain)).size === 17);
const ids = new Set(mock.questions.map((q) => q.id));
check("question ids unique", ids.size === mock.questions.length);

console.log("Scoring");
const allRight = Object.fromEntries(mock.questions.map((q) => [q.id, q.correct]));
const full = M.scoreMock(mock.questions, allRight, modules);
check("all correct = 60/60, 100%", full.score === 60 && full.total === 60 && full.pct === 100);
check("level totals add up to 60", full.byLevel[1].total + full.byLevel[2].total + full.byLevel[3].total === 60, JSON.stringify(full.byLevel));
check("level split is 15 / 32 / 13", full.byLevel[1].total === 15 && full.byLevel[2].total === 32 && full.byLevel[3].total === 13, JSON.stringify(full.byLevel));
check("17 topic rows in module order", full.byTopic.length === 17 && full.byTopic.every((t, i) => t.num === i + 1));
const none = M.scoreMock(mock.questions, {}, modules);
check("nothing answered = 0, unanswered counts as wrong", none.score === 0 && none.pct === 0 && none.total === 60);
const firstL1 = mock.questions.find((q) => modules.find((m) => m.practiceDomain === q.domain).level === 1);
const oneWrong = { ...allRight, [firstL1.id]: (firstL1.correct + 1) % 4 };
const s1 = M.scoreMock(mock.questions, oneWrong, modules);
check("one wrong Level 1 answer: 59/60, Level 1 14/15, others full", s1.score === 59 && s1.byLevel[1].score === 14 && s1.byLevel[2].score === 32 && s1.byLevel[3].score === 13);
check("42/60 rounds to 70%", M.pctOf(42, 60) === 70 && M.pctOf(41, 60) === 68);
check("clock format", M.formatClock(90 * 60_000) === "90:00" && M.formatClock(61_001) === "01:02" && M.formatClock(-5) === "00:00");

console.log("Saved result passes the real /api/progress validator");
const body = {
  type: "result", kind: "practice-set", itemId: mock.slug, score: s1.score, total: s1.total,
  detail: M.mockResultDetail(s1, 47.6), clientRef: `mock:${mock.slug}:1765700000000`,
};
const v = validateProgressBody(JSON.stringify(body), () => false);
check("mock result body accepted", v.ok === true, JSON.stringify(v));
check("detail is numbers only: level1/2/3 + minutes", JSON.stringify(body.detail) === JSON.stringify({ level1: 14, level2: 32, level3: 13, minutes: 48 }));

console.log("Certificate rules");
const all = track.modules.map((m) => m.slug);
const done17 = trackProgress(track, [...all, "old-renamed-module"]).done;
check("stale module slug ignored: 17 of 17", done17 === 17);
check("17 modules + 70% = eligible", M.certificateEligibility(17, 17, 70, 70).eligible === true);
check("17 modules + 69% = not eligible", M.certificateEligibility(17, 17, 69, 70).eligible === false);
check("16 modules + 100% = not eligible", M.certificateEligibility(16, 17, 100, 70).eligible === false);
check("17 modules + no mock = not eligible", M.certificateEligibility(17, 17, null, 70).eligible === false);
check("0 modules in a track never eligible", M.certificateEligibility(0, 0, 100, 70).eligible === false);
check("best score = highest attempt", M.bestPct([{ score: 30, total: 60 }, { score: 45, total: 60 }, { score: 40, total: 60 }]) === 75);
check("no attempts = null", M.bestPct([]) === null);

console.log("Certificate ID");
const uid = "user_2abcDEFghiJKLmnoPQRstuVWxyz";
const id1 = await M.certificateId(uid, track.slug, track.mockExam.certificateCode);
const id2 = await M.certificateId(uid, track.slug, track.mockExam.certificateCode);
const other = await M.certificateId("user_2zzzZZZzzzZZZzzzZZZzzzZZZzz", track.slug, track.mockExam.certificateCode);
check("matches the format", M.CERTIFICATE_ID_RE.test(id1), id1);
check("stable for one user and track", id1 === id2);
check("different for another user", id1 !== other);
check("contains no part of the user id", !id1.toLowerCase().includes(uid.slice(5, 11).toLowerCase()) && !id1.includes("user"));
check("disclaimer wording is exact", M.CERTIFICATE_DISCLAIMER === "SynfraCore course completion — not an industry certification");

console.log("Dashboard");
check("mock result links to the mock page", resultHref("practice-set", mock.slug) === `/roadmaps/${track.slug}/mock-exam`);
check("mock result title", resultTitle("practice-set", mock.slug) === `Mock exam: ${track.title}`);
check("ordinary practice set still links to /practice", resultHref("practice-set", "cybersecurity-level-1") === "/practice/cybersecurity-level-1");

if (failures > 0) {
  console.error(`\ntest:mock-cert — ${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\ntest:mock-cert — all checks passed.");
