// Phase-D3 Part 4: guards data/exam-dates.json — the only source of truth
// for the /daily and /learn/roadmap countdown cards. Enforces:
//   1. `source` is an official domain (gov.in/nic.in wildcard, plus a
//      short allowlist of named official domains that don't fall under
//      either wildcard). News/coaching sites are never allowed.
//   2. `lastVerified` older than 90 days -> warning. Older than 180 days
//      -> failure (forces a re-check before this can ship).
//   3. Every `links` entry resolves to a real route — reuses the exact
//      same resolver scripts/check-roadmap-links.mjs uses.
//   4. Basic shape: id/name/type/source/sourceNote/lastVerified/tracks/
//      links present; "exact" entries have a valid `date`; "window"
//      entries have a valid windowStart <= windowEnd.
// Run with: npm run check:exam-dates

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createResolver } from "./lib/route-resolver.mjs";

const ROOT = process.cwd();
const DATA_PATH = join(ROOT, "data/exam-dates.json");

const OFFICIAL_EXACT_DOMAINS = new Set(["upsc.gov.in", "ssc.gov.in", "ctet.nic.in", "cbse.gov.in", "tgprb.in", "ibps.in", "sbi.co.in", "nta.ac.in"]);

function isOfficialDomain(hostname) {
  if (OFFICIAL_EXACT_DOMAINS.has(hostname)) return true;
  if (hostname === "gov.in" || hostname.endsWith(".gov.in")) return true;
  if (hostname === "nic.in" || hostname.endsWith(".nic.in")) return true;
  return false;
}

function isValidISODate(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function daysAgo(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const then = Date.UTC(y, m - 1, d);
  const now = Date.now();
  return Math.floor((now - then) / 86_400_000);
}

const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}
function warn(msg) {
  warnings.push(msg);
}

function main() {
  const raw = readFileSync(DATA_PATH, "utf8");
  const entries = JSON.parse(raw);
  const resolves = createResolver(ROOT);

  if (!Array.isArray(entries)) {
    fail("data/exam-dates.json must be a JSON array.");
    report();
    return;
  }

  const seenIds = new Set();

  for (const e of entries) {
    const label = e.id ?? "(missing id)";

    if (!e.id || typeof e.id !== "string") fail(`${label}: missing or non-string "id"`);
    if (seenIds.has(e.id)) fail(`${label}: duplicate id`);
    seenIds.add(e.id);

    if (!e.name || typeof e.name !== "string") fail(`${label}: missing or non-string "name"`);
    if (!e.sourceNote || typeof e.sourceNote !== "string") fail(`${label}: missing or non-string "sourceNote"`);
    if (!Array.isArray(e.tracks) || e.tracks.length === 0) fail(`${label}: "tracks" must be a non-empty array`);
    if (!Array.isArray(e.links)) fail(`${label}: "links" must be an array`);

    if (e.type !== "exact" && e.type !== "window") {
      fail(`${label}: "type" must be "exact" or "window", got ${JSON.stringify(e.type)}`);
    } else if (e.type === "exact") {
      if (!isValidISODate(e.date)) fail(`${label}: "date" (${JSON.stringify(e.date)}) is not a valid YYYY-MM-DD date`);
      if (e.notification !== undefined && !isValidISODate(e.notification)) fail(`${label}: "notification" is not a valid date`);
      if (e.applyBy !== undefined && !isValidISODate(e.applyBy)) fail(`${label}: "applyBy" is not a valid date`);
    } else {
      if (!isValidISODate(e.windowStart)) fail(`${label}: "windowStart" is not a valid date`);
      if (!isValidISODate(e.windowEnd)) fail(`${label}: "windowEnd" is not a valid date`);
      if (isValidISODate(e.windowStart) && isValidISODate(e.windowEnd) && e.windowStart > e.windowEnd) {
        fail(`${label}: "windowStart" (${e.windowStart}) is after "windowEnd" (${e.windowEnd})`);
      }
    }

    // ── Source domain ──────────────────────────────────────────────────
    let hostname = null;
    try {
      hostname = new URL(e.source).hostname;
    } catch {
      fail(`${label}: "source" (${JSON.stringify(e.source)}) is not a valid URL`);
    }
    if (hostname && !isOfficialDomain(hostname)) {
      fail(`${label}: "source" hostname "${hostname}" is not an official domain (gov.in/nic.in, or the named allowlist) — news/coaching sites are not allowed`);
    }

    // ── lastVerified age ─────────────────────────────────────────────────
    if (!isValidISODate(e.lastVerified)) {
      fail(`${label}: "lastVerified" (${JSON.stringify(e.lastVerified)}) is not a valid date`);
    } else {
      const age = daysAgo(e.lastVerified);
      if (age > 180) {
        fail(`${label}: "lastVerified" (${e.lastVerified}) is ${age} days old, over the 180-day hard limit — re-check against the official source before this can ship`);
      } else if (age > 90) {
        warn(`${label}: "lastVerified" (${e.lastVerified}) is ${age} days old, over the 90-day soft limit — due for a re-check`);
      }
    }

    // ── links resolve ───────────────────────────────────────────────────
    if (Array.isArray(e.links)) {
      for (const link of e.links) {
        if (!resolves(link)) {
          fail(`${label}: links entry "${link}" does not resolve to a real route`);
        }
      }
    }
  }

  report();

  function report() {
    console.log(`check:exam-dates — ${entries.length ?? 0} entr${(entries.length ?? 0) === 1 ? "y" : "ies"} checked.`);

    if (warnings.length > 0) {
      console.warn(`\ncheck:exam-dates — ${warnings.length} warning(s):`);
      for (const w of warnings) console.warn(`  - ${w}`);
    }

    if (errors.length > 0) {
      console.error(`\ncheck:exam-dates — FAIL: ${errors.length} issue(s):\n`);
      for (const er of errors) console.error(`  - ${er}`);
      console.error("");
      process.exit(1);
    }

    console.log("\ncheck:exam-dates — all checks passed" + (warnings.length > 0 ? " (with warnings above)." : "."));
  }
}

main();
