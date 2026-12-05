// Phase-A Part 1: guards against academy mis-grouping between the content
// *filesystem* layout (public/content/<folder>/<tech>/<section>.md) and the
// academy that actually serves each technology on the live site
// (lib/data/academies.ts -> lib/content/index.ts).
//
// Background: the PE-0 readability audit (reports/readability/readability.csv)
// derives "academy" from a content file's raw folder path and reported many
// non-security technologies (banking-exams, cpt, hcpcs, icd-10-cm,
// coding-guidelines, healthcare-admin, first-aid, gut-health, hygiene,
// cs-school, cn, dbms, dsa, gate-cse, gate-ece, ...) as living under the
// "security" academy. Root-caused (see docs/tasks or Phase-A report): these
// are DEAD files. public/content/security/<tech>/*.md physically exists for
// ~30 technologies that securityAcademy in academies.ts never declares as
// its own technologies — app/academies/[academy]/[technology]/[section]/
// page.tsx calls getTechnology(academy, tech) and redirects to /academies
// when it's not declared, so /academies/security/cn/... is NOT reachable.
// The real, live, reachable version of each of these technologies lives
// under its real academy's folder (e.g. public/content/education/cn/*.md)
// and is what lib/content/index.ts actually serves.
//
// lib/content/index.ts still carries stale "security/<tech>/<section>" ->
// "security/<tech>/<section>" entries pointing at those dead files, because
// scripts/generate-content-registry.mjs's Step 1 only drops an existing
// registry entry when its target FILE is missing -- these files still exist
// on disk, so the stale entries survive indefinitely. They are inert (never
// reachable, since academies.ts doesn't declare the technology under
// "security"), but they're real registry rows, and the backing files are
// real dead weight on disk.
//
// This script is the automated version of that diagnosis, so future content
// moves don't quietly reintroduce the same kind of drift elsewhere:
//
//   1. STALE REGISTRY ENTRY: a registry key "A/tech/section" whose value
//      resolves to a file physically under a DIFFERENT top folder "B", where
//      "B" is not an allow-listed alias root for academy "A" (ALIAS_ROOTS in
//      generate-content-registry.mjs — currently only devops/infrastructure).
//   2. ORPHAN CONTENT FOLDER: a public/content/<folder>/<tech> directory
//      where <tech> is not declared as a technology under academy <folder>
//      in lib/data/academies.ts, AND no registry entry's value points at
//      that folder either (i.e. truly dead, unreferenced from any angle).
//   3. DUPLICATE TECHNOLOGY SLUG: the same technology slug declared under
//      more than one academy in academies.ts — allowed only if listed in
//      SHARED_TECH_ALLOWLIST below (deliberately empty today: no current
//      technology slug is intentionally shared across two academies).
//
// Run with: node scripts/check-academy-mapping.mjs

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const CONTENT_DIR = join(ROOT, "public", "content");
const REGISTRY_PATH = join(ROOT, "lib/content/index.ts");

// Mirrors scripts/generate-content-registry.mjs's own alias-root concept —
// kept as a separate constant (not imported) since that script doesn't
// export it; if it's ever extended there, extend it here too.
const ALIAS_ROOTS = {
  devops: ["devops", "infrastructure"],
};

// Technology slugs legitimately declared under two different academies,
// each with its own distinct, self-contained content and URL (confirmed
// live during Phase-A Part 1 — these are NOT the same page reused twice,
// they're two different lessons that happen to share a slug):
//   - "cloud-security": /academies/cloud/cloud-security/* (cloud-focused)
//     vs. /academies/security/cloud-security/* (security-focused)
//   - "sql": /academies/data/sql/* (BI/analytics-focused)
//     vs. /academies/databases/sql/* (database-engineering-focused)
const SHARED_TECH_ALLOWLIST = new Set(["cloud-security", "sql"]);

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-academymap-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { getAllTechnologies } = loadModule(join(ROOT, "lib/data/academies.ts"));
const technologies = getAllTechnologies();
const { educationBoards } = loadModule(join(ROOT, "lib/data/education.ts"));
const { techSections, nonTechSections, nonTechAcademyIds } = loadModule(join(ROOT, "lib/data/navigation.ts"));

