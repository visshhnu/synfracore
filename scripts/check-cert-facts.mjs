// SEC1 Part 1: guards lib/data/certFacts.ts, the security certification
// facts. Runs as the second half of `npm run check:facts`. Enforces:
//   1. Shape: every required field is a non-empty string, ids are unique,
//      and domain weights (when given) are whole numbers summing to 100.
//   2. `sourceUrl` and every `extraSources[].url` are https URLs on the
//      provider's official domain. Training, news and dump sites are never
//      allowed.
//   3. `verifiedOn` is a real YYYY-MM-DD date, not in the future. It warns
//      after 90 days and fails after 180 days, the same rule as
//      check:exam-dates.
//   4. Unknowns use the CHECK_OFFICIAL text. A field may not say "TBD",
//      "approx", "~" or "expected": a fact is either on the official page
//      or it is not stated.
//   5. (SEC1b Part D) Lesson prices: every "$<amount>" in a security
//      markdown page (public/content/security/**/*.md) that has one of a
//      cert's names (certFacts "aliases") within 60 characters on the same
//      line must appear in that cert's certFacts entry. Otherwise the page
//      states a price the official source does not — write
//      "Check the official site" or add the fact to certFacts first.
// Run with: npm run check:cert-facts (also part of npm run check:facts)

import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const ROOT = process.cwd();
const OFFICIAL_DOMAINS = {
  CompTIA: ["comptia.org"],
  "EC-Council": ["eccouncil.org"],
  OffSec: ["offsec.com"],
  "INE Security": ["ine.com"],
  "TCM Security": ["tcm-sec.com"],
  "Hack The Box": ["hackthebox.com"],
};
const REQUIRED = ["id", "name", "provider", "examCode", "version", "format", "duration", "passingScore", "priceUSD", "priceINR", "validity", "sourceUrl", "verifiedOn"];
const VAGUE = /\b(tbd|approx\.?|approximately|expected|rumou?red|probably)\b|~\s*\$?\d/i;

