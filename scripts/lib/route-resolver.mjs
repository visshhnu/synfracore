// Shared route-resolution logic, extracted out of
// scripts/check-roadmap-links.mjs (Phase-D1 Part 1/4) so
// scripts/check-exam-dates.mjs (Phase-D3 Part 4) can check its own
// `links` entries against exactly the same set of real routes, instead of
// re-implementing (and risking drifting from) the same resolver twice.
//
// Branch-independent: reads only the current working tree passed in as
// `root` (no git ref).

import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

function loadModule(root, entryPoint) {
  const require = createRequire(import.meta.url);
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-route-resolver-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

/** Builds a `resolves(href)` function against the CURRENT working tree's
 * real data (roadmaps, practice sets, interview roles, academies, EMR
 * cases, education boards/subjects/chapters, plus a small static-page
 * allowlist) — exactly what check:roadmap-links checks `nextSteps` hrefs
 * against, now reusable by any other script with the same kind of href. */
export function createResolver(root) {
  const { educationBoards } = loadModule(root, join(root, "lib/data/education.ts"));
  const { allPracticeSets: practiceSets } = loadModule(root, join(root, "lib/data/practice/index.ts"));
  const { interviewRoles } = loadModule(root, join(root, "lib/data/interview-bank/index.ts"));
  const { academies } = loadModule(root, join(root, "lib/data/academies.ts"));
  const { roadmaps } = loadModule(root, join(root, "lib/data/navigation.ts"));
  const { emrCases } = loadModule(root, join(root, "lib/data/emr/index.ts"));
  const { tracks } = loadModule(root, join(root, "lib/data/tracks/cybersecurity.ts"));
  // Learning paths (/paths, /paths/<role>), Phase 8.
  // PREP17: pages in expert review build too, so they resolve (the review
  // guard, not the resolver, keeps listed pages from linking to them).
  const { allLearningPaths } = loadModule(root, join(root, "lib/data/paths/index.ts"));
  const learningPathUrls = new Set(["/paths", ...allLearningPaths.map((p) => `/paths/${p.slug}`)]);
  // Prep workbooks (/prep, /prep/<wb>, /prep/<wb>/<section>, /prep/<wb>/print).
  const { allPrepWorkbooks: prepWorkbooks } = loadModule(root, join(root, "lib/data/prep/index.ts"));
  // Phase 3: print parts (/prep/<wb>/print/<part>) too.
  const prepPaths = new Set(["/prep", ...prepWorkbooks.flatMap((w) => [
    `/prep/${w.slug}`, `/prep/${w.slug}/print`,
    ...(w.printParts ?? []).map((p) => `/prep/${w.slug}/print/${p.slug}`),
    ...w.sections.map((s) => `/prep/${w.slug}/${s.slug}`),
  ])]);

  const registrySrc = readFileSync(join(root, "lib/content/index.ts"), "utf8");
  const registryKeys = new Set([...registrySrc.matchAll(/\["([^"]+)","([^"]+)"\]/g)].map((m) => m[1]));

  const practiceSlugs = new Set(practiceSets.map((s) => s.slug));
  const interviewRoleSlugs = new Set(Object.keys(interviewRoles));
  const academySlugs = new Set(academies.map((a) => a.slug));
  const roadmapSlugs = new Set(roadmaps.map((r) => r.slug));
  const emrCaseIds = new Set(emrCases.map((c) => c.id));
  // SEC1 Stage 2: career-track module pages, /roadmaps/<track>/<module>
  // (app/roadmaps/[slug]/[module]/page.tsx). The module's lesson file must
  // exist too — the page fails the build without it.
  const trackModulePaths = new Set(
    tracks.flatMap((t) => t.modules.filter((mod) => existsSync(join(root, "public/content", `${mod.contentPath}.md`))).map((mod) => `/roadmaps/${t.slug}/${mod.slug}`))
  );

  // Static pages a link is allowed to point at directly.
  const STATIC_PAGES = new Set(["/resume-builder", "/roadmaps", "/practice", "/interview", "/emr-practice", "/daily"]);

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

  return function resolves(href) {
    if (STATIC_PAGES.has(href)) return true;

    if (trackModulePaths.has(href)) return true;
    if (prepPaths.has(href) || learningPathUrls.has(href)) return true;
    // Prep practice files: static files under public/downloads/ (Phase 3).
    if (href.startsWith("/downloads/") && !href.includes("..")) return existsSync(join(root, "public", ...decodeURIComponent(href).split("/")));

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
  };
}
