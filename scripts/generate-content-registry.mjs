// Regenerates lib/content/index.ts from disk reality instead of hand-editing
// a 2000+ line Map literal. Fixes exactly the drift found in
// docs/audit/01-architecture.md Finding 2 (6 broken entries pointing at
// files that don't exist, 236 real files never registered) by construction:
// every future run reflects the actual filesystem, not human memory.
//
// What it does:
//   1. Parses the CURRENT registry's ["key","value"] pairs (preserves every
//      existing intentional alias, e.g. one technology's content reused for
//      another, or the legacy "infrastructure/" folder prefix for what's
//      now the "devops" academy) and drops any whose value file no longer
//      exists on disk.
//   2. For every real {academy, technology} pair (from
//      lib/data/academies.ts) x every valid section slug (from
//      lib/data/navigation.ts), adds a direct-convention entry
//      (academy/tech/section -> academy/tech/section) if that exact file
//      exists on disk and isn't already covered by step 1's aliases.
//   3. Writes the result back out, sorted, with the same hasContent/
//      fetchContent/getContent exports unchanged at the bottom.
//
// Run with: npm run generate:content-registry
// Re-run any time new content is added — safe to run repeatedly.

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const REGISTRY_PATH = join(ROOT, "lib/content/index.ts");
const CONTENT_ROOT = join(ROOT, "public/content");

// ── Step 0: load the real technology catalog + section vocab by actually
// executing the TS modules (bundled via esbuild), not guessing from regex —
// same pattern already used by scripts/run-validate-roadmaps.mjs. ────────
function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-gen-"));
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
const { techSections, nonTechSections, nonTechAcademyIds } = loadModule(join(ROOT, "lib/data/navigation.ts"));
const { educationBoards } = loadModule(join(ROOT, "lib/data/education.ts"));

// ── Step 1: parse existing registry entries, keep only those whose value
// file still exists on disk. ─────────────────────────────────────────────
const existingSrc = readFileSync(REGISTRY_PATH, "utf8");
const existingEntries = [...existingSrc.matchAll(/\["([^"]+)","([^"]+)"\]/g)].map((m) => [m[1], m[2]]);

function fileExists(relPath) {
  try {
    statSync(join(CONTENT_ROOT, `${relPath}.md`));
    return true;
  } catch {
    return false;
  }
}

