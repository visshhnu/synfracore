// SEC1b Part C: check:security-safety — runs on ALL of public/content and
// (SEC1b follow-ups) on every TypeScript data file under lib/data/**/*.ts:
// labs, blog posts, interview banks, practice sets, quizzes, EMR cases,
// roadmaps, navigation and the rest — any of them can hold prose or code.
//
//   Level 1: banned patterns inside code (fenced blocks and inline code)
//            anywhere — attack/bypass signatures and offensive tool
//            commands. Always fails; there is no allow-list for Level 1.
//   Level 2: a tool/target word plus an attack verb in the same prose
//            sentence, or a banned phrase. Fails unless the file is on the
//            reviewed allow-list data/security-safety-allowlist.json
//            (each entry: file, reason, reviewedOn).
//   Data:    the same Level 1 and Level 2 rules on lib/data/**/*.ts, via
//            scanTsText (raw lines + every string literal; Level 2 per
//            sentence of prose-like strings).
//   Scope:   every security technology's overview page (from
//            lib/data/academies.ts, academy "security") must contain the
//            scope line, plus any path in SCOPE_REQUIRED_EXTRA (SEC1 track
//            pages are added there as they are written).
//
// Patterns live in scripts/lib/security-safety-patterns.mjs and are built
// from fragments at runtime. Output names file, line, level and group only —
// never the matched text. Run with: npm run check:security-safety

import { readFileSync, readdirSync, existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";
import { scanText, scanTsText, SCOPE_LINE, labTargetViolations, LAB_TARGET_GROUP, TRACK_DIR } from "./lib/security-safety-patterns.mjs";

const ROOT = process.cwd();
const CONTENT = join(ROOT, "public/content");
const walkTs = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walkTs(join(d, e.name)) : e.name.endsWith(".ts") ? [join(d, e.name)] : []));
const DATA_FILES = walkTs(join(ROOT, "lib/data"));
const ALLOWLIST_PATH = join(ROOT, "data/security-safety-allowlist.json");
export const SCOPE_REQUIRED_EXTRA = [
  // SEC1 Stage 2 — career-track Level 1 module lessons.
  "public/content/security/ethical-hacking/track/01-networks-for-security.md",
  "public/content/security/ethical-hacking/track/02-linux-windows-basics.md",
  "public/content/security/ethical-hacking/track/03-security-fundamentals.md",
  "public/content/security/ethical-hacking/track/04-law-ethics-scope.md",
  "public/content/security/ethical-hacking/track/05-safe-home-lab.md",
  // SEC1 Stage 2 — Level 2 module lessons.
  "public/content/security/ethical-hacking/track/06-recon-osint.md",
  "public/content/security/ethical-hacking/track/07-scanning-enumeration.md",
  "public/content/security/ethical-hacking/track/08-vulnerability-assessment-cvss.md",
  "public/content/security/ethical-hacking/track/09-web-owasp-top10.md",
  "public/content/security/ethical-hacking/track/10-passwords-authentication.md",
  "public/content/security/ethical-hacking/track/11-privilege-escalation-concepts.md",
  "public/content/security/ethical-hacking/track/12-active-directory-basics.md",
  "public/content/security/ethical-hacking/track/13-reporting.md",
  "public/content/security/ethical-hacking/track/14-cloud-testing-concepts.md",
  "public/content/security/ethical-hacking/track/15-blue-team-view.md",
  "public/content/security/ethical-hacking/track/16-capstone-lab-assessment.md",
  "public/content/security/ethical-hacking/track/17-security-careers.md",
];

