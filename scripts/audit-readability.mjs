// PE-0: Plain-English readability audit (analysis only — never edits content).
//
// Scans every lesson markdown file under public/content/**/*.md (the
// interview-bank data lives in lib/data/interview-bank/*.ts, so it's
// outside this glob already — Part I covered that content separately).
// For each file it strips non-prose noise (fenced code blocks, inline
// code, tables, URLs, front-matter, HTML/MDX tags) and measures how hard
// the remaining prose is to read, using only cheap regex heuristics (no
// NLP deps) so this stays fast and dependency-free.
//
// difficultyScore (0-100, higher = harder) is a weighted composite of five
// sub-scores, each independently normalized to 0-100 before weighting:
//   - longSentenceScore   (30%): min(100, (longSentences / totalSentences) * 200)
//                                 i.e. 50%+ of sentences being 30+ words maxes this out.
//   - fleschHardnessScore (20%): clamp(100 - fleschReadingEase, 0, 100)
//                                 (Flesch Reading Ease is ~0-100, lower = harder;
//                                 this just flips it so higher = harder, matching
//                                 every other sub-score's direction.)
//   - undefinedTermScore  (20%): min(100, undefinedTermCount * 10)
//   - wallParagraphScore  (15%): min(100, (wallParagraphs / totalParagraphs) * 200)
//   - noExampleScore      (15%): min(100, (sectionsWithoutExample / totalSections) * 150)
// difficultyScore = 0.30*long + 0.20*flesch + 0.20*undef + 0.15*wall + 0.15*noExample
//
// Run: npm run audit:readability (not wired into predeploy — report-only).

import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "public", "content");
const REGISTRY_FILE = path.join(ROOT, "lib", "content", "index.ts");
const OUT_DIR = path.join(ROOT, "reports", "readability");

// ── 1. Walk public/content/**/*.md ──────────────────────────────────────

function walkMarkdownFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walkMarkdownFiles(full));
    else if (entry.endsWith(".md")) out.push(full);
  }
  return out;
}

// ── 2. Registry reverse-lookup, for the CSV's "url" column ─────────────
// lib/content/index.ts is a generated flat Map<string,string> of
// "academy/technology/section" -> "academy/technology/.../file-path"
// (see scripts/generate-content-registry.mjs). We don't import the .ts
// file directly (this is a plain .mjs script); instead we regex-parse the
// literal ["key","value"] pairs out of the generated file, which is safe
// because that file is machine-generated in exactly this flat shape.
function loadReverseRegistry() {
  const text = readFileSync(REGISTRY_FILE, "utf8");
  const pairRe = /\["([^"]+)","([^"]+)"\]/g;
  const filePathToKey = new Map();
  let m;
  while ((m = pairRe.exec(text))) {
    const [, key, filePath] = m;
    // Multiple keys can alias the same file (renamed-slug aliases); keep
    // the first one found, which generate-content-registry.mjs emits as
    // the canonical direct match before any aliases.
    if (!filePathToKey.has(filePath)) filePathToKey.set(filePath, key);
  }
  return filePathToKey;
}

// Best-effort URL for a content file. The common case (academy/technology/
// section.md, ~94% of files) maps 1:1 onto /academies/{a}/{t}/{s}. A
// minority of files (schoolboard chapters under education/school/**, and
// multi-segment registry keys like education/career/aptitude/*) use a
// different real route (/learn/{board}/{subject}/{chapter} for school
// content) or a section id that itself contains slashes; modeling that
// exactly would require importing lib/data/education.ts's board/subject
// slugs, which isn't worth it for a report-only script's URL column. For
// those cases we fall back to an /academies/... URL built from the last
// path segment as the section — flagged `urlApprox: true` in the CSV so
// nobody mistakes it for a verified live link.
function buildUrl(relPath, reverseRegistry) {
  const key = reverseRegistry.get(relPath);
  const parts = (key ?? relPath).split("/");
  const academy = parts[0];
  const technology = parts[1];
  const isSchoolChapter = academy === "education" && parts.includes("school") && parts.length > 3;
  if (isSchoolChapter) {
    // app/learn/[board]/[subject]/[chapter]/page.tsx — board/subject/chapter
    // slugs aren't derivable from the content path alone without
    // lib/data/education.ts; approximate with the raw tail segments.
    const tail = parts.slice(2);
    return { url: `/learn/${tail.join("/")}`, urlApprox: true };
  }
  const section = parts.slice(2).join("/");
  const approx = parts.length > 3;
  return { url: `/academies/${academy}/${technology}/${section}`, urlApprox: approx };
}

