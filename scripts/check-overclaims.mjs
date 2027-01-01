// CC-TASK-T1 Part 1: guards against marketing overclaims about SynfraCore
// itself in user-facing files — "most comprehensive", "world's best",
// "#1", "trusted by", "thousands of learners", job/placement/pass
// guarantees, and similar. None of these can be proved today, so none of
// them may be said.
//
// Scans:
//   app/**/*.{ts,tsx}        (except app/api/** — not user-facing text)
//   components/**/*.{ts,tsx}
//   lib/data/**/*.ts
//   public/content/**/overview.md
//
// Ignores code comments (// and /* */ in ts/tsx, <!-- --> in markdown) and
// markdown code (fenced blocks and inline `code`), so "#1 SMP" in a fake
// terminal or "guarantees a row" in a comment never trips it.
//
// The same words are sometimes a plain fact about something else ("the
// world's largest milk producer", "the #1 cause of latency"). Those go in
// ALLOW below: a file plus a snippet of the line, with the reason. A hit
// is allowed only when both match, so a new overclaim in an allow-listed
// file still fails.
//
// LESSON16 (2027-01-01): unsourced growth-rate claims ("grows 8%/year",
// "rising 12% annually", "the market's CAGR") fail anywhere in the same
// ts/tsx files and in EVERY public/content markdown file, not just
// overview.md, unless the same line names a source and a year ("Source:
// NASSCOM, 2025", "according to the BLS (2024)"). Interest-rate arithmetic
// ("10% per annum") has no growth word next to it and is not caught.
//
// LESSON17/18 (2027-01-01): pay figures (₹8L, ₹56K, ₹1Cr, $45K, ₹48,480,
// $45,000) on a line about pay fail unless their block carries the label
// "Approx. … as of <Month> <year>" (owner decision: approximate pay and
// benchmark figures are allowed with a dated label), or the line names a
// pay rule or source with a year. Market-size claims ("₹30L crore
// agriculture sector") need a named, dated source like growth rates.
// Amounts with no pay word (fines, tax limits) are not caught.
//
// Branch-independent: reads only the current working tree.
// Run with: npm run check:overclaims (self-test: --self-test, in memory only)

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();