// A preserved alias (value !== key, e.g. a legacy "infrastructure/"
// fallback) can silently shadow a real, direct file forever once one is
// later written at the exact key path -- confirmed live: this exact bug
// shadowed 5 rewritten devops/linux/* files behind their old
// infrastructure/linux/* equivalents, and a broader scan found the same
// pattern on ~78 keys across ~16 devops/* technologies plus a few
// elsewhere. Content quality on the "devops/*" side is a mixed bag
// site-wide (some technologies are more complete than their
// infrastructure/* counterpart, some are thinner) -- rolling the fix out
// everywhere at once would silently downgrade some pages. Scoped to
// devops/linux only for now (already reviewed and improved); the other
// affected keys need their own quality comparison pass before unshadowing.
// Extend STALE_ALIAS_FIX_KEYS (or replace with a broader rule) once that
// review happens elsewhere -- do not just widen this to "all keys" without
// checking devops/* vs infrastructure/* content quality per technology first.
const STALE_ALIAS_FIX_KEYS = new Set([
  ...["overview", "fundamentals", "intermediate", "cheatsheets", "interview", "installation"].map((s) => `devops/linux/${s}`),
  // Batch 1 of the phased devops/* audit (Docker, Kubernetes) -- both
  // reviewed and improved section by section; unshadowing only the tabs
  // that actually have real, checked devops/* content behind them.
  ...["overview", "fundamentals", "intermediate", "cheatsheets", "interview"].map((s) => `devops/docker/${s}`),
  ...["overview", "fundamentals", "intermediate", "advanced", "cheatsheets", "interview"].map((s) => `devops/kubernetes/${s}`),
  // Batch 2 (git, nginx). git only -- infrastructure/git/* turned out to be
  // GitHub Actions content entirely, not Git version-control content at
  // all (a genuine wrong-technology mismatch, confirmed live, same class
  // of bug as Docker's contaminated interview.md but at the alias level
  // instead of within a file). nginx deliberately NOT included here --
  // infrastructure/nginx/* is correctly-topical, more complete, and
  // better-quality than the new devops/nginx/* files written this batch;
  // the existing alias is the right choice and should stay as-is.
  ...["overview", "fundamentals", "interview"].map((s) => `devops/git/${s}`),
  // Batch 3 (datadog, loki). Both surfaced the same shadow bug at a deeper
  // depth than git/nginx did: infrastructure/{datadog,loki}/* had 7 tabs
  // (including advanced + certification) vs. the new devops/* versions'
  // 4 tabs, so this wasn't a simple better/worse call -- it was a port.
  // Unique content from the old advanced/certification tabs (SLO/error-budget
  // mechanics, DogStatsD/statsd custom-metrics API, K8s autodiscovery
  // annotations, incident-management workflow for Datadog; multi-tenancy,
  // distributed-mode component breakdown, S3 object-storage config,
  // performance tuning for Loki) was ported into new devops/{datadog,loki}
  // advanced.md/certification.md files written in house style -- these
  // didn't exist as devops/* files before this batch, hence also new
  // entries below, not just unshadowing. Overview/fundamentals/interview
  // were compared tab-by-tab: fundamentals and interview were already
  // stronger on the devops/* side and needed no port; overview genuinely
  // needed merging (Node.js APM example, trace-log correlation, Terraform
  // SLO resource ported into Datadog's overview; the 3 real alerting rules
  // and Grafana panel examples ported into Loki's overview; the
  // chunk-vs-index architecture distinction folded into Loki's Interview
  // Prep). devops/datadog/intermediate.md also got a smaller port (Go
  // tracer snippet, dashboards-as-code Terraform resource) once compared
  // directly against infrastructure/datadog/intermediate.md.
  //
  // Deliberately NOT unshadowed: both technologies' cheatsheets
  // (devops/datadog has no cheatsheets.md; devops/loki/cheatsheets.md
  // exists but is a thin 447-byte stub vs. infrastructure/loki/cheatsheets.md's
  // full LogQL/LogCLI/API reference) -- same "keep the better existing
  // version" call as the nginx precedent above, not an oversight.
  // devops/loki/intermediate was ALSO left on the alias here initially
  // (no devops/* file existed yet at this point in the batch) -- see the
  // separate entry below, added once that file was written.
  ...["overview", "fundamentals", "intermediate", "advanced", "certification", "interview"].map((s) => `devops/datadog/${s}`),
  ...["overview", "fundamentals", "advanced", "certification", "interview"].map((s) => `devops/loki/${s}`),
  // Batch 2c (Troubleshooting phase, 2026-08-09): devops/loki/intermediate
  // was deliberately left on the infrastructure/* alias above -- no
  // devops/* file existed yet. It's since been written (native port of
  // infrastructure/loki/intermediate.md's Advanced LogQL/unwrap queries,
  // Helm install, retention+compactor config, and Ruler alerting content,
  // in house style) while back in Loki's content for its Troubleshooting
  // tab. Unshadowing now that the direct file exists.
  "devops/loki/intermediate",
  // Found 2026-08-28 during Phase 3 Exams-cluster batch 3 prep: exams/gate-ece/overview
  // was aliased to exams/gate-cse/overview -- a wrong-technology mismatch (ECE
  // students were served CSE overview content), not a thin/duplicate case. A real,
  // complete, on-topic exams/gate-ece/overview.md exists on disk; every other
  // gate-ece/* tier was already correctly self-mapped -- only this one key was
  // stale. Confirmed live in production before fixing (curl showed "GATE CSE
  // Overview" rendering at the gate-ece URL).
  "exams/gate-ece/overview",
]);

