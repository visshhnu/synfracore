// Phase 8 (2026-12-20): learning paths (lib/data/paths) point at content that
// already exists, in the agreed order. Fails when a path:
//   1. has a bad or duplicate slug, no role/summary, a bad colour, or no steps;
//   2. names a roadmap that does not exist, or a certificate track without a
//      mock exam (a certificate is shown only where one exists);
//   3. has a lesson step whose section has no content in the registry;
//   4. has a prep step whose workbook or printParts part does not exist, or a
//      part with no items;
//   5. has an EMR step with an unknown case id;
//   6. has a mock step whose /practice set does not exist;
//   7. orders its steps out of lessons → prep → emr → mock;
//   8. repeats a unit (the same lesson, item, case or mock twice);
//   9. is not linked from its roadmap page (pathForRoadmap), or has a
//      roadmap that another path already uses.
// Run with: npm run check:paths     self-test: npm run check:paths -- --self-test
// The self-test mutates copies in memory only — nothing is written to disk.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-check-paths-"));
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

const { learningPaths, allLearningPaths } = loadModule(join(ROOT, "lib/data/paths/index.ts"));
// PREP17: a path in expert review (status "review") is not listed anywhere,
// so the rules above run on listed paths only; each review path's own steps
// are still checked, alone (the one-path-per-roadmap rule is unchanged and
// applies when it launches). test:prep-hcc-em checks it stays hidden.
const reviewPaths = allLearningPaths.filter((p) => p.status);
const { STEP_ORDER } = loadModule(join(ROOT, "lib/data/paths/types.ts"));
const { resolvePath } = loadModule(join(ROOT, "lib/paths/resolve.ts"));
const { unitKeys } = loadModule(join(ROOT, "lib/paths/progress.ts"));
const { hasContent } = loadModule(join(ROOT, "lib/content/index.ts"));
const { getWorkbook } = loadModule(join(ROOT, "lib/data/prep/index.ts"));
const { emrCases } = loadModule(join(ROOT, "lib/data/emr/index.ts"));
const { getPracticeSet } = loadModule(join(ROOT, "lib/data/practice/index.ts"));
const { roadmaps } = loadModule(join(ROOT, "lib/data/navigation.ts"));
const { getTrack } = loadModule(join(ROOT, "lib/data/tracks/cybersecurity.ts"));

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COLOR = /^#[0-9A-Fa-f]{6}$/;

const ctx = {
  hasContent,
  getWorkbook,
  emrIds: new Set(emrCases.map((c) => c.id)),
  hasSet: (slug) => !!getPracticeSet(slug),
  roadmapSlugs: new Set(roadmaps.map((r) => r.slug)),
  getTrack,
  resolvePath,
  unitKeys,
};

/** Returns a list of problems ("" = none). Pure: takes the paths and ctx. */
export function checkPaths(paths, c) {
  const problems = [];
  const bad = (p, msg) => problems.push(`${p?.slug ?? "?"}: ${msg}`);
  const seen = new Set();
  const roadmapsUsed = new Map();
  for (const p of paths) {
    // 1.
    if (!SLUG.test(p.slug ?? "")) bad(p, "slug must be lowercase kebab");
    if (seen.has(p.slug)) bad(p, "duplicate slug");
    seen.add(p.slug);
    if (!p.role?.trim() || !p.summary?.trim()) bad(p, "role and summary are required");
    if (!COLOR.test(p.color ?? "")) bad(p, "color must be #RRGGBB");
    if (!Array.isArray(p.steps) || p.steps.length === 0) { bad(p, "no steps"); continue; }
    // 2.
    if (!c.roadmapSlugs.has(p.roadmap)) bad(p, `roadmap "${p.roadmap}" does not exist`);
    if (roadmapsUsed.has(p.roadmap)) bad(p, `roadmap "${p.roadmap}" already used by ${roadmapsUsed.get(p.roadmap)}`);
    roadmapsUsed.set(p.roadmap, p.slug);
    if (p.certificateTrack !== undefined && !c.getTrack(p.certificateTrack)?.mockExam) bad(p, `certificate track "${p.certificateTrack}" has no mock exam/certificate`);
    // 3–6.
    let lastOrder = -1;
    for (const [i, s] of p.steps.entries()) {
      const at = `step ${i + 1} (${s.title ?? "untitled"})`;
      if (!s.title?.trim()) bad(p, `${at}: title is required`);
      const order = STEP_ORDER.indexOf(s.kind);
      if (order === -1) { bad(p, `${at}: unknown kind "${s.kind}"`); continue; }
      // 7.
      if (order < lastOrder) bad(p, `${at}: ${s.kind} after ${STEP_ORDER[lastOrder]} — order must be ${STEP_ORDER.join(" → ")}`);
      lastOrder = Math.max(lastOrder, order);
      if (s.kind === "lessons") {
        if (!s.sections?.length) bad(p, `${at}: no sections`);
        for (const sec of s.sections ?? []) if (!c.hasContent(s.academy, s.technology, sec)) bad(p, `${at}: no content for ${s.academy}/${s.technology}/${sec}`);
      } else if (s.kind === "prep") {
        const wb = c.getWorkbook(s.workbook);
        const part = wb?.printParts?.find((x) => x.slug === s.part);
        if (!wb) bad(p, `${at}: workbook "${s.workbook}" does not exist`);
        else if (!part) bad(p, `${at}: workbook "${s.workbook}" has no part "${s.part}"`);
        else {
          for (const sec of part.sections) if (!wb.sections.some((x) => x.slug === sec)) bad(p, `${at}: part "${s.part}" names a missing section "${sec}"`);
        }
      } else if (s.kind === "emr") {
        if (!s.cases?.length) bad(p, `${at}: no cases`);
        for (const id of s.cases ?? []) if (!c.emrIds.has(id)) bad(p, `${at}: unknown Practice EMR case "${id}"`);
      } else if (s.kind === "mock") {
        if (!c.hasSet(s.set)) bad(p, `${at}: practice set "${s.set}" does not exist`);
      }
    }
    // 8. (and a step that resolves to nothing)
    try {
      const steps = c.resolvePath(p);
      const units = new Set();
      for (const [i, s] of steps.entries()) {
        const keys = c.unitKeys(s);
        if (keys.length === 0) bad(p, `step ${i + 1} (${s.title}): resolves to no units`);
        for (const k of keys) {
          if (units.has(k)) bad(p, `step ${i + 1} (${s.title}): unit "${k}" is already in an earlier step`);
          units.add(k);
        }
      }
    } catch (e) {
      bad(p, `does not resolve: ${e.message}`);
    }
  }
  return problems;
}