const PHRASES = [
  { re: /most comprehensive/gi, label: "most comprehensive" },
  { re: /world(?:'|’|&apos;)?s (?:best|largest|biggest|leading|most|top|first|no\.? ?1|number one|#1)/gi, label: "world's best/largest/leading" },
  { re: /india(?:'|’|&apos;)?s (?:best|leading|top|most comprehensive|most trusted|no\.? ?1|number one|#1)/gi, label: "India's best/leading/#1" },
  { re: /(?<![A-Za-z0-9])#1(?![0-9A-Za-z])/g, label: "#1" },
  { re: /\b(?:no\.? ?1|number one) (?:platform|site|website|app|resource|course|choice for learners)/gi, label: "No. 1 platform" },
  { re: /\bbest (?:platform|learning platform|site|website|place to learn|resource)s?\b/gi, label: "best platform" },
  { re: /\btrusted by\b/gi, label: "trusted by" },
  { re: /\b(?:thousands|millions|lakhs|crores|hundreds of thousands) of (?:learners|students|users|engineers|professionals|developers|aspirants|candidates)\b/gi, label: "thousands/millions of learners" },
  { re: /\b100\s?% (?:placement|job|pass|success|selection|guarantee)/gi, label: "100% placement/job/pass" },
  { re: /\b(?:job|placement|pass|selection|rank|success|result)s? guarantee[ds]?\b/gi, label: "job/placement/pass guarantee" },
  { re: /\bguarantee[ds]? (?:a |an |you |your |you a |of )?(?:job|placement|pass|passing|selection|rank|success|result|admission|interview call)s?\b/gi, label: "guaranteed job/placement/pass" },
  // CC-TASK-T1b Fix 2: outcome promises. Nobody can promise an exam result or a job.
  { re: /\bcrack every exam\b/gi, label: "Crack Every Exam" },
  { re: /\bget hired\b/gi, label: "Get Hired" },
  // No page has been reviewed by an independent expert yet (see /about).
  { re: /\bexpert[- ]written\b/gi, label: "Expert-written" },
  { re: /\bguaranteed (?:job|placement|selection|pass|result|rank)s?\b/gi, label: "Guaranteed job" },
  { re: /\b(?:award[- ]winning|industry[- ]leading|world[- ]class|unrivalled|unparalleled)\b/gi, label: "award-winning / industry-leading / world-class" },
];

// Factual uses — not claims about SynfraCore. { file, contains, why }.
const ALLOW = [
  { file: "lib/data/blogPosts.ts", contains: "What to Build to Get Hired", why: "heading in a career-advice blog post about portfolio projects, not a promise by SynfraCore" },
  { file: "lib/data/academies.ts", contains: "The world's leading cloud platform", why: "describes AWS's market position, not SynfraCore" },
  { file: "lib/data/academies.ts", contains: "World's most popular open-source relational database", why: "describes MySQL, not SynfraCore" },
  { file: "lib/data/labs/security.ts", contains: "Trivy is the most comprehensive scanner", why: "compares a security scanner, not SynfraCore" },
  { file: "lib/data/roadmapDetails.ts", contains: "JavaScript remains the #1 most-used language", why: "language-usage ranking, not SynfraCore" },
  { file: "lib/data/practice/sets/ai-at-work-practice.ts", contains: "trusted by over 10,000 businesses", why: "practice question about spotting an unverified claim" },
  { file: "components/tech/LabEnvironment.tsx", contains: "#1 SMP", why: "fake `uname -a` output in the practice terminal" },
  { file: "public/content/databases/mysql/overview.md", contains: "The World's Most Popular Open Source Database", why: "MySQL's own tagline, not SynfraCore" },
  { file: "public/content/infrastructure/mysql/overview.md", contains: "The World's Most Popular Open Source Database", why: "MySQL's own tagline, not SynfraCore" },
  { file: "public/content/databases/postgresql/overview.md", contains: "The World's Most Advanced Open Source Database", why: "PostgreSQL's own tagline, not SynfraCore" },
  { file: "public/content/infrastructure/postgresql/overview.md", contains: "The World's Most Advanced Open Source Database", why: "PostgreSQL's own tagline, not SynfraCore" },
  { file: "public/content/databases/oracle/overview.md", contains: "world's leading enterprise relational database", why: "describes Oracle Database, not SynfraCore" },
  { file: "public/content/infrastructure/mongodb/overview.md", contains: "world's most popular NoSQL database", why: "describes MongoDB, not SynfraCore" },
  { file: "public/content/agriculture/horticulture/overview.md", contains: "world's largest producers of fruits and vegetables", why: "fact about India's horticulture output" },
  { file: "public/content/economics/rbi-monetary-policy/overview.md", contains: "world's largest recipient", why: "fact about remittances to India" },
  { file: "public/content/entrepreneurship/dairy-agri-processing-business/overview.md", contains: "world's largest milk producer", why: "fact about India's dairy output" },
  { file: "public/content/databases/performance-tuning/overview.md", contains: "#1 cause of application latency", why: "ranks a cause of latency, not SynfraCore" },
  { file: "public/content/infrastructure/postgresql/overview.md", contains: "#1 choice for serious backend development", why: "opinion about PostgreSQL, not SynfraCore" },
];

// Growth word within 40 characters before "N% per year", or CAGR next to
// market/industry/sector. A line that names a source with a year passes.
const GROWTH_RE = /\b(?:grow\w*|growth|expand\w*|ris(?:e|es|ing)|increas\w*)\b[^.\n]{0,40}?\d+(?:\.\d+)?\s?%\s?(?:\/\s?(?:year|yr|annum)|per (?:year|annum)|a year|annually|year[- ]on[- ]year|YoY|CAGR)|\b(?:market|industry|sector)\b[^.\n]{0,60}?\bCAGR\b|\bCAGR\b[^.\n]{0,60}?\b(?:market|industry|sector)\b/gi;
// Market size: a crore/billion/trillion amount next to market/industry/
// sector/economy (LESSON18). Same source rule as growth.
const MARKET_RE = /(?:₹|\$|Rs\.?\s?)\s?\d[\d,.]*\s?(?:L\s?crore|lakh crore|crore|billion|trillion|bn|tn)\b[^.\n)(]{0,25}?\b(?:market|industry|sector|economy)\b|\b(?:market|industry|sector)\b[^.\n]{0,40}?(?:₹|\$|Rs\.?\s?)\s?\d[\d,.]*\s?(?:L\s?crore|lakh crore|crore|billion|trillion|bn|tn)\b/gi;
const SOURCED_RE = /\b(?:source[ds]?|according to|as per|per the|reported by)\b[^\n]{0,120}?\b(?:19|20)\d{2}\b/i;
export function growthClaims(text) {
  const out = [];
  text.split("\n").forEach((line, i) => {
    if (SOURCED_RE.test(line)) return;
    for (const m of line.matchAll(GROWTH_RE)) out.push({ line: i + 1, match: m[0], kind: "growth rate" });
    for (const m of line.matchAll(MARKET_RE)) out.push({ line: i + 1, match: m[0], kind: "market size" });
  });
  return out;
}

// Pay figures (LESSON17, relaxed LESSON18 by owner decision 2027-01-01):
// shorthand (₹8L, ₹56K, ₹1Cr, $45K) or full amounts (₹48,480, $45,000) on
// a line about pay. One passes when (a) its block — the fenced code block
// or blank-line paragraph it sits in — carries the label "Approx. … as of
// <Month> <year>", (b) the line names a pay rule with a year (Pay
// Commission, CPC, SNJPC, PRC, Bipartite Settlement, notification,
// Regulations, Rules, Act), or (c) the line names a source with a year.
const SALARY_FIG_RE = /₹\s?\d+(?:[.,]\d+)?\s?(?:L|K|Cr)\b(?!\s?crore)|\$\s?\d+(?:\.\d+)?\s?K\b|[₹$]\s?\d{1,3}(?:,\d{2,3})+(?=\s?(?:\+|[-–—]|to\b)\s?(?:[₹$]|\/|month|mo\b|per\b|$))|(?<=(?:[-–—]|to)\s?)[₹$]\s?\d{1,3}(?:,\d{2,3})+/g;
const PAY_WORD_RE = /\b(?:salary|salaries|CTC|stipend|package|compensation|earn\w*|wages?|basic pay|emoluments|pay scale|pay level)\b|\/mo\b|per month|\bLPA\b|^\s*SALARY\b/i;
export const APPROX_LABEL_RE = /\bApprox\.[^\n]{0,60}?\bas of (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (?:19|20)\d{2}\b/;
const PAY_RULE_RE = /\b(?:Pay Commission|CPC|SNJPC|PRC|Bipartite Settlement|notification|Regulations?|Rules|Act)\b[^\n]{0,80}?\b(?:19|20)\d{2}\b/i;
// Blocks: a fenced code block is one block; otherwise blank lines split.
function blocksOf(text) {
  const lines = text.split("\n"), out = [];
  let cur = [], start = 0, fence = false;
  const flush = (i) => { if (cur.length) out.push({ start, lines: cur }); cur = []; start = i + 1; };
  lines.forEach((l, i) => {
    const isFence = /^\s*(```|~~~)/.test(l);
    if (!fence && isFence) { flush(i - 1); start = i; cur.push(l); fence = true; return; }
    if (fence) { cur.push(l); if (isFence && cur.length > 1) { fence = false; flush(i); } return; }
    if (l.trim() === "") { flush(i); return; }
    if (!cur.length) start = i;
    cur.push(l);
  });
  flush(lines.length);
  return out;
}
export function salaryClaims(text) {
  const out = [];
  for (const b of blocksOf(text)) {
    if (APPROX_LABEL_RE.test(b.lines.join("\n"))) continue;
    b.lines.forEach((line, k) => {
      if (!PAY_WORD_RE.test(line) || SOURCED_RE.test(line) || PAY_RULE_RE.test(line)) return;
      for (const m of line.matchAll(SALARY_FIG_RE)) out.push({ line: b.start + k + 1, match: m[0] });
    });
  }
  return out;
}

if (process.argv.includes("--self-test")) {
  const L = "Approx. ranges as of Jan 2027; varies by city, company and experience.";
  const cases = [
    ["India's healthcare outsourcing industry grows 8%/year", 1],
    ["US healthcare outsourcing grows 8%/year.", 1],
    ["The market is rising 12.5% annually", 1],
    ["Demand increased by 20% year-on-year", 1],
    ["The analytics market will see a 25% CAGR", 1],
    ["Growth of 9% per year (Source: NASSCOM, 2025)", 0],
    ["Rs 10,000 at 10% per year for 3 years", 0],
    ["R = 10% per annum.", 0],
    ["At age 60 (@12% CAGR): 2.89 crore", 0],
    ["India's ₹30L crore agriculture sector", 1],
    ["the $250 billion IT industry", 1],
    ["growth of 8%/year\n" + L, 1],
    ["the ₹30L crore agriculture sector (Source: MoSPI, 2025)", 0],
  ];
  const salaryCases = [
    ['salary: "₹8L–₹35L", demand: "Very High"', 2],
    ["Medical coder salary ₹3L–₹12L (India) | $45K–$85K (remote)", 4],
    ["Stipend ₹56K–₹2.5L/mo + perks", 2],
    ["Freshers earn about ₹1Cr+ at top firms", 1],
    ["SALARY: $40,000-$65,000 entry", 2],
    ["Salary after selection: ₹60,000+/month", 1],
    ["Median salary ₹6L (Source: AmbitionBox, 2026)", 0],
    ["Tax deduction up to ₹1.5L under 80C", 0],
    ["India's ₹30L crore agriculture sector", 0],
    ["False Claims Act: $10K-$50K per false claim", 0],
    ["```\nSALARY: $45,000-$67,000 certified\nNOTE: " + L + "\n```", 0],
    ['const PAY_LABEL = "' + L + '";\nconst X = [\n  { salary: "₹4L–₹30L" },\n];', 0],
    ["NOTE: " + L + "\n\nSALARY: $45,000-$67,000", 2],
    ["Salaries: ₹25,000, ₹38,000, ₹1,20,000 (mean vs median example)", 0],
    ["₹29,610 crore outlay) scheme specifically for this sector", 0],
    ["SALARY: $45,000-$60,000 (Approx. ranges, no date)", 2],
    ["Basic pay ₹48,480/month (12th Bipartite Settlement, 2024)", 0],
    ["Starting basic pay ₹77,840 (SNJPC, implemented 2023)", 0],
  ];
  let bad = 0;
  for (const [t, want] of cases) { const got = growthClaims(t).length; if (got !== want) { bad++; console.log(`  FAIL: "${t}" — ${got} hit(s), want ${want}`); } }
  for (const [t, want] of salaryCases) { const got = salaryClaims(t).length; if (got !== want) { bad++; console.log(`  FAIL: "${t}" — ${got} hit(s), want ${want}`); } }
  const n = cases.length + salaryCases.length;
  console.log(bad ? `check:overclaims self-test — ${bad} failed` : `check:overclaims self-test — ${n} cases passed.`);
  process.exit(bad ? 1 : 0);
}

const allowUsed = new Set();

function walk(dir, test, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p, test, out);
    else if (test(p)) out.push(p);
  }
  return out;
}

// Replace a matched span with spaces, keeping newlines, so line numbers
// reported later still match the real file.
const blank = (m) => m.replace(/[^\n]/g, " ");

function stripTsComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    // `//` only when it starts a comment: at line start or after
    // whitespace/punctuation — never the `//` inside "https://".
    .replace(/(^|[\s;,{}()\[\]])\/\/[^\n]*/g, (m, lead) => lead + blank(m.slice(lead.length)));
}

function stripMdCode(src) {
  return src
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, blank)
    .replace(/`[^`\n]*`/g, blank);
}

const rel = (p) => relative(ROOT, p).replace(/\\/g, "/");
const isTs = (p) => /\.(ts|tsx)$/.test(p);

const files = [
  ...walk(join(ROOT, "app"), (p) => isTs(p) && !rel(p).startsWith("app/api/")),
  ...walk(join(ROOT, "components"), isTs),
  ...walk(join(ROOT, "lib/data"), isTs),
  ...walk(join(ROOT, "public/content"), (p) => /[\\/]overview\.md$/.test(p)),
];

const failures = [];
let allowedHits = 0;

for (const filePath of files) {
  const relPath = rel(filePath);
  const raw = readFileSync(filePath, "utf8");
  const text = relPath.endsWith(".md") ? stripMdCode(raw) : stripTsComments(raw);
  const lines = text.split("\n");

  for (const { re, label } of PHRASES) {
    for (const m of text.matchAll(re)) {
      const idx = m.index ?? 0;
      const lineNo = text.slice(0, idx).split("\n").length;
      const line = lines[lineNo - 1] ?? "";
      const allow = ALLOW.find((a) => a.file === relPath && line.includes(a.contains));
      if (allow) {
        allowUsed.add(allow);
        allowedHits++;
        continue;
      }
      const start = Math.max(0, idx - 50);
      const snippet = text.slice(start, idx + m[0].length + 50).replace(/\s+/g, " ").trim();
      failures.push(`${relPath}:${lineNo}: "${m[0]}" (${label}) — …${snippet}…`);
    }
  }
}

// Pay figures that are made-up worked-example data, not claims about real
// pay. { file, contains, why } — a hit passes only when both match.
const PAY_ALLOW = [
  { file: "public/content/data/statistics/fundamentals.md", contains: "If six people in a room earn", why: "made-up numbers in a mean-vs-median example" },
  { file: "public/content/data/statistics/fundamentals.md", contains: "Worked example (same salary data)", why: "made-up numbers in a mean-vs-median example" },
];
const payAllowUsed = new Set();

// LESSON16-18: growth-rate and market-size claims need a named, dated
// source on the line; pay figures need the dated "Approx." label in their
// block, a pay rule with a year, or a source. Markdown is scanned with its
// fenced blocks kept (they hold this content's salary/benchmark boxes);
// only HTML comments and inline code are blanked.
const growthFiles = [
  ...files.filter((p) => isTs(p)),
  ...walk(join(ROOT, "public/content"), (p) => p.endsWith(".md")),
];
for (const filePath of growthFiles) {
  const relPath = rel(filePath);
  const raw = readFileSync(filePath, "utf8");
  const text = relPath.endsWith(".md") ? raw.replace(/<!--[\s\S]*?-->/g, blank).replace(/`[^`\n]*`/g, blank) : stripTsComments(raw);
  for (const h of growthClaims(text)) failures.push(`${relPath}:${h.line}: "${h.match}" (${h.kind} with no named, dated source on the line)`);
  const lines = text.split("\n");
  for (const h of salaryClaims(text)) {
    const allow = PAY_ALLOW.find((a) => a.file === relPath && (lines[h.line - 1] ?? "").includes(a.contains));
    if (allow) { payAllowUsed.add(allow); continue; }
    failures.push(`${relPath}:${h.line}: "${h.match}" (pay figure with no "Approx. … as of <Month> <year>" label in its block, no pay rule + year, no source)`);
  }
}

// CC-TASK-P1 Part 4: pricing wording. About and Terms may say that
// everything is free only together with the launch-period sentence —
// some papers are marked Premium, and they are free only for now. Saying
// "everything is free" on its own would promise more than is true.
// (The wording itself lives in the two pages; lib/billing/config.ts holds
// the matching labels.)
const PRICING_PAGES = ["app/about/page.tsx", "app/terms/page.tsx"];
const SAYS_ALL_FREE = /\beverything\b[^.]{0,40}\bis free\b/i;
const LAUNCH_SENTENCE = "free for signed-in users during our launch period and may need a paid plan later";
for (const relPath of PRICING_PAGES) {
  const abs = join(ROOT, relPath);
  if (!existsSync(abs)) { failures.push(`${relPath}: file is missing (pricing-wording check).`); continue; }
  const text = stripTsComments(readFileSync(abs, "utf8")).replace(/&apos;|’/g, "'").replace(/\s+/g, " ");
  const allFree = SAYS_ALL_FREE.exec(text);
  if (allFree && !text.includes(LAUNCH_SENTENCE)) {
    failures.push(`${relPath}: says "${allFree[0]}" without the launch-period sentence ("They're ${LAUNCH_SENTENCE}."). Premium papers exist — say so next to it.`);
  }
}

// A stale allow-list entry hides nothing today but would silently allow a
// future overclaim on a line that happens to contain the same words.
const stale = [...ALLOW.filter((a) => !allowUsed.has(a)), ...PAY_ALLOW.filter((a) => !payAllowUsed.has(a))];

if (failures.length > 0 || stale.length > 0) {
  if (failures.length > 0) {
    console.error(`check:overclaims — FAIL: ${failures.length} overclaim phrase(s) in user-facing files:\n`);
    for (const f of failures) console.error(`  - ${f}`);
    console.error("\nRewrite the claim so it is true and checkable. If it is a plain fact about something other than SynfraCore, add it to ALLOW in scripts/check-overclaims.mjs with a reason.\n");
  }
  if (stale.length > 0) {
    console.error(`check:overclaims — FAIL: ${stale.length} allow-list entr${stale.length === 1 ? "y" : "ies"} no longer match anything (remove them):\n`);
    for (const a of stale) console.error(`  - ${a.file}: "${a.contains}"`);
    console.error("");
  }
  process.exit(1);
}

console.log(`check:overclaims — ${files.length} user-facing file(s) scanned, ${allowedHits} allow-listed factual use(s), 0 overclaims. Pass.`);