// A key's own (academy, technology) must be a real, declared pair — app/
// academies/[academy]/[technology]/[section]/page.tsx calls getTechnology
// (academy, tech) and redirects to /academies when it isn't, so an entry
// whose key isn't declared can never be reached regardless of what its
// value resolves to. Found 2026-12-03 (Phase-A Part 1): 377 such rows had
// survived indefinitely because Step 1 previously only checked that the
// VALUE file still existed on disk, not that the KEY was still real — e.g.
// "devops/cassandra/*" -> "infrastructure/cassandra/*" looks like a
// legitimate ALIAS_ROOTS case, but "cassandra" was never actually declared
// as a devops technology (it moved to "databases"); same pattern for
// mongodb/mysql/postgresql/redis, plus ~30 security/* rows left over from
// technologies (banking-exams, cn, coding-guidelines, cpt, dbms, dsa,
// gate-cse, gate-ece, healthcare-admin, hcpcs, icd-10-cm, etc.) that moved
// to healthcare/exams/education/essentials long ago. These rows were never
// reachable, so dropping them changes no live URL.
//
// REGRESSION FIX (2026-12-03): the check above is only valid for keys
// shaped "academy/technology/section" (3 segments, single-segment
// technology) — which is how app/academies/[academy]/[technology]/
// [section]/page.tsx + lib/data/academies.ts work. But
// app/learn/[board]/[subject]/[chapter]/page.tsx serves content via
// registry keys shaped "education/<board>/<subject>/<chapter>" (4
// segments — technology is really "<board>/<subject>" combined), declared
// in lib/data/education.ts, NOT academies.ts. Testing those keys against
// `declaredPairs` (which only knows academies.ts) wrongly treated every
// "education/*" key as unreachable and dropped ~185 real, live /learn
// entries. Education content is checked against its own exact-key set
// instead, built from every board/subject/chapter triple education.ts
// actually declares.
const declaredPairs = new Set(getAllTechnologies().map((t) => `${t.academy}/${t.slug}`));
const declaredEducationKeys = new Set(
  educationBoards.flatMap((b) =>
    b.subjects.flatMap((s) => s.chapters.map((c) => `education/${b.slug}/${s.slug}/${c.slug}`))
  )
);
// Board-level overview keys ("education/<board>/overview") — 3 segments,
// like an academies.ts key, but "<board>" is an education.ts board slug,
// never one of academies.ts's own "education" academy technologies (java,
// cpp, ...). Checked separately so Step 1 doesn't wrongly drop these as
// unreachable on every future regeneration (see Step 2c below).
const declaredEducationBoardOverviewKeys = new Set(educationBoards.map((b) => `education/${b.slug}/overview`));

const registry = new Map();
let droppedBroken = 0;
let droppedStaleAlias = 0;
let droppedUnreachable = 0;
for (const [key, value] of existingEntries) {
  if (!fileExists(value)) {
    droppedBroken++;
    console.log(`  dropped (target missing): ${key} -> ${value}.md`);
    continue;
  }
  const keySegments = key.split("/");
  const keyAcademy = keySegments[0];
  const keyTech = keySegments[1];
  // "education/" is ambiguous: academies.ts ALSO declares a real
  // "education" academy (java, cpp, hr-interview, ...) using the normal
  // 3-segment academy/tech/section shape, distinct from lib/data/
  // education.ts's 4-segment academy/board/subject/chapter shape used by
  // /learn. Only the 4-segment form is checked against declaredEducationKeys.
  const reachable = keyAcademy === "education" && keySegments.length === 4
    ? declaredEducationKeys.has(key)
    : declaredPairs.has(`${keyAcademy}/${keyTech}`) || declaredEducationBoardOverviewKeys.has(key);
  if (!reachable) {
    droppedUnreachable++;
    console.log(`  dropped (key's academy/technology not declared — unreachable): ${key} -> ${value}.md`);
    continue;
  }
  if (value !== key && STALE_ALIAS_FIX_KEYS.has(key) && fileExists(key)) {
    droppedStaleAlias++;
    console.log(`  dropped (stale alias, direct file now exists): ${key} -> ${value}.md`);
    continue;
  }
  registry.set(key, value);
}