// ── 3. Strip non-prose noise ────────────────────────────────────────────

function stripFrontMatter(text) {
  if (!text.startsWith("---")) return text;
  const end = text.indexOf("\n---", 3);
  if (end === -1) return text;
  const nl = text.indexOf("\n", end + 4);
  return nl === -1 ? "" : text.slice(nl + 1);
}

function stripNonProse(text) {
  let out = stripFrontMatter(text);
  out = out.replace(/```[^\n]*\n[\s\S]*?```/g, "\n"); // fenced code blocks
  out = out.replace(/`[^`\n]+`/g, " "); // inline code
  out = out.replace(/^\s*\|.*\|\s*$/gm, ""); // table rows
  out = out.replace(/https?:\/\/\S+/g, " "); // URLs
  out = out.replace(/<[^>]+>/g, " "); // HTML/MDX tags
  out = out.replace(/!\[[^\]]*\]\([^)]*\)/g, " "); // images
  out = out.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"); // links -> link text
  return out;
}

// Markdown syntax markers stripped before word/sentence counting, but kept
// available for heading/list/callout structural checks done on the
// un-stripped-further text above.
function toPlainProse(text) {
  return text
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^>\s*/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/^:::\w+.*$/gm, "")
    .replace(/^:::$/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/[_~]/g, "");
}

// ── 4. Sentence/word/syllable heuristics ────────────────────────────────

const ABBREVIATIONS = ["e.g.", "i.e.", "etc.", "vs.", "Mr.", "Mrs.", "Dr.", "Ms."];

function splitSentences(prose) {
  let guarded = prose;
  ABBREVIATIONS.forEach((abbr, idx) => {
    const re = new RegExp(abbr.replace(/\./g, "\\."), "gi");
    guarded = guarded.replace(re, `__ABBR${idx}__`);
  });
  const rawSentences = guarded.split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])|\n{2,}/);
  return rawSentences
    .map((s) => {
      let restored = s;
      ABBREVIATIONS.forEach((abbr, idx) => {
        restored = restored.replace(new RegExp(`__ABBR${idx}__`, "g"), abbr);
      });
      return restored.trim();
    })
    .filter((s) => s.length > 0 && /[a-zA-Z]/.test(s));
}

function wordsOf(text) {
  return (text.match(/[A-Za-z][A-Za-z'-]*/g) || []);
}

function countSyllables(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
  w = w.replace(/^y/, "");
  const matches = w.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

function fleschReadingEase(totalWords, totalSentences, totalSyllables) {
  if (totalWords === 0 || totalSentences === 0) return 100;
  return 206.835 - 1.015 * (totalWords / totalSentences) - 84.6 * (totalSyllables / totalWords);
}

// ── 5. Per-file heading/section/paragraph structural scan ──────────────

function headingWhitelist(rawText) {
  const whitelist = new Set();
  const headingRe = /^#{1,6}\s+(.+)$/gm;
  let m;
  while ((m = headingRe.exec(rawText))) {
    wordsOf(m[1]).forEach((w) => whitelist.add(w.toLowerCase()));
  }
  const codeIdentRe = /```[^\n]*\n([\s\S]*?)```|`([^`\n]+)`/g;
  while ((m = codeIdentRe.exec(rawText))) {
    const codeText = m[1] ?? m[2] ?? "";
    (codeText.match(/[A-Za-z][A-Za-z0-9_-]*/g) || []).forEach((w) => whitelist.add(w.toLowerCase()));
  }
  return whitelist;
}

// PE-1 Part 3: SQL keywords, TRUE/FALSE, and Excel function names read as
// 2-6 capital letters too, but they're language syntax, not an undefined
// domain acronym a reader needs explained — flagging them just added
// noise to every page with a code/formula example.
const NON_ACRONYM_TOKENS = new Set([
  // SQL keywords
  "SELECT", "FROM", "WHERE", "GROUP", "BY", "ORDER", "JOIN", "ON", "NOT",
  "NULL", "DESC", "ASC", "HAVING", "INSERT", "UPDATE", "INTO", "VALUES",
  "SET", "DELETE", "CREATE", "TABLE", "ALTER", "DROP", "AS", "AND", "OR",
  "IN", "LIKE", "LIMIT", "DISTINCT", "COUNT", "SUM", "AVG", "MIN", "MAX",
  "WITH", "CASE", "WHEN", "THEN", "ELSE", "END", "LEFT", "RIGHT", "INNER",
  "OUTER", "UNION", "ALL", "IS", "SERIAL", "PRIMARY", "KEY", "REFERENCES",
  "DEFAULT", "UNIQUE", "VARCHAR", "INTEGER", "TIMESTAMP", "OVER", "LAG",
  "LEAD", "NTILE", "ROW", "NUMBER",
  // Excel/Sheets function names
  "SUMIFS", "SUMIF", "SORT", "FILTER", "IFS", "VLOOKUP", "HLOOKUP",
  "XLOOKUP", "INDEX", "MATCH", "COUNTIF", "COUNTIFS", "AVERAGEIF",
  "AVERAGEIFS", "IFERROR", "ISNA", "ISBLANK", "CONCAT", "CONCATENATE",
  "TEXTJOIN", "PIVOT", "TRUE", "FALSE", "IF",
]);

function findUndefinedAcronyms(rawText) {
  const acronymRe = /\b[A-Z]{2,6}\b/g;
  const counts = new Map();
  let m;
  while ((m = acronymRe.exec(rawText))) {
    if (NON_ACRONYM_TOKENS.has(m[0])) continue;
    counts.set(m[0], (counts.get(m[0]) || 0) + 1);
  }
  const undefined_ = [];
  for (const [acronym, count] of counts) {
    if (count < 2) continue;
    const defRe = new RegExp(
      `\\b${acronym}\\b\\s*\\(|\\b${acronym}\\b\\s+(?:is|means|stands for)\\b`,
      "i"
    );
    if (!defRe.test(rawText)) undefined_.push({ acronym, count });
  }
  undefined_.sort((a, b) => b.count - a.count);
  return undefined_;
}

function findWallParagraphs(prose) {
  const paragraphs = prose.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const wall = paragraphs.filter((p) => wordsOf(p).length > 120);
  return { totalParagraphs: paragraphs.length, wallParagraphs: wall.length };
}

const EXAMPLE_MARKERS = /\b(example|for example|e\.g\.|suppose|imagine)\b/i;

function findSectionsWithoutExample(rawText) {
  const headingRe = /^(#{2,3})\s+.+$/gm;
  const headingMatches = [...rawText.matchAll(headingRe)];
  if (headingMatches.length === 0) return { totalSections: 0, sectionsWithoutExample: 0 };
  let withoutExample = 0;
  for (let i = 0; i < headingMatches.length; i++) {
    const start = headingMatches[i].index + headingMatches[i][0].length;
    const end = i + 1 < headingMatches.length ? headingMatches[i + 1].index : rawText.length;
    const sectionRaw = rawText.slice(start, end);
    const sectionProse = toPlainProse(stripNonProse(sectionRaw));
    const wordCount = wordsOf(sectionProse).length;
    if (wordCount <= 150) continue;
    const hasCode = /```/.test(sectionRaw);
    const hasTable = /^\s*\|.*\|\s*$/m.test(sectionRaw);
    const hasList = /^\s*[-*]\s+\S|^\s*\d+\.\s+\S/m.test(sectionRaw);
    const hasExampleWord = EXAMPLE_MARKERS.test(sectionRaw);
    if (!hasCode && !hasTable && !hasList && !hasExampleWord) withoutExample++;
  }
  return { totalSections: headingMatches.length, sectionsWithoutExample: withoutExample };
}

function hasVisual(rawText) {
  const hasTable = /^\s*\|.*\|\s*$/m.test(rawText) && /^\s*\|[\s:|-]+\|\s*$/m.test(rawText);
  const hasMermaid = /```mermaid/.test(rawText);
  const hasImage = /!\[[^\]]*\]\([^)]*\)/.test(rawText);
  const hasDiagramBlock = /```(svg|flow|conceptgrid)\b/.test(rawText);
  return hasTable || hasMermaid || hasImage || hasDiagramBlock;
}

// ── 6. Per-file metrics ─────────────────────────────────────────────────

function analyzeFile(rawText) {
  const noNoise = stripNonProse(rawText);
  const prose = toPlainProse(noNoise);
  const sentences = splitSentences(prose);
  const allWords = wordsOf(prose);
  const totalWords = allWords.length;
  const totalSentences = Math.max(sentences.length, 1);
  const avgSentenceLen = totalWords / totalSentences;

  const sentenceLens = sentences.map((s) => ({ text: s, len: wordsOf(s).length }));
  const longOnes = sentenceLens.filter((s) => s.len > 30).sort((a, b) => b.len - a.len);
  const longSentences = longOnes.length;
  const worstExamples = longOnes.slice(0, 3).map((s) => s.text.slice(0, 120));

  const totalSyllables = allWords.reduce((sum, w) => sum + countSyllables(w), 0);
  const fleschEase = fleschReadingEase(totalWords, totalSentences, totalSyllables);

  const whitelist = headingWhitelist(rawText);
  const hardWords = allWords.filter(
    (w) => countSyllables(w) >= 4 && !whitelist.has(w.toLowerCase())
  );
  const hardWordPct = totalWords > 0 ? (hardWords.length / totalWords) * 100 : 0;

  const undefinedTerms = findUndefinedAcronyms(rawText);
  const { totalParagraphs, wallParagraphs } = findWallParagraphs(prose);
  const { totalSections, sectionsWithoutExample } = findSectionsWithoutExample(rawText);
  const visual = hasVisual(rawText);

  const longScore = Math.min(100, (longSentences / totalSentences) * 200);
  const fleschHardness = Math.max(0, Math.min(100, 100 - fleschEase));
  const undefScore = Math.min(100, undefinedTerms.length * 10);
  const wallScore = totalParagraphs > 0 ? Math.min(100, (wallParagraphs / totalParagraphs) * 200) : 0;
  const noExampleScore = totalSections > 0 ? Math.min(100, (sectionsWithoutExample / totalSections) * 150) : 0;

  const difficultyScore =
    0.3 * longScore + 0.2 * fleschHardness + 0.2 * undefScore + 0.15 * wallScore + 0.15 * noExampleScore;

  return {
    words: totalWords,
    avgSentenceLen: round1(avgSentenceLen),
    longSentences,
    worstExamples,
    fleschEase: round1(fleschEase),
    hardWordPct: round1(hardWordPct),
    undefinedTerms: undefinedTerms.slice(0, 10),
    wallParagraphs,
    sectionsWithoutExample,
    hasVisual: visual,
    difficultyScore: round1(difficultyScore),
  };
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

// ── 7. CSV / SUMMARY writers ─────────────────────────────────────────────

function csvEscape(v) {
  const s = String(v);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function writeCsv(rows, outPath) {
  const headers = [
    "academy", "technology", "section", "isOrphan", "physicalPath", "url", "urlApprox",
    "words", "avgSentenceLen", "longSentences", "fleschEase", "hardWordPct",
    "undefinedTermsCount", "undefinedTermsSample", "wallParagraphs",
    "sectionsWithoutExample", "hasVisual", "difficultyScore",
  ];
  const lines = [headers.join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.academy, r.technology, r.section, r.isOrphan, r.physicalPath, r.url, r.urlApprox,
        r.words, r.avgSentenceLen, r.longSentences, r.fleschEase, r.hardWordPct,
        r.undefinedTerms.length, r.undefinedTerms.map((u) => u.acronym).join("|"),
        r.wallParagraphs, r.sectionsWithoutExample, r.hasVisual, r.difficultyScore,
      ].map(csvEscape).join(",")
    );
  }
  writeFileSync(outPath, lines.join("\n") + "\n", "utf8");
}

function difficultyBand(score) {
  if (score < 25) return "easy";
  if (score < 45) return "ok";
  if (score < 65) return "hard";
  return "very hard";
}

function topN(rows, n) {
  return [...rows].sort((a, b) => b.difficultyScore - a.difficultyScore).slice(0, n);
}

function mainReason(r) {
  const parts = [];
  if (r.longSentences > 0) parts.push(`${r.longSentences} long sentences`);
  if (r.fleschEase < 40) parts.push(`Flesch ${r.fleschEase}`);
  if (r.undefinedTerms.length > 0) parts.push(`${r.undefinedTerms.length} undefined acronyms`);
  if (r.wallParagraphs > 0) parts.push(`${r.wallParagraphs} wall paragraphs`);
  if (r.sectionsWithoutExample > 0) parts.push(`${r.sectionsWithoutExample} sections w/o example`);
  return parts.slice(0, 2).join(", ") || "borderline on all metrics";
}

function tableRows(rows) {
  return rows
    .map((r) => `| ${r.url} | ${r.difficultyScore} | ${mainReason(r)} |`)
    .join("\n");
}

function buildSummary(rows, parseErrors, runtimeMs) {
  // Orphan files (no reachable registry entry serves them — see
  // scripts/check-academy-mapping.mjs) are dead content nobody can visit.
  // Keep them out of every site-wide/per-academy stat below (they'd
  // silently inflate difficulty counts and acronym frequencies for pages
  // that don't exist from a reader's point of view) and report them in
  // their own section instead.
  const orphanRows = rows.filter((r) => r.isOrphan);
  const liveRows = rows.filter((r) => !r.isOrphan);

  const bands = { easy: 0, ok: 0, hard: 0, "very hard": 0 };
  for (const r of liveRows) bands[difficultyBand(r.difficultyScore)]++;

  const top50 = topN(liveRows, 50);

  const byAcademy = new Map();
  for (const r of liveRows) {
    if (!byAcademy.has(r.academy)) byAcademy.set(r.academy, []);
    byAcademy.get(r.academy).push(r);
  }

  // The 3 "real current users" groups, shown first and separately from
  // the full per-academy listing below — these are deliberately narrower
  // than "the whole academy" (e.g. "Career / Interview" means the
  // education/career technology specifically, not every School & College
  // technology), so they're additional highlight tables, not a substitute
  // for that academy's own entry in the full per-academy loop.
  const priorityGroups = [
    {
      label: "Healthcare — Medical Coding / Home Health",
      rows: liveRows.filter((r) => r.academy === "healthcare" && ["medical-coding", "home-health"].includes(r.technology)),
    },
    {
      label: "Data Analytics & BI — MIS / Data",
      rows: liveRows.filter((r) => r.academy === "data"),
    },
    {
      label: "School & College — Career / Interview",
      rows: liveRows.filter((r) => r.academy === "education" && r.technology === "career"),
    },
  ];

  let academySections = "";
  for (const { label, rows: groupRows } of priorityGroups) {
    academySections += `\n### ${label}\n\n| URL | Score | Main reason |\n|---|---|---|\n${tableRows(topN(groupRows, 10))}\n`;
  }
  academySections += "\n#### All academies (full top 10 each)\n";
  for (const key of [...byAcademy.keys()].sort()) {
    academySections += `\n##### ${key}\n\n| URL | Score | Main reason |\n|---|---|---|\n${tableRows(topN(byAcademy.get(key), 10))}\n`;
  }

  const acronymTotals = new Map();
  for (const r of liveRows) {
    for (const u of r.undefinedTerms) {
      acronymTotals.set(u.acronym, (acronymTotals.get(u.acronym) || 0) + u.count);
    }
  }
  const topAcronyms = [...acronymTotals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30);

  const noExampleByAcademy = new Map();
  for (const r of liveRows) {
    noExampleByAcademy.set(r.academy, (noExampleByAcademy.get(r.academy) || 0) + r.sectionsWithoutExample);
  }
  const noExampleRows = [...noExampleByAcademy.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([a, c]) => `| ${a} | ${c} |`)
    .join("\n");

  return `# Plain-English Readability Audit — SUMMARY

Analysis only — no lesson content, design, navigation or URLs were changed.
Generated by \`scripts/audit-readability.mjs\` in ${runtimeMs} ms over ${rows.length} files
(${liveRows.length} live/reachable, ${orphanRows.length} orphan/unreachable — see "Orphan content" below).
All stats and listings past this point cover only the ${liveRows.length} live files.

## Totals and distribution

Thresholds: easy < 25, ok 25-44, hard 45-64, very hard 65+ (difficultyScore, 0-100, higher = harder).

| Band | Count |
|---|---|
| easy | ${bands.easy} |
| ok | ${bands.ok} |
| hard | ${bands.hard} |
| very hard | ${bands["very hard"]} |

## Top 50 hardest pages overall

| URL | Score | Main reason |
|---|---|---|
${tableRows(top50)}

## Top 10 per academy

(Medical Coding / Home Health, MIS / Data and Career / Interview listed first — the current real users.)
${academySections}

## 30 most frequent undefined acronyms site-wide

Candidates for a shared glossary — each used 2+ times in at least one file with no "X (...)" / "X is" / "X means" / "X stands for" definition found in that same file.

| Acronym | Total occurrences (across flagged files) |
|---|---|
${topAcronyms.map(([a, c]) => `| ${a} | ${c} |`).join("\n")}

## Sections with no example, per academy

| Academy | Sections without example |
|---|---|
${noExampleRows}

## Enrichment readiness

1. **Renderer**: lesson pages use a hand-rolled line-by-line markdown renderer, \`renderMarkdown()\` in \`components/tech/SectionContent.tsx\` (not \`react-markdown\`/remark despite that package being a dependency — grep found no import of it anywhere under \`app/\`, \`lib/\`, \`components/\`). It recognizes: \`\`\`svg, \`\`\`flow (JSON → \`FlowDiagram\`), \`\`\`conceptgrid (JSON → \`ConceptBoxGrid\`), generic fenced code blocks, \`:::tip/info/warning/danger/note\` callouts, GFM-style tables, and standard \`#\`/\`##\`/\`###\`/list/blockquote/\`---\` syntax, plus \`**bold**\`/\`\` \`code\` \`\`/\`*italic*\` inline formatting.
2. **\`<details><summary>\`**: not rendered safely today — the renderer has no case for it, so it would either fall through to the generic \`<p>\` case (stripped by the inline-tag handling) or render as literal text. Smallest change: add one more block case to \`renderMarkdown()\` recognizing a \`:::simple\` ... \`:::\` fence (matching the existing \`:::tip\`-style callout pattern already in the same function, \`components/tech/SectionContent.tsx\` lines ~150-175) and emit a native \`<details><summary>\` pair, collapsed by default — no new dependency, same file, same pattern already used for callouts.
3. **Mermaid**: not supported. A client-side mermaid.js bundle would add real JS weight and defeat the "no Worker CPU per request" constraint below. The existing \`\`\`svg block type (hand-authored inline SVG, already rendered via \`dangerouslySetInnerHTML\` in the same component) is the existing static/build-time-safe option — content authors would hand-draw or pre-render a diagram to SVG once, at content-authoring time, rather than shipping a mermaid runtime.
4. **Static rendering**: yes for both routes. \`app/academies/[academy]/[technology]/[section]/page.tsx\` exports \`generateStaticParams()\` (line ~101), and \`app/learn/[board]/[subject]/[chapter]/page.tsx\` likewise generates static params for every board/subject/chapter from \`lib/data/education.ts\`. \`SectionContent\` is a \`"use client"\` component but receives \`initialContent\` as a server-resolved prop, so \`renderMarkdown()\` still runs during the static build (its output lands in the prerendered HTML) — it isn't deferred to a client-only fetch. Adding a new static block type (e.g. \`:::simple\`) costs no incremental Worker CPU per request, same as the existing block types.

## Proposal: Wave 1 pilot

~10 pages from the top of the Medical Coding, MIS/Data and Career lists above (the \`### Healthcare — Medical Coding / Home Health\`, \`### Data Analytics & BI — MIS / Data\` and \`### School & College — Career / Interview\` tables), picked by hand from their top-10s rather than mechanically — a couple of the highest-scoring pages per list tend to be sparse stub pages better fixed by adding real content than by an "In simple words" box, so Wave 1 should hand-pick genuinely dense, hard-to-follow pages from each top-10 rather than always taking the literal #1.

**"In simple words" box** — collapsed by default, via a new \`:::simple\` block (see Enrichment readiness #2) rendering as \`<details><summary>In simple words</summary>...</details>\`, 7-part house style in this fixed order:
1. One-line idea
2. Everyday comparison (analogy)
3. Parts table (what/why, 2-4 rows)
4. Try-it-in-2-minutes prompt
5. Tips / common mistakes
6. Where used at work
7. Memory line (one sentence to retain)

**Facts-unchanged guard** — a script (e.g. \`scripts/check-facts-unchanged.mjs\`) that, given a file's before/after text, extracts every: number (including percentages, versions, ports), recognizable code/formula token (ICD-10-CM codes, SQL keywords+identifiers inside \`\`\` blocks, shell commands, CLI flags), URL, and fenced code block verbatim — and fails the check if the after-set is missing anything the before-set had, or if any extracted code block's exact text changed. This should run as a required step before any enrichment commit, not just at review time, so Wave 1 can validate its own output immediately rather than waiting for a human pass to catch a dropped fact.

**Estimated pages per wave**: Wave 1 = ~10 pages (pilot, hand-reviewed in full). If the facts-unchanged guard and the box format hold up without rework, Wave 2+ at ~25-30 pages per wave is sustainable without losing the "every page gets a real beginner-simulation read" standard the project's QA process (CLAUDE.md section 4, item 9) already requires — enrichment doesn't get a lighter bar than ordinary content edits.

## Orphan content (not served by any live route)

${orphanRows.length} file(s) under \`public/content/\` have no entry in \`lib/content/index.ts\` at all — the registry generator (\`scripts/generate-content-registry.mjs\`) already drops any entry whose (academy, technology) isn't declared in \`lib/data/academies.ts\` (3-segment routes) or \`lib/data/education.ts\` (4-segment \`/learn\` routes); these files were never even written to the registry, so visiting their would-be URL 404s or redirects (see \`scripts/check-academy-mapping.mjs\`, added in Phase-A Part 1). Grouped by their physical folder, since that's the only thing distinguishing them:

| Physical folder | File count |
|---|---|
${[...orphanRows.reduce((m, r) => m.set(`${r.physicalPath.split("/")[0]}/${r.physicalPath.split("/")[1]}`, (m.get(`${r.physicalPath.split("/")[0]}/${r.physicalPath.split("/")[1]}`) || 0) + 1), new Map())]
  .sort((a, b) => b[1] - a[1])
  .map(([folder, count]) => `| ${folder} | ${count} |`)
  .join("\n")}

## Files the script couldn't parse cleanly

${parseErrors.length === 0 ? "None." : parseErrors.map((e) => `- \`${e.file}\`: ${e.reason}`).join("\n")}