// lib/data/education.ts's board/subject/chapter triples, each mapped to the
// 4-segment registry key app/learn/[board]/[subject]/[chapter]/page.tsx
// actually looks up (hasContent("education", `${board}/${subject}`, chapter)).
// Distinct from academies.ts's OWN "education" academy (java, cpp,
// hr-interview, ...), which uses the normal 3-segment academy/tech/section
// shape — "education/" is genuinely ambiguous between the two systems.
const declaredEducationKeys = new Set(
  educationBoards.flatMap((b) =>
    b.subjects.flatMap((s) => s.chapters.map((c) => `education/${b.slug}/${s.slug}/${c.slug}`))
  )
);
// Board-level overview keys ("education/<board>/overview") — 3 segments,
// but "<board>" is an education.ts board slug, not one of academies.ts's
// own "education" academy technologies. Reachable via app/learn/[board]/
// page.tsx (CC-TASK-PHASE-C5-FIX Part 2), not the academies.ts route, so
// Check 1 must recognize this shape too instead of flagging it as stale.
const declaredEducationBoardOverviewKeys = new Set(educationBoards.map((b) => `education/${b.slug}/overview`));

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile() && entry.name.endsWith(".md")) out.push(full);
  }
  return out;
}

const allMdFiles = walk(CONTENT_DIR).map((f) => relative(CONTENT_DIR, f).replace(/\\/g, "/").replace(/\.md$/, ""));
const allMdFileSet = new Set(allMdFiles);

const registrySrc = readFileSync(REGISTRY_PATH, "utf8");
const registryEntries = [...registrySrc.matchAll(/\["([^"]+)","([^"]+)"\]/g)].map((m) => [m[1], m[2]]);

// value -> set of keys that point at it (a value can be served under more
// than one key, e.g. a deliberate alias)
const valueToKeys = new Map();
for (const [key, value] of registryEntries) {
  if (!valueToKeys.has(value)) valueToKeys.set(value, new Set());
  valueToKeys.get(value).add(key);
}

// ── Declared (academy, technology) pairs — the actual source of truth for
// what's reachable, since app/academies/[academy]/[technology]/[section]/
// page.tsx 404-redirects unless getTechnology(academy, tech) succeeds. ─────
const declaredPairs = new Set(technologies.map((t) => `${t.academy}/${t.slug}`));

// ── Check 1: unreachable (stale) registry entries — the key's own
// (academy, technology) pair isn't declared in academies.ts at all, so
// nothing can ever route to this key regardless of what alias root its
// value resolves through. This is the generalized form of the bug found in
// security/* (self-referencing dead entries) AND devops/cassandra-style
// entries (alias-root syntax looks legitimate, but "cassandra" was never
// actually declared as a devops technology — it moved to "databases" and
// the old devops-side registry row was left behind). ───────────────────────
const staleRegistryEntries = [];
for (const [key, value] of registryEntries) {
  const keySegments = key.split("/");
  const keyAcademy = keySegments[0];
  const keyTech = keySegments[1];
  const reachable = keyAcademy === "education" && keySegments.length === 4
    ? declaredEducationKeys.has(key)
    : keyAcademy === "education" && declaredEducationBoardOverviewKeys.has(key)
    ? true
    : declaredPairs.has(`${keyAcademy}/${keyTech}`);
  if (reachable) continue;
  const valueAcademy = value.split("/")[0];
  staleRegistryEntries.push({ key, value, keyAcademy, valueAcademy });
}
const staleKeySet = new Set(staleRegistryEntries.map((e) => e.key));
const reachableValues = new Set(
  registryEntries.filter(([k]) => !staleKeySet.has(k)).map(([, v]) => v)
);