// ── Step 2: for every real academy/tech x every valid section, add an
// entry if the file exists and isn't already covered — tried under the
// academy's own name first, then any known legacy alias root. Derived from
// the existing registry itself (every academy's value-root-folder set was
// just its own name, except "devops" content which mostly still lives
// under a legacy "infrastructure/" folder) rather than hand-guessed. ─────
const ALIAS_ROOTS = {
  devops: ["devops", "infrastructure"],
};

let added = 0;
for (const t of getAllTechnologies()) {
  const sections = nonTechAcademyIds.includes(t.academy) ? nonTechSections : techSections;
  const roots = ALIAS_ROOTS[t.academy] || [t.academy];
  for (const s of sections) {
    const key = `${t.academy}/${t.slug}/${s.slug}`;
    if (registry.has(key)) continue;
    for (const root of roots) {
      const candidateValue = `${root}/${t.slug}/${s.slug}`;
      if (fileExists(candidateValue)) {
        registry.set(key, candidateValue);
        added++;
        console.log(`  added: ${key} -> ${candidateValue}.md`);
        break;
      }
    }
  }
}

// ── Step 2b: same direct-match pass as Step 2, but for education.ts's
// 4-segment "education/<board>/<subject>/<chapter>" keys, which Step 2 never
// covered (it only loops getAllTechnologies(), i.e. academies.ts). Without
// this, a brand-new board's chapters would exist on disk, pass Step 1's
// reachability check once added by hand, but never get added automatically
// by a fresh generator run — confirmed live: 0 of the ~290 existing
// education/* entries were ever added by Step 2, all of them had to already
// be present in the registry file for Step 1 to carry them forward. ───────
let addedEducation = 0;
for (const key of declaredEducationKeys) {
  if (registry.has(key)) continue;
  if (fileExists(key)) {
    registry.set(key, key);
    addedEducation++;
    console.log(`  added (education): ${key} -> ${key}.md`);
  }
}

// ── Step 2c: board-LEVEL overview files — "education/<board>/overview", a
// 3-segment key distinct from Step 2b's 4-segment chapter keys. Needed by
// app/learn/[board]/page.tsx (CC-TASK-PHASE-C5-FIX Part 2), which renders
// this file below the subject grid via the same hasContent/fetchContentEdge
// pair the chapter page uses, with technology = the board slug itself. ───
let addedEducationOverview = 0;
for (const b of educationBoards) {
  const key = `education/${b.slug}/overview`;
  if (registry.has(key)) continue;
  if (fileExists(key)) {
    registry.set(key, key);
    addedEducationOverview++;
    console.log(`  added (education board overview): ${key} -> ${key}.md`);
  }
}

// ── Step 3: write the regenerated file, sorted for a stable/readable diff. ─
const sortedKeys = [...registry.keys()].sort();
const lines = sortedKeys.map((k) => `  ["${k}","${registry.get(k)}"],`).join("\n");