## URL mapping caveat

URLs for the common case (\`public/content/{academy}/{technology}/{section}.md\`, ~94% of files) are exact (\`/academies/{academy}/{technology}/{section}\`). A minority of files sit under deeper nesting — school-board chapters (\`education/school/class-10|12/{subject}/{chapter}.md\`, which really resolve through \`/learn/{board}/{subject}/{chapter}\`) and a few multi-segment registry keys (e.g. \`education/career/aptitude/aptitude-fundamentals\`). These rows are marked \`urlApprox: true\` in the CSV; the URL shown is a best-effort reconstruction from the file path, not independently verified against \`lib/data/education.ts\`'s board/subject slugs. Flagged this way rather than resolved exactly because exact resolution needs importing that data module, which isn't worth doing for a report-only column — if a later wave needs to click through one of these specific URLs, resolve it by hand first.
`;
}

// ── main ──────────────────────────────────────────────────────────────

function main() {
  const start = Date.now();
  const files = walkMarkdownFiles(CONTENT_DIR);
  const reverseRegistry = loadReverseRegistry();
  const rows = [];
  const parseErrors = [];

  for (const file of files) {
    const relPath = path.relative(CONTENT_DIR, file).replace(/\\/g, "/").replace(/\.md$/, "");
    try {
      const rawText = readFileSync(file, "utf8");
      const metrics = analyzeFile(rawText);
      const { url, urlApprox } = buildUrl(relPath, reverseRegistry);
      // Group by the REGISTRY KEY's academy/technology, not the raw
      // filesystem path's. Phase-A Part 1 (2026-12-03) root-caused the
      // "banking-exams/cpt/icd-10-cm/.../cn/dbms/.../gate-ece show up under
      // the security academy" finding to exactly this: a file's physical
      // folder and the academy that actually serves it can differ (legacy
      // alias roots like devops/infrastructure, or — the common case here
      // — a leftover DEAD duplicate file whose folder was never cleaned up
      // after the technology moved to a different academy; see
      // scripts/check-academy-mapping.mjs). The registry key (when this
      // file is reachable through one) reflects where the live site
      // actually serves it from; when it's reachable through NO key at
      // all, it's not a mis-grouping, it's dead content nobody can reach —
      // bucketed as "(orphan — unreachable)" instead of attributed to
      // whatever folder it happens to sit in, so it stops contaminating
      // real academies' difficulty stats and top-N lists.
      const registryKey = reverseRegistry.get(relPath);
      const rawParts = relPath.split("/");
      const isOrphan = !registryKey;
      const groupParts = isOrphan ? rawParts : registryKey.split("/");
      rows.push({
        academy: isOrphan ? "(orphan — unreachable)" : groupParts[0],
        technology: groupParts[1] ?? "",
        section: groupParts.slice(2).join("/"),
        isOrphan,
        physicalPath: relPath,
        url,
        urlApprox,
        ...metrics,
      });
    } catch (err) {
      parseErrors.push({ file: relPath, reason: String(err && err.message ? err.message : err) });
    }
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeCsv(rows, path.join(OUT_DIR, "readability.csv"));
  const runtimeMs = Date.now() - start;
  const summary = buildSummary(rows, parseErrors, runtimeMs);
  writeFileSync(path.join(OUT_DIR, "SUMMARY.md"), summary, "utf8");

  console.log(`Scanned ${rows.length} files (${parseErrors.length} errors) in ${runtimeMs} ms.`);
  console.log(`Wrote ${path.join("reports", "readability", "readability.csv")} and SUMMARY.md`);
}

main();
