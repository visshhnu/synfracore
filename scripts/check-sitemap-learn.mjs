// Phase-C5 fix round, Part 1: guards that every real /learn content page
// (every "education/<board>/<subject>/<chapter>" key the content registry
// actually serves) has a matching URL in app/sitemap.ts's output — the
// exact gap CC-TASK-PHASE-C5-FIX found (about 309 /learn pages were never
// in the sitemap at all).
//
// Branch-independent: reads only the current working tree (lib/data/
// education.ts, lib/content/index.ts, app/sitemap.ts) — no reference to
// origin/main or any git ref — so it passes identically before and after
// any future merge.
//
// Run with: npm run check:sitemap-learn

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint, extraStubs = {}) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-sitemap-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({
      entryPoints: [entryPoint],
      bundle: true,
      platform: "node",
      format: "cjs",
      write: false,
      alias: extraStubs,
    });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { educationBoards } = loadModule(join(ROOT, "lib/data/education.ts"));

// lib/content/index.ts's fetchContentEdge imports @opennextjs/cloudflare
// dynamically inside a function body — fine for a normal Next.js build, but
// irrelevant here (hasContent() never calls it) and not worth resolving in
// this standalone bundle, so a no-op stub stands in for it.
const stubPath = join(mkdtempSync(join(tmpdir(), "synfracore-sitemap-stub-")), "stub.cjs");
writeFileSync(stubPath, "module.exports = { getCloudflareContext() { throw new Error('not available in check:sitemap-learn'); } };", "utf8");

const sitemapMod = loadModule(join(ROOT, "app/sitemap.ts"), {
  "@opennextjs/cloudflare": stubPath,
});
const sitemapEntries = sitemapMod.default();
const sitemapUrls = new Set(sitemapEntries.map((e) => e.url));

const registrySrc = readFileSync(join(ROOT, "lib/content/index.ts"), "utf8");
const registryKeys = [...registrySrc.matchAll(/\["([^"]+)","([^"]+)"\]/g)].map((m) => m[1]);

const BASE = "https://synfracore.com";
const failures = [];
let checked = 0;

for (const key of registryKeys) {
  const segments = key.split("/");
  if (segments[0] !== "education" || segments.length !== 4) continue; // only /learn's 4-segment shape
  const [, board, subject, chapter] = segments;
  // Only check keys that still correspond to a real, currently-declared
  // board/subject/chapter triple — a stale alias left in the registry for
  // an old education.ts shape is not this check's concern.
  const b = educationBoards.find((x) => x.slug === board);
  const s = b?.subjects.find((x) => x.slug === subject);
  const c = s?.chapters.find((x) => x.slug === chapter);
  if (!c) continue;

  checked++;
  const url = `${BASE}/learn/${board}/${subject}/${chapter}`;
  if (!sitemapUrls.has(url)) failures.push(url);
}

if (failures.length > 0) {
  console.error(`check:sitemap-learn — FAIL: ${failures.length} registered /learn content page(s) missing from the sitemap:\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log(`check:sitemap-learn — ${checked} registered /learn content page(s) checked, all present in the sitemap. Pass.`);
console.log(`Sitemap total URL count: ${sitemapEntries.length}.`);
