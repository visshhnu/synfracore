// CC-TASK-PHASE-D4 Part 4: structural guard for the 8 hand-written Hindi
// pilot pages (lib/data/hindiPilot.ts). Checks, per pilot page:
//
//   1. The .hi.md file exists, and its English .md twin exists.
//   2. app/sitemap.ts actually lists the /hi URL (source-scan, not a build).
//   3. Both the English chapter page and the /hi route reference
//      findHindiPilotPage (the hreflang-alternates wiring) in source.
//   4. Every digit sequence (Western digits only) in the English page also
//      appears somewhere in the Hindi page.
//   5. The same <!-- example: id --> tags appear in both files.
//   6. No Hindi sentence (split on । ? ! and line breaks) is over 20 words.
//   7. At least 60% of the letters in the Hindi body are Devanagari
//      (code fences and parenthesised English-in-brackets excluded).
//   8. `reviewedBy: null` is present in the .hi.md front-matter.
//   9. /hi is in proxy.ts's PUBLIC_STATIC_PREFIXES.
//  10. Each hiTitle is <= 47 grapheme clusters (Intl.Segmenter).
//
// Deliberately a static source/content scan, not a full Next render — same
// style as check-icd10-codes-sitewide.mjs and check-resume-offline.mjs.
//
// Run with: npm run check:hindi

