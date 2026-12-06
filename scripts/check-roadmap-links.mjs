// Phase-D1 Part 1 (+ Part 4): guards that every href in every roadmap's
// `nextSteps` block (lib/data/roadmapDetails.ts) AND every card link on the
// /career hub (app/career/CareerPageClient.tsx) actually resolves to a real
// route — a registered /academies content key or academy hub, an existing
// /practice set slug, a real /interview role, a real /learn board/subject/
// chapter, a real /roadmaps/<slug>, or a known static page.
// Run with: npm run check:roadmap-links
//
// Branch-independent: reads only the current working tree (no reference to
// origin/main or any git ref), so it passes identically before and after
// any future merge.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-roadmap-links-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { roadmaps } = loadModule(join(ROOT, "lib/data/navigation.ts"));
const { roadmapDetails } = loadModule(join(ROOT, "lib/data/roadmapDetails.ts"));
const { educationBoards } = loadModule(join(ROOT, "lib/data/education.ts"));
const { practiceSets } = loadModule(join(ROOT, "lib/data/practice/index.ts"));
const { interviewRoles } = loadModule(join(ROOT, "lib/data/interview-bank/index.ts"));
const { academies } = loadModule(join(ROOT, "lib/data/academies.ts"));
const { emrCases } = loadModule(join(ROOT, "lib/data/emr/index.ts"));

const registrySrc = readFileSync(join(ROOT, "lib/content/index.ts"), "utf8");
const registryKeys = new Set([...registrySrc.matchAll(/\["([^"]+)","([^"]+)"\]/g)].map((m) => m[1]));

const practiceSlugs = new Set(practiceSets.map((s) => s.slug));
const interviewRoleSlugs = new Set(Object.keys(interviewRoles));
const academySlugs = new Set(academies.map((a) => a.slug));
const roadmapSlugs = new Set(roadmaps.map((r) => r.slug));
const emrCaseIds = new Set(emrCases.map((c) => c.id));

// Static pages a nextSteps href is allowed to point at directly.
const STATIC_PAGES = new Set(["/resume-builder", "/roadmaps", "/practice", "/interview", "/emr-practice"]);

function educationChapterExists(board, subject, chapter) {
  return registryKeys.has(`education/${board}/${subject}/${chapter}`);
}
function educationSubjectExists(board, subject) {
  const b = educationBoards.find((x) => x.slug === board);
  return !!b?.subjects.find((s) => s.slug === subject);
}
function educationBoardExists(board) {
  return educationBoards.some((b) => b.slug === board);
}

function resolves(href) {
  if (STATIC_PAGES.has(href)) return true;

  let m = href.match(/^\/roadmaps\/([a-z0-9-]+)$/);
  if (m) return roadmapSlugs.has(m[1]);

  m = href.match(/^\/practice\/([a-z0-9-]+)$/);
  if (m) return practiceSlugs.has(m[1]);

  m = href.match(/^\/emr-practice\/([a-z0-9-]+)$/);
  if (m) return emrCaseIds.has(m[1]);

  m = href.match(/^\/interview\/([a-z0-9-]+)$/);
  if (m) return interviewRoleSlugs.has(m[1]);

  m = href.match(/^\/academies\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
  if (m) return registryKeys.has(`${m[1]}/${m[2]}/${m[3]}`);

  m = href.match(/^\/academies\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
  if (m) return registryKeys.has(`${m[1]}/${m[2]}/overview`);

  m = href.match(/^\/academies\/([a-z0-9-]+)$/);
  if (m) return academySlugs.has(m[1]);

  m = href.match(/^\/learn\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
  if (m) return educationChapterExists(m[1], m[2], m[3]);

  m = href.match(/^\/learn\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
  if (m) return educationSubjectExists(m[1], m[2]);

  m = href.match(/^\/learn\/([a-z0-9-]+)$/);
  if (m) return educationBoardExists(m[1]);

  return false;
}

const failures = [];
let checked = 0;

for (const rm of roadmaps) {
  const detail = roadmapDetails[rm.slug];
  const ns = detail?.nextSteps;
  if (!ns) continue;

  const allLinks = [
    ...(ns.learn ?? []).map((l) => ({ kind: "learn", ...l })),
    ...(ns.practice ?? []).map((l) => ({ kind: "practice", ...l })),
    ...(ns.interview ? [{ kind: "interview", ...ns.interview }] : []),
    ...(ns.exams ?? []).map((l) => ({ kind: "exams", ...l })),
    ...(ns.labs ?? []).map((l) => ({ kind: "labs", ...l })),
  ];

  for (const link of allLinks) {
    checked++;
    if (!resolves(link.href)) {
      failures.push(`[${rm.slug}] nextSteps.${link.kind} "${link.label}" -> ${link.href} does not resolve to a real route.`);
    }
  }
}

const careerHubSrc = readFileSync(join(ROOT, "app/career/CareerPageClient.tsx"), "utf8");
const careerClusterMatches = [...careerHubSrc.matchAll(/roadmap:\s*"([^"]+)"[^}]*academy:\s*"([^"]+)"/g)];
let careerHubChecked = 0;
for (const [, roadmapHref, academyHref] of careerClusterMatches) {
  careerHubChecked += 2;
  if (!resolves(roadmapHref)) {
    failures.push(`[career hub] roadmap link -> ${roadmapHref} does not resolve to a real route.`);
  }
  if (!resolves(academyHref)) {
    failures.push(`[career hub] academy link -> ${academyHref} does not resolve to a real route.`);
  }
}

console.log(`check:roadmap-links — ${checked} nextSteps href(s) checked across ${roadmaps.length} roadmaps; ${careerHubChecked} career-hub card link(s) checked.`);

if (failures.length > 0) {
  console.error(`\ncheck:roadmap-links — FAIL: ${failures.length} issue(s):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log("check:roadmap-links — every nextSteps href resolves to a real route. Pass.");