// ── Check 2: orphan content folders — a public/content/<academy>/<tech>
// directory that no REACHABLE registry entry's value ever points into
// (directly, or via a deeper nested value for technologies that store
// multiple sub-files per section, e.g. education/gate-cse -> values under
// "education/gate/cse/..."). Declared-but-content-missing technologies
// don't show up here (this walks disk, not declarations) — that's a
// separate, pre-existing content-completeness concern, not this check's job.
const contentDirs = readdirSync(CONTENT_DIR, { withFileTypes: true }).filter((e) => e.isDirectory());
const orphanFolders = [];
for (const academyDir of contentDirs) {
  const academy = academyDir.name;
  const techDirPath = join(CONTENT_DIR, academy);
  let techDirs;
  try {
    techDirs = readdirSync(techDirPath, { withFileTypes: true }).filter((e) => e.isDirectory());
  } catch {
    continue;
  }
  for (const techDir of techDirs) {
    const tech = techDir.name;
    const pairKey = `${academy}/${tech}`;
    const alive = [...reachableValues].some((v) => v === pairKey || v.startsWith(`${pairKey}/`));
    if (alive) continue;
    orphanFolders.push({ academy, tech, declaredPairExists: declaredPairs.has(pairKey) });
  }
}

// ── Check 3: duplicate technology slug across academies ─────────────────────
const slugToAcademies = new Map();
for (const t of technologies) {
  if (!slugToAcademies.has(t.slug)) slugToAcademies.set(t.slug, new Set());
  slugToAcademies.get(t.slug).add(t.academy);
}
const duplicateSlugs = [...slugToAcademies.entries()]
  .filter(([slug, academySet]) => academySet.size > 1 && !SHARED_TECH_ALLOWLIST.has(slug))
  .map(([slug, academySet]) => ({ slug, academies: [...academySet] }));

// ── Check 4: live-route content regression guard ───────────────────────────
// A hard guard against repeating the exact class of bug this script was
// built to catch (see generate-content-registry.mjs's 2026-12-03 comment):
// a registry-generation change that silently empties content for routes
// that worked on origin/main. Checks ONLY routes whose (academy,
// technology[,section]) shape is declared identically in both origin/main
// and the current working tree (a route added/removed/renamed on purpose
// is not a regression and is intentionally excluded) — for each such route,
// did it have real content on origin/main that is now missing?
function tryLoadBaseline() {
  let worktreeDir;
  try {
    worktreeDir = mkdtempSync(join(tmpdir(), "synfracore-baseline-"));
    rmSync(worktreeDir, { recursive: true, force: true }); // worktree add needs a non-existent target dir
    execFileSync("git", ["worktree", "add", "--detach", worktreeDir, "origin/main"], { cwd: ROOT, stdio: "pipe" });
    const baseTechnologies = loadModule(join(worktreeDir, "lib/data/academies.ts")).getAllTechnologies();
    const baseEducationBoards = loadModule(join(worktreeDir, "lib/data/education.ts")).educationBoards;
    const baseRegistrySrc = readFileSync(join(worktreeDir, "lib/content/index.ts"), "utf8");
    const baseKeys = new Set([...baseRegistrySrc.matchAll(/\["([^"]+)","([^"]+)"\]/g)].map((m) => m[1]));
    return { baseTechnologies, baseEducationBoards, baseKeys, worktreeDir };
  } catch (err) {
    console.log(`── Check 4: live-route content regression guard ──`);
    console.log(`  SKIPPED — could not load the origin/main baseline (${err.message.split("\n")[0]}).\n`);
    return null;
  } finally {
    if (worktreeDir) {
      try { execFileSync("git", ["worktree", "remove", "--force", worktreeDir], { cwd: ROOT, stdio: "pipe" }); } catch { /* best-effort cleanup */ }
    }
  }
}

