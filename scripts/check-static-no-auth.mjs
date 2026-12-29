// G0 guard — protects the Workers CPU fix (2026-11-25). Every route under
// a PUBLIC_STATIC_PREFIXES entry in proxy.ts (and the homepage, and the
// root layout every page shares) must stay static: none of its files, and
// none of the local modules they import (followed transitively), may
// import a request-time API:
//   auth / currentUser   from "@clerk/nextjs/server"
//   headers / cookies    from "next/headers"
// Client components reach the account through Clerk's client useAuth() and
// POST /api/progress instead (lib/progress/useSaveProgress.ts).
// Fails with the import chain that leads to the offending file.
// Also (PREP13): every file type served from public/downloads/ must be
// excluded by proxy.ts's config.matcher, so a download never runs Clerk
// (e.g. /downloads/prep/soc/auth.log), while pages still go through it.
// Run with: npm run check:static-no-auth

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = process.cwd();
const rel = (p) => relative(ROOT, p).replace(/\\/g, "/");

function readPrefixes() {
  const src = readFileSync(join(ROOT, "proxy.ts"), "utf8");
  const m = src.match(/const PUBLIC_STATIC_PREFIXES\s*=\s*\[([\s\S]*?)\];/);
  if (!m) throw new Error("PUBLIC_STATIC_PREFIXES not found in proxy.ts");
  return [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?|mjs)$/.test(name)) out.push(p);
  }
  return out;
}

const EXTS = [".ts", ".tsx", ".js", ".jsx", ".mjs", "/index.ts", "/index.tsx", "/index.js"];
function resolveLocal(spec, fromFile) {
  let base;
  if (spec.startsWith("@/")) base = join(ROOT, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(fromFile), spec);
  else return null;
  if (existsSync(base) && statSync(base).isFile()) return base;
  for (const e of EXTS) if (existsSync(base + e)) return base + e;
  return null;
}

// Anchored at the start of a line, and the clause may not contain ";" or a
// quote: otherwise a lazy match starting at "export function ..." runs on to
// the NEXT `from "..."` and swallows the real import (a bug the negative test
// in the G0 task caught).
const IMPORT_RE = /^[ \t]*(?:import|export)\s+(?:type\s+)?([^;'"`]*?)\s+from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|require\(\s*["']([^"']+)["']\s*\)/gm;
const FORBIDDEN = {
  "@clerk/nextjs/server": ["auth", "currentUser"],
  "next/headers": ["headers", "cookies"],
};

function violations(src) {
  const found = [];
  for (const m of src.matchAll(IMPORT_RE)) {
    const clause = m[1] ?? "";
    const spec = m[2] ?? m[3] ?? m[4];
    const names = FORBIDDEN[spec];
    if (!names) continue;
    if (/^(import|export)\s+type\s/.test(m[0].trim())) continue; // type-only import
    if (!m[1]) { found.push(`dynamic import of ${spec}`); continue; }
    if (/\*\s+as\s+/.test(clause)) { found.push(`import * from ${spec}`); continue; }
    const braces = clause.match(/\{([\s\S]*)\}/);
    for (const part of (braces ? braces[1] : "").split(",")) {
      const name = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0];
      if (names.includes(name) && !/^type\s/.test(part.trim())) found.push(`${name} from ${spec}`);
    }
  }
  return found;
}

const prefixes = readPrefixes();
const entries = [join(ROOT, "app/page.tsx"), join(ROOT, "app/layout.tsx")];
for (const p of prefixes) {
  const dir = join(ROOT, "app", p.replace(/^\//, ""));
  if (existsSync(dir) && statSync(dir).isDirectory()) entries.push(...walk(dir));
}

const seen = new Map(); // file -> parent (for the chain)
const queue = [];
for (const e of entries) if (existsSync(e) && !seen.has(e)) { seen.set(e, null); queue.push(e); }

const problems = [];
while (queue.length) {
  const file = queue.shift();
  const src = readFileSync(file, "utf8");
  for (const v of violations(src)) {
    const chain = [];
    for (let f = file; f; f = seen.get(f)) chain.unshift(rel(f));
    problems.push(`${v}\n      chain: ${chain.join(" -> ")}`);
  }
  for (const m of src.matchAll(IMPORT_RE)) {
    if (/^(import|export)\s+type\s/.test(m[0].trim())) continue;
    const spec = m[2] ?? m[3] ?? m[4];
    const target = resolveLocal(spec, file);
    if (target && !seen.has(target)) { seen.set(target, file); queue.push(target); }
  }
}

// ---- matcher check: downloads skip the proxy (and so skip Clerk) ----
function readMatcher() {
  const src = readFileSync(join(ROOT, "proxy.ts"), "utf8");
  const m = src.match(/matcher:\s*\[\s*"((?:[^"\\]|\\.)*)"/);
  if (!m) throw new Error("config.matcher not found in proxy.ts");
  // Next.js anchors each matcher source; unescape the TS string literal.
  return new RegExp("^" + JSON.parse('"' + m[1] + '"') + "$");
}
const matcher = readMatcher();
const runsProxy = (path) => matcher.test(path);
const walkAll = (dir, out = []) => { for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) walkAll(p, out); else out.push(p); } return out; };
const downloads = walkAll(join(ROOT, "public", "downloads")).map((f) => "/" + rel(f).replace(/^public\//, ""));
const matcherProblems = [];
for (const d of downloads) if (runsProxy(d)) matcherProblems.push(`download reaches the proxy/Clerk: ${d}`);
const mustSkip = ["/downloads/prep/soc/auth.log", "/downloads/prep/soc/k8s_audit.jsonl", "/downloads/prep/soc/beacon.pcap", "/downloads/prep/soc/cloudtrail.json", "/downloads/prep/data-engineer/clickstream.jsonl", "/downloads/prep/data-engineer/synframart_dbt.zip", "/downloads/prep/ai-engineer/helpdesk_mcp_server.py", "/downloads/prep/qa-automation/server.mjs", "/downloads/prep/qa-automation/pricing.mjs", "/downloads/prep/qa-automation/playwright.config.ts", "/downloads/prep/qa-automation/qa-ci-workflow.yml"];
const mustRun = ["/", "/prep/soc", "/dashboard", "/question-bank/aws-saa"];
for (const p of mustSkip) if (runsProxy(p)) matcherProblems.push(`must skip the proxy but does not: ${p}`);
for (const p of mustRun) if (!runsProxy(p)) matcherProblems.push(`must run the proxy but skips it: ${p}`);
console.log(`check:static-no-auth — matcher: ${downloads.length} files under public/downloads + ${mustSkip.length} fixed downloads skip the proxy; ${mustRun.length} pages still run it.`);
problems.push(...matcherProblems);

console.log(`check:static-no-auth — ${prefixes.length} public static prefixes + "/" + root layout, ${seen.size} files scanned (entries + local imports).`);
if (problems.length) {
  console.error(`\nFAIL — ${problems.length} request-time import(s) reachable from a public static route:`);
  for (const p of problems) console.error(`  - ${p}`);
  console.error("\nA public static page must not call auth()/currentUser()/headers()/cookies() (Workers CPU limit). Use Clerk's client useAuth() and an /api route instead.");
  process.exit(1);
}
console.log("check:static-no-auth — no auth/currentUser/headers/cookies import reachable. Pass.");