const output = `// Generated by scripts/generate-content-registry.mjs — do not hand-edit.
// Run "npm run generate:content-registry" after adding new content files;
// it preserves existing intentional aliases (shared/renamed-folder content)
// and adds any new direct academy/technology/section matches found on disk.
const contentRegistry = new Map<string, string>([
${lines}
]);

export function hasContent(a: string, t: string, s: string): boolean {
  return contentRegistry.has(\`\${a}/\${t}/\${s}\`);
}
// Real, live count of registered content sections -- used by app/about/
// page.tsx's "Content Pages" stat instead of a hand-typed guess. Excludes
// aliased duplicate keys pointing at the same physical file, since those
// don't represent additional real content.
export function getRegisteredContentCount(): number {
  return new Set(contentRegistry.values()).size;
}
// Registered sections per academy (registry keys, so a legacy alias root
// counts under its own academy slug, never under the academy it points to).
// Used by the dashboard's "% complete" (G0): completed sections ÷ this total.
export function getSectionTotalsByAcademy(): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const key of contentRegistry.keys()) {
    const academy = key.slice(0, key.indexOf("/"));
    totals[academy] = (totals[academy] ?? 0) + 1;
  }
  return totals;
}
// The physical file path behind a registry key — e.g. for looking up
// git-derived last-updated data (lib/content/last-updated.ts), which is
// keyed by physical path, not registry key, since an aliased key (like a
// legacy "infrastructure/" root) shares its target file's real history.
export function getContentFilePath(a: string, t: string, s: string): string | null {
  return contentRegistry.get(\`\${a}/\${t}/\${s}\`) || null;
}
// Client-side only (relative fetch — the browser supplies the origin). Do
// NOT call this from a Server Component; see fetchContentEdge() below.
export async function fetchContent(a: string, t: string, s: string): Promise<string | null> {
  const filePath = contentRegistry.get(\`\${a}/\${t}/\${s}\`);
  if (!filePath) return null;
  try {
    const res = await fetch(\`/content/\${filePath}.md\`);
    if (!res.ok) return null;
    return await res.text();
  } catch (err) {
    console.error(\`fetchContent failed for \${a}/\${t}/\${s}:\`, err);
    return null;
  }
}
// Server-side only. A Worker fetching its own public hostname during request
// handling is unreliable under @opennextjs/cloudflare (proved intermittent
// under real traffic); reading the co-located ASSETS binding instead avoids
// the network round-trip entirely. See
// app/academies/[academy]/[technology]/[section]/page.tsx and
// app/learn/[board]/[subject]/[chapter]/page.tsx for call sites.
export async function fetchContentEdge(a: string, t: string, s: string): Promise<string | null> {
  const filePath = contentRegistry.get(\`\${a}/\${t}/\${s}\`);
  if (!filePath) return null;
  // Build-time prerendering (2026-11-25): section/chapter pages are now
  // generated during \`next build\`, where there is no Worker and no ASSETS
  // binding — read the same file straight from public/content instead.
  //
  // Two signals, not one: NEXT_PHASE alone proved unreliable — on the WSL
  // build machine some static-generation workers didn't see it, so 726+
  // pages fell through to getCloudflareContext() and were prerendered with
  // NO lesson content (SectionContent shows "empty" for null, it does not
  // re-fetch). __NEXT_DATA__.nextExport is the flag Next sets inside its SSG
  // workers, and is the same check @opennextjs/cloudflare itself uses.
  const inStaticGeneration =
    process.env.NEXT_PHASE === "phase-production-build" ||
    (globalThis as { __NEXT_DATA__?: { nextExport?: boolean } }).__NEXT_DATA__?.nextExport === true;
  if (inStaticGeneration) {
    // Fail the BUILD loudly rather than ship a page with an empty lesson.
    // The registry says this file exists, so a read failure here is a real
    // bug (missing/renamed file) that must block the deploy.
    try {
      // webpackIgnore: this module is also bundled for the browser
      // (fetchContent), where node: builtins can't resolve. Only reached
      // during \`next build\`, which runs in Node.
      const { readFile } = await import(/* webpackIgnore: true */ "node:fs/promises");
      const { join } = await import(/* webpackIgnore: true */ "node:path");
      return await readFile(join(process.cwd(), "public", "content", \`\${filePath}.md\`), "utf8");
    } catch (err) {
      throw new Error(\`fetchContentEdge (build) failed for \${a}/\${t}/\${s} (public/content/\${filePath}.md): \${String(err)}\`);
    }
  }
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = getCloudflareContext();
    const res = await env.ASSETS.fetch(new Request(\`https://assets.local/content/\${filePath}.md\`));
    if (!res.ok) return null;
    return await res.text();
  } catch (err) {
    console.error(\`fetchContentEdge failed for \${a}/\${t}/\${s}:\`, err);
    return null;
  }
}
export function getContent(_a: string, _t: string, _s: string): string | null { return null; }
`;

writeFileSync(REGISTRY_PATH, output);

console.log(`\nDone. ${existingEntries.length} existing entries -> ${registry.size} final entries.`);
console.log(`  Dropped (broken): ${droppedBroken}`);
console.log(`  Dropped (key's academy/technology not declared — unreachable): ${droppedUnreachable}`);
console.log(`  Dropped (stale alias, direct file now exists): ${droppedStaleAlias}`);
console.log(`  Added (new direct matches): ${added}`);
console.log(`  Added (new education direct matches): ${addedEducation}`);
