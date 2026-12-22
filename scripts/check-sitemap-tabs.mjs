#!/usr/bin/env node
// check:sitemap-tabs (TRUST2 review, 2026-12-22). Every academy tab URL in
// app/sitemap.ts (/academies/<academy>/<technology>/<section>) must be a
// WRITTEN tab: one that getWrittenSectionsForTechnology() lists, which is
// exactly what the tab navigation shows and what the section route
// prerenders (its generateStaticParams). An unwritten tab URL redirects to
// the technology page, so listing it would send crawlers to a redirect.
//
// With a build present (.next/server/app), each of those URLs must also
// have a prerendered page. Without one, that part is skipped and said so.
//
//   node scripts/check-sitemap-tabs.mjs
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const BASE = "https://synfracore.com";

function load(entry) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-sitemap-tabs-"));
  const out = join(dir, "mod.cjs");
  try {
    const r = buildSync({ entryPoints: [entry], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, external: ["next"], logLevel: "silent" });
    writeFileSync(out, r.outputFiles[0].contents);
    return require(out);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const TAB = /^\/academies\/[^/]+\/[^/]+\/[^/]+$/;

/** Problems for a list of sitemap paths against the set of written tab paths. */
export function check(paths, written, builtDir) {
  const out = [];
  for (const p of paths.filter((x) => TAB.test(x))) {
    if (!written.has(p)) out.push(`${p}: in the sitemap but not a written tab (it redirects)`);
    else if (builtDir && !existsSync(join(builtDir, `${p.slice(1)}.html`))) out.push(`${p}: in the sitemap but not prerendered in the build`);
  }
  return out;
}

const { academies } = load(join(ROOT, "lib/data/academies.ts"));
const { nonTechAcademyIds, getWrittenSectionsForTechnology } = load(join(ROOT, "lib/data/navigation.ts"));
const written = new Set();
for (const a of academies) for (const d of a.domains) for (const t of d.technologies) {
  for (const s of getWrittenSectionsForTechnology(t, nonTechAcademyIds.includes(a.slug), a.slug, t.slug)) written.add(`/academies/${a.slug}/${t.slug}/${s.slug}`);
}
const entries = await load(join(ROOT, "app/sitemap.ts")).default();
const paths = entries.map((e) => e.url.slice(BASE.length));
const tabs = paths.filter((p) => TAB.test(p));

const APP = join(ROOT, ".next", "server", "app");
const built = existsSync(join(APP, "academies")) ? APP : null;
const problems = check(paths, written, built);

// Self-test, in memory only.
const anyWritten = [...written][0];
const planted = [
  ["an unwritten tab in the sitemap", check([...tabs, "/academies/devops/docker/no-such-tab"], written, null), /not a written tab/],
  ["a written tab passes", check([anyWritten], written, null), null],
  ["a non-tab URL is ignored", check(["/academies/devops/docker", "/prep"], written, null), null],
  ["a written tab missing from the build", check([anyWritten], written, join(ROOT, "no-such-build-dir")), /not prerendered/],
];
let failed = 0;
for (const [name, res, re] of planted) {
  const ok = re ? res.some((p) => re.test(p)) : res.length === 0;
  console.log(`  ${ok ? "ok  " : "FAIL"} - ${re ? "catches" : "allows"}: ${name}`);
  if (!ok) failed++;
}

for (const p of problems.slice(0, 50)) console.log(`  FAIL - ${p}`);
console.log(`\ncheck:sitemap-tabs — ${tabs.length} tab URLs in the sitemap, ${written.size} written tabs, prerender check ${built ? "on" : "SKIPPED (no build)"}: ${problems.length} problem(s), ${failed} self-test failure(s).`);
process.exit(problems.length || failed ? 1 : 0);