/** 9: each path's roadmap links back to it (the roadmap page renders
 * <PathCallout path={pathForRoadmap(slug)} />). */
function checkRoadmapLinks(paths, pathForRoadmap) {
  return paths.filter((p) => pathForRoadmap(p.roadmap)?.slug !== p.slug).map((p) => `${p.slug}: roadmap "${p.roadmap}" does not link back (pathForRoadmap)`);
}

function selfTest() {
  let fail = 0;
  const clone = () => JSON.parse(JSON.stringify(learningPaths));
  const expect = (name, mutate, pattern) => {
    const paths = clone();
    mutate(paths);
    const got = checkPaths(paths, ctx);
    const ok = got.some((m) => pattern.test(m));
    if (!ok) { fail++; console.error(`  FAIL - ${name}\n         got: ${JSON.stringify(got)}`); }
    else console.log(`  ok - ${name}`);
  };
  const lessonStep = (paths) => paths[0].steps.find((s) => s.kind === "lessons");
  expect("bad slug", (p) => { p[0].slug = "MIS Exec"; }, /lowercase kebab/);
  expect("duplicate slug", (p) => { p[1].slug = p[0].slug; }, /duplicate slug/);
  expect("missing roadmap", (p) => { p[0].roadmap = "no-such-roadmap"; }, /does not exist/);
  expect("roadmap used twice", (p) => { p[1].roadmap = p[0].roadmap; }, /already used/);
  expect("certificate without a mock exam", (p) => { p[0].certificateTrack = "no-such-track"; }, /no mock exam/);
  expect("lesson section with no content", (p) => { lessonStep(p).sections.push("no-such-section"); }, /no content for/);
  expect("unknown workbook part", (p) => { p[0].steps.find((s) => s.kind === "prep").part = "no-part"; }, /has no part/);
  expect("unknown EMR case", (p) => { p[1].steps.find((s) => s.kind === "emr").cases.push("case-99"); }, /unknown Practice EMR case/);
  expect("unknown mock set", (p) => { p[0].steps.find((s) => s.kind === "mock").set = "no-such-set"; }, /does not exist/);
  expect("out of order (mock before lessons)", (p) => { p[0].steps.unshift({ kind: "mock", title: "Early mock", set: "prep-mis-mock" }); }, /order must be/);
  expect("repeated unit", (p) => { p[0].steps.splice(1, 0, { ...lessonStep(p), title: "Again" }); }, /already in an earlier step/);
  expect("bad colour", (p) => { p[0].color = "blue"; }, /#RRGGBB/);
  const back = checkRoadmapLinks(clone().map((p, i) => (i === 0 ? { ...p, roadmap: "x" } : p)), (r) => learningPaths.find((p) => p.roadmap === r));
  if (back.length === 1) console.log("  ok - roadmap that does not link back");
  else { fail++; console.error(`  FAIL - roadmap that does not link back\n         got: ${JSON.stringify(back)}`); }
  console.log(fail ? `check:paths self-test — ${fail} failed` : "check:paths self-test — all checks passed.");
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) {
  selfTest();
} else {
  const { pathForRoadmap } = loadModule(join(ROOT, "lib/data/paths/index.ts"));
  const problems = [
    ...checkPaths(learningPaths, ctx), ...checkRoadmapLinks(learningPaths, pathForRoadmap),
    ...reviewPaths.flatMap((p) => checkPaths([p], ctx).map((m) => `(in review) ${m}`)),
  ];
  if (problems.length) {
    console.error(`check:paths — ${problems.length} problem(s):`);
    for (const m of problems) console.error(`  - ${m}`);
    process.exit(1);
  }
  const units = learningPaths.map((p) => `${p.slug} ${resolvePath(p).length} steps / ${resolvePath(p).reduce((n, s) => n + unitKeys(s).length, 0)} units`);
  console.log(`check:paths — ${learningPaths.length} paths OK (${units.join("; ")}); ${reviewPaths.length} in review, steps OK (${reviewPaths.map((p) => p.slug).join(", ") || "none"}).`);
}