function load() {
  const require = createRequire(import.meta.url);
  const dir = mkdtempSync(join(tmpdir(), "synfracore-cert-facts-"));
  try {
    const out = buildSync({ entryPoints: [join(ROOT, "lib/data/certFacts.ts")], bundle: true, platform: "node", format: "cjs", write: false });
    const file = join(dir, "mod.cjs");
    writeFileSync(file, out.outputFiles[0].contents);
    return require(file);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const isDate = (s) => {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
};
const daysAgo = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return Math.floor((Date.now() - Date.UTC(y, m - 1, d)) / 86_400_000);
};

const errors = [];
const warnings = [];
const { certFacts, CHECK_OFFICIAL } = load();

if (!Array.isArray(certFacts) || certFacts.length === 0) errors.push("certFacts must be a non-empty array");
if (typeof CHECK_OFFICIAL !== "string" || !/official site/.test(CHECK_OFFICIAL)) errors.push("CHECK_OFFICIAL must tell the reader to check the official site");

const seen = new Set();
for (const c of certFacts ?? []) {
  const id = c.id ?? "(missing id)";
  for (const k of REQUIRED) if (typeof c[k] !== "string" || !c[k].trim()) errors.push(`${id}: "${k}" must be a non-empty string`);
  if (seen.has(c.id)) errors.push(`${id}: duplicate id`);
  seen.add(c.id);

  const allowed = OFFICIAL_DOMAINS[c.provider];
  if (!allowed) errors.push(`${id}: provider "${c.provider}" has no official-domain entry in scripts/check-cert-facts.mjs`);
  const urls = [c.sourceUrl, ...(c.extraSources ?? []).map((s) => s.url)];
  for (const u of urls) {
    let host = null;
    try {
      const url = new URL(u);
      if (url.protocol !== "https:") errors.push(`${id}: ${u} is not https`);
      host = url.hostname;
    } catch {
      errors.push(`${id}: "${u}" is not a valid URL`);
    }
    if (host && allowed && !allowed.some((d) => host === d || host.endsWith(`.${d}`))) {
      errors.push(`${id}: ${u} is not on ${c.provider}'s official domain (${allowed.join(", ")})`);
    }
  }
  for (const s of c.extraSources ?? []) if (typeof s.covers !== "string" || !s.covers.trim()) errors.push(`${id}: extraSources entry ${s.url} needs "covers"`);

  if (!isDate(c.verifiedOn)) errors.push(`${id}: "verifiedOn" (${JSON.stringify(c.verifiedOn)}) is not a valid YYYY-MM-DD date`);
  else {
    const age = daysAgo(c.verifiedOn);
    if (age < 0) errors.push(`${id}: "verifiedOn" ${c.verifiedOn} is in the future`);
    else if (age > 180) errors.push(`${id}: "verifiedOn" ${c.verifiedOn} is ${age} days old, past the 180-day limit — re-check every fact against ${c.sourceUrl}`);
    else if (age > 90) warnings.push(`${id}: "verifiedOn" ${c.verifiedOn} is ${age} days old, past the 90-day soft limit — due for a re-check`);
  }

  for (const k of REQUIRED.filter((k) => !["id", "sourceUrl", "verifiedOn"].includes(k))) {
    if (typeof c[k] === "string" && VAGUE.test(c[k])) errors.push(`${id}: "${k}" contains a guess word ("${c[k].match(VAGUE)[0]}") — state the official fact or use CHECK_OFFICIAL`);
  }
  for (const n of c.notes ?? []) if (VAGUE.test(n.replace(/estimated 3 years after launch|estimated 2026/gi, ""))) errors.push(`${id}: a note contains a guess word: "${n}"`);

  if (!Array.isArray(c.aliases) || c.aliases.length === 0 || c.aliases.some((a) => typeof a !== "string" || !a.trim())) errors.push(`${id}: "aliases" must be a non-empty array of names`);
  if (c.courseVersion !== undefined && (typeof c.courseVersion !== "string" || !c.courseVersion.trim())) errors.push(`${id}: "courseVersion" must be a non-empty string when present`);
  if (c.domains !== undefined) {
    if (!Array.isArray(c.domains) || c.domains.length === 0) errors.push(`${id}: "domains" must be a non-empty array when present`);
    else {
      const sum = c.domains.reduce((a, d) => a + d.weight, 0);
      if (c.domains.some((d) => !Number.isInteger(d.weight) || d.weight <= 0 || !d.name)) errors.push(`${id}: every domain needs a name and a whole-number weight`);
      // A provider may print weights that total 99 or 101 from rounding; allowed only with a domainsNote saying so.
      const roundingOk = Math.abs(sum - 100) <= 1 && typeof c.domainsNote === "string" && /round/i.test(c.domainsNote);
      if (sum !== 100 && !roundingOk) errors.push(`${id}: domain weights sum to ${sum}, not 100 (a ±1 rounding total needs a "domainsNote" that says so)`);
    }
  }
}

// 5. $ amounts near a cert name in security markdown.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normAmount = (s) => s.replace(/,/g, "");
const certMatchers = (certFacts ?? []).filter((c) => Array.isArray(c.aliases)).map((c) => ({
  id: c.id,
  re: new RegExp(c.aliases.map((a) => `(?<![A-Za-z0-9])${esc(a)}(?![A-Za-z0-9])`).join("|")),
  amounts: new Set([...JSON.stringify(c).matchAll(/\$\s?(\d[\d,]*(?:\.\d+)?)/g)].map((m) => normAmount(m[1]))),
}));
const SEC_DIR = join(ROOT, "public/content/security");
const walkMd = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walkMd(join(d, e.name)) : e.name.endsWith(".md") ? [join(d, e.name)] : []));
let priceChecks = 0;
for (const f of walkMd(SEC_DIR)) {
  const rel = f.slice(ROOT.length + 1).replace(/\\/g, "/");
  readFileSync(f, "utf8").split(/\r?\n/).forEach((line, i) => {
    for (const m of line.matchAll(/\$\s?(\d[\d,]*(?:\.\d+)?)/g)) {
      const win = line.slice(Math.max(0, m.index - 60), m.index + m[0].length + 60);
      for (const c of certMatchers) {
        if (!c.re.test(win)) continue;
        priceChecks++;
        if (!c.amounts.has(normAmount(m[1]))) errors.push(`${rel}:${i + 1}: "$${m[1]}" is within 60 characters of ${c.id} but is not in its certFacts entry — use "Check the official site" or add the fact to certFacts`);
      }
    }
  });
}

console.log(`check:cert-facts — ${priceChecks} lesson price mention(s) near a cert name checked against certFacts.`);
console.log(`check:cert-facts — ${certFacts?.length ?? 0} certification entr${certFacts?.length === 1 ? "y" : "ies"} checked.`);
if (warnings.length) {
  console.warn(`\ncheck:cert-facts — ${warnings.length} warning(s):`);
  for (const w of warnings) console.warn(`  - ${w}`);
}
if (errors.length) {
  console.error(`\ncheck:cert-facts — FAIL: ${errors.length} issue(s):\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("check:cert-facts — all checks passed" + (warnings.length ? " (with warnings above)." : "."));