const baseline = tryLoadBaseline();
let regressions = [];
let beforeCount = 0;
let afterCount = 0;
if (baseline) {
  const { baseTechnologies, baseEducationBoards, baseKeys } = baseline;
  const currentKeys = new Set(registryEntries.map(([k]) => k));

  // academies.ts-declared routes present (same academy+tech pair) in BOTH baseline and current
  const basePairs = new Set(baseTechnologies.map((t) => `${t.academy}/${t.slug}`));
  const commonPairs = [...declaredPairs].filter((p) => basePairs.has(p));
  for (const pair of commonPairs) {
    const [academy, tech] = pair.split("/");
    const sections = nonTechAcademyIds.includes(academy) ? nonTechSections : techSections;
    for (const s of sections) {
      const key = `${academy}/${tech}/${s.slug}`;
      const hadContent = baseKeys.has(key);
      const hasContentNow = currentKeys.has(key);
      if (hadContent) beforeCount++;
      if (hadContent && hasContentNow) afterCount++;
      if (hadContent && !hasContentNow) regressions.push(key);
    }
  }

  // education.ts-declared routes present (same board/subject/chapter triple) in BOTH baseline and current
  const baseEduKeys = new Set(
    baseEducationBoards.flatMap((b) => b.subjects.flatMap((s) => s.chapters.map((c) => `education/${b.slug}/${s.slug}/${c.slug}`)))
  );
  const commonEduKeys = [...declaredEducationKeys].filter((k) => baseEduKeys.has(k));
  for (const key of commonEduKeys) {
    const hadContent = baseKeys.has(key);
    const hasContentNow = currentKeys.has(key);
    if (hadContent) beforeCount++;
    if (hadContent && hasContentNow) afterCount++;
    if (hadContent && !hasContentNow) regressions.push(key);
  }

  console.log(`── Check 4: live-route content regression guard (vs. origin/main) ──`);
  console.log(`  Live routes with content — before (origin/main): ${beforeCount}, after (working tree): ${afterCount}`);
  if (regressions.length === 0) {
    console.log("  none — no route that had content on origin/main lost it\n");
  } else {
    console.log(`  ${regressions.length} REGRESSION(S) — had content on origin/main, missing now:`);
    for (const key of regressions.slice(0, 50)) console.log(`    ${key}`);
    if (regressions.length > 50) console.log(`    ... and ${regressions.length - 50} more`);
    console.log();
  }
}

// ── Report ───────────────────────────────────────────────────────────────
let exitCode = 0;

console.log(`Loaded ${technologies.length} declared technologies, ${registryEntries.length} registry entries, ${allMdFiles.length} content files on disk.\n`);

console.log(`── Check 1: unreachable (stale) registry entries — (academy, technology) in the key is not declared in academies.ts ──`);
if (staleRegistryEntries.length === 0) {
  console.log("  none\n");
} else {
  console.log(`  ${staleRegistryEntries.length} found:`);
  for (const e of staleRegistryEntries.slice(0, 50)) {
    console.log(`    "${e.key}" -> "${e.value}" ("${e.keyAcademy}" never declares this technology — getTechnology() fails, route 404-redirects)`);
  }
  if (staleRegistryEntries.length > 50) console.log(`    ... and ${staleRegistryEntries.length - 50} more`);
  console.log();
}

console.log(`── Check 2: orphan content folders (no reachable registry entry's value ever points into this folder) ──`);
console.log(`  ${orphanFolders.length} folder(s) found — dead weight on disk, not served by any live route:`);
for (const o of orphanFolders) {
  console.log(`    ${o.academy}/${o.tech}${o.declaredPairExists ? " (declared in academies.ts, but content under this exact folder is never the one actually served — check for a shadowing alias)" : ""}`);
}
console.log();

console.log(`── Check 3: technology slug declared under more than one academy ──`);
if (duplicateSlugs.length === 0) {
  console.log("  none\n");
} else {
  for (const d of duplicateSlugs) {
    console.log(`  "${d.slug}" declared under: ${d.academies.join(", ")}`);
  }
  console.log();
  exitCode = 1;
}

if (regressions.length > 0) {
  exitCode = 1;
}

if (staleRegistryEntries.length > 0 || orphanFolders.length > 0) {
  console.log(`SUMMARY: ${staleRegistryEntries.length} stale registry entr${staleRegistryEntries.length === 1 ? "y" : "ies"}, ${orphanFolders.length} orphan content folder(s) found.`);
  console.log(`These do not affect the live site (unreachable routes), but are dead weight on disk / in the registry and are what caused the PE-0 audit's raw filesystem scan to mis-group technologies by academy.`);
}

process.exit(exitCode);