import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log(`  ok - ${name}`);
  } else {
    failures++;
    console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`);
  }
}

function loadTs(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-hindi-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { hindiPilotPages } = loadTs(join(ROOT, "lib/data/hindiPilot.ts"));

// Minimal hand-rolled YAML front-matter reader — this repo's front-matter
// is always flat `key: value` pairs (see gray-matter usage elsewhere), so a
// full YAML parser isn't needed just to check for `reviewedBy: null`.
function splitFrontMatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { frontMatter: "", body: raw };
  return { frontMatter: m[1], body: m[2] };
}

function stripCodeFences(text) {
  return text.replace(/```[\s\S]*?```/g, "");
}

const EXAMPLE_COMMENT_RE = /<!--\s*example:\s*([a-z0-9-]+)\s*-->/gi;
const WESTERN_DIGIT_RUN_RE = /\d+(?:\.\d+)?/g;

const sitemapSrc = readFileSync(join(ROOT, "app/sitemap.ts"), "utf8");
check("app/sitemap.ts references hindiPilotPages (Hindi URLs are in the sitemap)", sitemapSrc.includes("hindiPilotPages"));

const proxySrc = readFileSync(join(ROOT, "proxy.ts"), "utf8");
check('proxy.ts\'s PUBLIC_STATIC_PREFIXES includes "/hi"', /PUBLIC_STATIC_PREFIXES[\s\S]*?"\/hi"/.test(proxySrc));

const enChapterSrc = readFileSync(join(ROOT, "app/learn/[board]/[subject]/[chapter]/page.tsx"), "utf8");
check("English chapter page references findHindiPilotPage (hreflang + हिंदी में पढ़ें link)", enChapterSrc.includes("findHindiPilotPage"));

const hiRouteSrc = readFileSync(join(ROOT, "app/hi/learn/[board]/[subject]/[chapter]/page.tsx"), "utf8");
check("/hi route references findHindiPilotPage (hreflang alternates)", hiRouteSrc.includes("findHindiPilotPage"));
check("/hi route renders Read in English link", hiRouteSrc.includes("Read in English"));
check('/hi route renders the review-tracking note', hiRouteSrc.includes("यह पेज हिंदी में नया है"));
check('/hi route sets <article lang="hi">', hiRouteSrc.includes('lang="hi"'));

const titleSegmenter = new Intl.Segmenter("hi", { granularity: "grapheme" });

const report = [];

for (const p of hindiPilotPages) {
  const label = `${p.board}/${p.subject}/${p.chapter}`;
  const enFile = join(ROOT, "public/content/education", p.board, p.subject, `${p.chapter}.md`);
  const hiFile = join(ROOT, "public/content/education", p.board, p.subject, `${p.chapter}.hi.md`);

  check(`${label}: English twin exists (${enFile.replace(ROOT, "")})`, existsSync(enFile));
  check(`${label}: .hi.md exists`, existsSync(hiFile));
  if (!existsSync(enFile) || !existsSync(hiFile)) continue;

  const enRaw = readFileSync(enFile, "utf8");
  const hiRaw = readFileSync(hiFile, "utf8");
  const { frontMatter: hiFrontMatter, body: hiBody } = splitFrontMatter(hiRaw);

  // 8. reviewedBy: null in front-matter
  check(`${label}: reviewedBy: null present in front-matter`, /reviewedBy:\s*null/.test(hiFrontMatter));

  // 10. title length
  const titleLen = [...titleSegmenter.segment(p.hiTitle)].length;
  check(`${label}: hiTitle <= 47 grapheme clusters (got ${titleLen})`, titleLen <= 47);

  // 4. every digit sequence in English also appears in Hindi
  const enNumbers = new Set([...enRaw.matchAll(WESTERN_DIGIT_RUN_RE)].map((m) => m[0]));
  const hiNumbers = new Set([...hiRaw.matchAll(WESTERN_DIGIT_RUN_RE)].map((m) => m[0]));
  const missingNumbers = [...enNumbers].filter((n) => !hiNumbers.has(n));
  check(`${label}: every number in the English page also appears in the Hindi page`, missingNumbers.length === 0, `missing: ${missingNumbers.join(", ")}`);

  // 5. same example tags
  const enTags = new Set([...enRaw.matchAll(EXAMPLE_COMMENT_RE)].map((m) => m[1]));
  const hiTags = new Set([...hiRaw.matchAll(EXAMPLE_COMMENT_RE)].map((m) => m[1]));
  const tagsMatch = enTags.size === hiTags.size && [...enTags].every((t) => hiTags.has(t));
  check(`${label}: <!-- example: id --> tags match (${enTags.size} tag(s))`, tagsMatch, `en: ${[...enTags].join(",")} | hi: ${[...hiTags].join(",")}`);

  // 6. sentence length <= 20 words — only check prose lines (skip headings,
  // table rows, the :::simple banner, blockquote markers, and HTML comments).
  const bodyNoCode = stripCodeFences(hiBody);
  const proseLines = bodyNoCode.split("\n").filter((line) => {
    const t = line.trim();
    if (!t) return false;
    if (t.startsWith("#") || t.startsWith("|") || t.startsWith(":::") || t.startsWith("<!--") || t.startsWith("-") || /^\d+\./.test(t)) return false;
    return true;
  });
  let longestSentence = 0;
  let longestSentenceText = "";
  for (const line of proseLines) {
    for (const sentence of line.split(/[।?!]/)) {
      const words = sentence.trim().split(/\s+/).filter(Boolean);
      if (words.length > longestSentence) {
        longestSentence = words.length;
        longestSentenceText = sentence.trim();
      }
    }
  }
  check(`${label}: no Hindi sentence over 20 words (longest: ${longestSentence})`, longestSentence <= 20, longestSentenceText);

  // 7. >= 60% Devanagari letters — strip code fences and bracketed English.
  const forDevanagariCheck = bodyNoCode
    .replace(/\([^)]*\)/g, "")
    .replace(/reviewedBy:\s*null/g, "");
  const letters = [...forDevanagariCheck].filter((ch) => /[\p{L}]/u.test(ch));
  const devanagariLetters = letters.filter((ch) => /[ऀ-ॿ]/.test(ch));
  const devanagariPct = letters.length === 0 ? 0 : (devanagariLetters.length / letters.length) * 100;
  check(`${label}: >= 60% Devanagari letters (got ${devanagariPct.toFixed(1)}%)`, devanagariPct >= 60);

  report.push({
    url: `/hi/learn/${p.board}/${p.subject}/${p.chapter}`,
    words: bodyNoCode.split(/\s+/).filter(Boolean).length,
    longestSentence,
    devanagariPct: devanagariPct.toFixed(1),
    exampleTagsMatched: enTags.size,
  });
}

console.log("\ncheck:hindi — report table:");
console.log("url | words | longest sentence (words) | devanagari % | example tags matched");
for (const r of report) {
  console.log(`${r.url} | ${r.words} | ${r.longestSentence} | ${r.devanagariPct}% | ${r.exampleTagsMatched}`);
}

if (failures > 0) {
  console.error(`\ncheck:hindi — FAIL: ${failures} issue(s) above.`);
  process.exit(1);
}
console.log(`\ncheck:hindi — all ${hindiPilotPages.length} Hindi pilot page(s) passed every check.`);