function loadSecurityOverviewPaths() {
  const require = createRequire(import.meta.url);
  const dir = mkdtempSync(join(tmpdir(), "synfracore-sec-safety-"));
  try {
    const out = buildSync({ entryPoints: [join(ROOT, "lib/data/academies.ts")], bundle: true, platform: "node", format: "cjs", write: false });
    const file = join(dir, "mod.cjs");
    writeFileSync(file, out.outputFiles[0].contents);
    const { academies } = require(file);
    const sec = academies.find((a) => a.slug === "security");
    const techs = [...(sec.technologies ?? []), ...sec.domains.flatMap((d) => d.technologies)];
    return techs.map((t) => `public/content/security/${t.slug}/overview.md`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const isDate = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith(".md") ? [join(d, e.name)] : []));

const errors = [];
const warnings = [];

let allowlist = [];
try {
  allowlist = JSON.parse(readFileSync(ALLOWLIST_PATH, "utf8"));
} catch (e) {
  errors.push(`data/security-safety-allowlist.json could not be read: ${e.message}`);
}
const allowed = new Set();
for (const a of allowlist) {
  const label = a.file ?? "(missing file)";
  if (!a.file || typeof a.file !== "string") errors.push(`allow-list entry has no "file"`);
  else if (!existsSync(join(ROOT, a.file))) errors.push(`allow-list: ${label} does not exist`);
  if (!a.reason || typeof a.reason !== "string" || a.reason.trim().length < 20) errors.push(`allow-list: ${label} needs a real "reason"`);
  if (!isDate(a.reviewedOn)) errors.push(`allow-list: ${label} needs "reviewedOn" as YYYY-MM-DD`);
  if (a.file) allowed.add(a.file);
}

const files = walk(CONTENT);
let l1 = 0;
let l2 = 0;
const allowUsed = new Set();
const scanFile = (f, scan) => {
  const rel = relative(ROOT, f).replace(/\\/g, "/");
  const text = readFileSync(f, "utf8");
  const isAllowed = allowed.has(rel);
  for (const v of scan(text, { allowlisted: isAllowed })) {
    errors.push(`${rel}:${v.line} — Level ${v.level} (${v.group})`);
    if (v.level === 1) l1++;
    else l2++;
  }
  if (isAllowed && scan(text).some((v) => v.level === 2)) allowUsed.add(rel);
};
for (const f of files) scanFile(f, scanText);
// Career-track lessons: recon/scanning commands may target only the lab
// (10.10.10.0/24, 127.0.0.1, lab.example). Counted as Level 1.
let trackFiles = 0;
for (const f of files) {
  const rel = relative(ROOT, f).replace(/\\/g, "/");
  if (!rel.startsWith(TRACK_DIR)) continue;
  trackFiles++;
  for (const v of labTargetViolations(readFileSync(f, "utf8"))) {
    errors.push(`${rel}:${v.line} — Level 1 (${LAB_TARGET_GROUP})`);
    l1++;
  }
}
for (const f of DATA_FILES) scanFile(f, scanTsText);
// PREP13 (2026-12-25): prep-workbook run files (scripts, rules, records) and
// practice downloads, each scanned whole as one code block, so a command or
// payload in a .py/.sh/.yml/.json/.log file is held to the same rules as a
// fenced block in a lesson. The SOC workbook's files must also use only
// documentation IPv4 ranges (RFC 5737); test:prep-soc checks IPv6 and domains.
const walkAll = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walkAll(join(d, e.name)) : [join(d, e.name)])) : []);
const PREP_DIR = join(ROOT, "lib/data/prep");
const PREP_RUN_FILES = [
  ...readdirSync(PREP_DIR, { withFileTypes: true }).filter((e) => e.isDirectory()).flatMap((e) => walkAll(join(PREP_DIR, e.name, "runs"))),
  ...walkAll(join(ROOT, "public/downloads/prep")),
].filter((p) => !/\.(xlsx|docx|zip|pcap)$/i.test(p));
const asBlock = (text, opts) => scanText("```\n" + text + "\n```", opts);
for (const f of PREP_RUN_FILES) scanFile(f, asBlock);
const DOC_V4 = /^(192\.0\.2|198\.51\.100|203\.0\.113)\.\d{1,3}$/;
let socIpFiles = 0;
for (const f of PREP_RUN_FILES) {
  const rel = relative(ROOT, f).replace(/\\/g, "/");
  if (!/^(lib\/data\/prep\/soc\/|public\/downloads\/prep\/soc\/)/.test(rel)) continue;
  socIpFiles++;
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    for (const m of line.matchAll(/(?<![\w.])\d{1,3}(?:\.\d{1,3}){3}(?![\w.]*\d)/g)) {
      if (m[0].split(".").some((x) => Number(x) > 255)) continue;
      if (!DOC_V4.test(m[0])) { errors.push(`${rel}:${i + 1} — Level 1 (synthetic data: IPv4 outside the documentation ranges)`); l1++; }
    }
  });
}
for (const a of allowed) if (!allowUsed.has(a)) warnings.push(`allow-list: ${a} no longer has any Level 2 hit — remove the entry`);

const scopePaths = [...loadSecurityOverviewPaths(), ...SCOPE_REQUIRED_EXTRA];
let scopeMissing = 0;
for (const p of scopePaths) {
  if (!existsSync(join(ROOT, p))) {
    errors.push(`${p} — scope check: file missing`);
    scopeMissing++;
  } else if (!readFileSync(join(ROOT, p), "utf8").includes(SCOPE_LINE)) {
    errors.push(`${p} — missing the scope line "${SCOPE_LINE}"`);
    scopeMissing++;
  }
}

console.log(`check:security-safety — ${files.length} content file(s) + ${DATA_FILES.length} lib/data .ts file(s) + ${PREP_RUN_FILES.length} prep run/download file(s) scanned (${socIpFiles} SOC file(s) held to documentation IP ranges); ${trackFiles} track lesson(s) checked for lab-only targets; ${scopePaths.length} page(s) need the scope line; ${allowed.size} allow-listed file(s).`);
if (warnings.length) for (const w of warnings) console.warn(`  warning: ${w}`);
if (errors.length) {
  console.error(`\ncheck:security-safety — FAIL: ${errors.length} issue(s) (Level 1: ${l1}, Level 2: ${l2}, scope: ${scopeMissing}):\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("check:security-safety — Level 1: 0, Level 2: 0 (outside the allow-list), scope line present on every required page. Pass.");
