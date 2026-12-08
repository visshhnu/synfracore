// CC-TASK-T1 Part 3: guard for data/page-trust.json — the data behind the
// "Sources · Last checked · Expert review" line on flagship pages
// (components/trust/TrustLine.tsx).
//
// Checks, per entry:
//   1. The path is a real route. Uses the shared resolver
//      (scripts/lib/route-resolver.mjs — the same one check:roadmap-links
//      and check:exam-dates use). /hi/learn/... paths are not known to
//      that resolver, so they are checked here instead: the page must be
//      one of the Hindi pilot pages (lib/data/hindiPilot.ts) AND its
//      English twin must resolve.
//   2. `sources` is an array; every source has a name and an https:// URL.
//      An empty list is allowed only with a `note` saying why — a blank
//      "Sources:" with no explanation is not honest enough.
//   3. `lastChecked` is a real YYYY-MM-DD date and not in the future.
//   3b. `preparedBy` is null or a non-empty string (CC-TASK-T1b Fix 1).
//   4. `reviewer` is null, or { name, credential } with both filled in.
//      (This script cannot tell a real reviewer from an invented one —
//      that is on whoever edits the file. See lib/trust/pageTrust.ts.)
//
// Branch-independent: reads only the current working tree.
// Run with: npm run check:page-trust

import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";
import { createResolver } from "./lib/route-resolver.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const FILE = "data/page-trust.json";

function loadTs(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-page-trust-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const failures = [];
const fail = (msg) => failures.push(msg);

let data;
try {
  data = JSON.parse(readFileSync(join(ROOT, FILE), "utf8"));
} catch (err) {
  console.error(`check:page-trust — FAIL: could not read/parse ${FILE}: ${err.message}`);
  process.exit(1);
}
if (!data || typeof data !== "object" || Array.isArray(data)) {
  console.error(`check:page-trust — FAIL: ${FILE} must be an object keyed by page path.`);
  process.exit(1);
}

const resolves = createResolver(ROOT);
const { hindiPilotPages } = loadTs(join(ROOT, "lib/data/hindiPilot.ts"));
const hindiPaths = new Set(hindiPilotPages.map((p) => `/hi/learn/${p.board}/${p.subject}/${p.chapter}`));

function pathResolves(path) {
  if (path.startsWith("/hi/")) {
    return hindiPaths.has(path) && resolves(path.slice(3));
  }
  return resolves(path);
}

function isValidISODate(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

// "Today" at the far east of the date line (UTC+14), so a date that is
// already today somewhere on Earth — e.g. in India, hours ahead of a UTC
// build machine — is never wrongly called "in the future".
const latestToday = new Date(Date.now() + 14 * 3600 * 1000).toISOString().slice(0, 10);

const isFilled = (v) => typeof v === "string" && v.trim().length > 0;

const paths = Object.keys(data);
let sourceCount = 0;
let reviewed = 0;
let prepared = 0;

for (const path of paths) {
  const e = data[path];
  const label = `"${path}"`;

  if (!/^\/[a-z0-9/-]+$/.test(path)) fail(`${label}: not a clean site path (lowercase, starts with "/", no trailing slash or query).`);
  else if (!pathResolves(path)) fail(`${label}: does not resolve to a real route.`);

  if (!e || typeof e !== "object") { fail(`${label}: entry must be an object.`); continue; }

  if (!Array.isArray(e.sources)) {
    fail(`${label}: "sources" must be an array.`);
  } else {
    if (e.sources.length === 0 && !isFilled(e.note)) {
      fail(`${label}: "sources" is empty — add a "note" saying plainly why no source is listed.`);
    }
    e.sources.forEach((s, i) => {
      sourceCount++;
      if (!s || typeof s !== "object") return fail(`${label}: sources[${i}] must be { name, url }.`);
      if (!isFilled(s.name)) fail(`${label}: sources[${i}] has no "name".`);
      let ok = false;
      try { ok = typeof s.url === "string" && new URL(s.url).protocol === "https:" && s.url.startsWith("https://"); } catch { ok = false; }
      if (!ok) fail(`${label}: sources[${i}].url (${JSON.stringify(s.url)}) is not an https:// URL.`);
    });
  }

  if (!isValidISODate(e.lastChecked)) fail(`${label}: "lastChecked" (${JSON.stringify(e.lastChecked)}) is not a valid YYYY-MM-DD date.`);
  else if (e.lastChecked > latestToday) fail(`${label}: "lastChecked" (${e.lastChecked}) is in the future.`);

  if (!("preparedBy" in e)) {
    fail(`${label}: "preparedBy" is missing — use null until the owner supplies a name.`);
  } else if (e.preparedBy !== null) {
    if (!isFilled(e.preparedBy)) fail(`${label}: "preparedBy" must be null or a non-empty string.`);
    else prepared++;
  }

  if (!("reviewer" in e)) {
    fail(`${label}: "reviewer" is missing — use null until a real person has reviewed the page.`);
  } else if (e.reviewer !== null) {
    if (typeof e.reviewer !== "object" || !isFilled(e.reviewer.name) || !isFilled(e.reviewer.credential)) {
      fail(`${label}: "reviewer" must be null or { name, credential } with both filled in.`);
    } else {
      reviewed++;
    }
  }

  if ("note" in e && !isFilled(e.note)) fail(`${label}: "note" is present but empty.`);

  for (const key of Object.keys(e)) {
    if (!["sources", "lastChecked", "preparedBy", "reviewer", "note"].includes(key)) fail(`${label}: unknown key "${key}".`);
  }
}

if (paths.length === 0) fail(`${FILE} has no entries.`);

console.log(`check:page-trust — ${paths.length} path(s), ${sourceCount} source link(s), ${prepared} with "prepared by" set, ${reviewed} with a named reviewer, ${paths.length - reviewed} marked "expert review: pending".`);

if (failures.length > 0) {
  console.error(`\ncheck:page-trust — FAIL: ${failures.length} issue(s):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log("check:page-trust — every path resolves, every source is https, every date is valid and not in the future. Pass.");
