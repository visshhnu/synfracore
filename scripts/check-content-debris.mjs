// LESSON7 (2026-12-23): no page-import debris in lesson markdown.
//
// Some lessons were imported from an older HTML site, and the import left
// debris behind: the page's breadcrumb ("CI/CD & GitOps › FluxCD"), its
// level badges run together ("BeginnerEngineerArchitect…"), in-page links to
// #sec-… anchors that don't exist here, "…Copy" button captions above
// code blocks whose code was lost, filter buttons ("All / Architect /
// Engineer"), icon cards flattened into lone emoji lines, and pages cut off
// mid-word ("observability witho"). Other pages had a short stub pasted on
// top of the real page (a second H1, or a whole section twice).
//
// Checked in every public/content/**/*.md, outside code blocks. Fences and
// headings are found the way components/tech/SectionContent.tsx finds them: a
// line that starts with ``` opens a block and the next one closes it; a
// heading is "# " to "#### " at the very start of the line.
//   empty-code      a code block with no code in it
//   breadcrumb      a line that is only "A › B" (no bold, no link); "›" in a
//                   heading. Bold cross-references such as
//                   "See **Ethical Hacking › Intermediate › …**" are fine.
//   level-run-on    "BeginnerEngineer…" level badges run together
//   sec-anchor      a link to #sec-… (no such ids on this site)
//   copy-caption    a "…Copy" caption right above a code block
//   emoji-title     a "⚡**Title**" line left from the old page header
//   emoji-only      a line that is only an emoji (a flattened icon card)
//   filter-list     "All" followed by Architect/Engineer/Production/Beginner
//   multiple-h1     more than one "# " heading in a file
//   indented-fence  a ``` line with spaces before it (the renderer shows it as
//                   text, and the code under it as loose paragraphs)
//   deep-heading    "##### " or deeper (the renderer draws # to ####)
//   dup-heading     the same heading twice with nothing but blank lines between
//   dup-section     a heading repeated at the same level with the same first
//                   three lines under it (a pasted copy)
//   cut-off-end     the file's last line is a table row with no closing "|",
//                   or ends in a word that appears nowhere else in the lessons
//                   but starts a word used at least 5 times ("witho" → without)
//   stray-char      U+FFFD (a character lost in conversion) or a zero-width
//                   character, outside `inline code`
//
// On origin/main 0576779 (before LESSON7) this found 67 problems in 20 files
// (docs/OPERATIONAL-GUIDE.md, guard 62, has the breakdown).
//
// Run with: npm run check:content-debris   (self-tests run first, in memory)

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const LEVEL_WORDS = "(Beginner|Intermediate|Advanced|Expert|Engineer|Architect)";
const RUN_ON = new RegExp(`^${LEVEL_WORDS}${LEVEL_WORDS}`);
const FILTER_NEXT = new Set(["Architect", "Engineer", "Production", "Beginner", "Intermediate", "Advanced"]);
const EMOJI_ONLY = /^\s*\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}\s]*$/u;
const EMOJI_TITLE = /^\p{Extended_Pictographic}\uFE0F?\*\*[^*]+\*\*$/u;
const STRAY = /[\uFFFD\u200B\u200C\u200D\u2060\uFEFF]/;

const norm = (h) => h.replace(/^#+\s*/, "").replace(/[^\p{L}\p{N} ]/gu, "").replace(/\s+/g, " ").trim().toLowerCase();

/** Words used in lesson prose (outside code blocks), with counts. */
export function vocabulary(texts) {
  const v = new Map();
  for (const t of texts) {
    let inCode = false;
    for (const l of t.split(/\r?\n/)) {
      if (l.startsWith("```")) { inCode = !inCode; continue; }
      if (inCode) continue;
      for (const w of l.match(/[A-Za-z]{2,}/g) || []) v.set(w, (v.get(w) || 0) + 1);
    }
  }
  return v;
}

/** Problems in one markdown text: [{ line, kind, detail }]. */
export function scanText(text, vocab = new Map()) {
  const L = text.split(/\r?\n/);
  const out = [];
  const add = (line, kind, detail = "") => out.push({ line, kind, detail });
  let inCode = false, open = 0, codeHasText = false;
  let h1 = 0, prevHeading = null;
  const sections = new Map();
  const firstLines = (i) => L.slice(i + 1).filter((x) => x.trim()).slice(0, 3).join("\n");
  let lastProse = null;

  for (let i = 0; i < L.length; i++) {
    const l = L[i], n = i + 1, t = l.trim();
    if (l.startsWith("```")) {
      if (!inCode) { inCode = true; open = n; codeHasText = false; }
      else { inCode = false; if (!codeHasText) add(open, "empty-code"); }
      prevHeading = null; lastProse = null;
      continue;
    }
    if (inCode) { if (t) codeHasText = true; continue; }
    if (!t) continue;

    if (/^\s+```/.test(l)) add(n, "indented-fence", t);
    if (/^#{5,} /.test(l)) add(n, "deep-heading", t);
    if (/^#{1,4} /.test(l)) {
      if (t.includes("›")) add(n, "breadcrumb", t);
      if (/^# /.test(l) && ++h1 === 2) add(n, "multiple-h1", t);
      const key = norm(t);
      if (key && prevHeading === key) add(n, "dup-heading", t);
      prevHeading = key;
      const sk = `${t.match(/^#+/)[0].length}|${key}`;
      const body = firstLines(i);
      if (sections.has(sk) && sections.get(sk) === body && body) add(n, "dup-section", t);
      sections.set(sk, body);
      lastProse = null;
      continue;
    }
    prevHeading = null;

    if (/ › /.test(t) && !/\*\*|\]\(|`/.test(t) && !/[.!?:]$/.test(t)) add(n, "breadcrumb", t);
    if (RUN_ON.test(t)) add(n, "level-run-on", t.slice(0, 60));
    if (/\]\(#sec-/.test(t)) add(n, "sec-anchor", t.slice(0, 60));
    if (/\SCopy$/.test(t) && L.slice(i + 1, i + 4).some((x) => x.startsWith("```"))) add(n, "copy-caption", t);
    if (EMOJI_TITLE.test(t)) add(n, "emoji-title", t);
    if (EMOJI_ONLY.test(l)) add(n, "emoji-only", t);
    if (t === "All" && FILTER_NEXT.has((L[i + 1] || "").trim())) add(n, "filter-list");
    if (STRAY.test(t.replace(/`[^`]*`/g, "")) && !(i === 0 && /^\uFEFF/.test(l) && !STRAY.test(t.slice(1)))) add(n, "stray-char", JSON.stringify(t.slice(0, 40)));
    lastProse = { n, t };
  }
  if (inCode) add(open, "empty-code", "code block never closed");

  if (lastProse) {
    const { n, t } = lastProse;
    if (/^\|/.test(t) && !/\|$/.test(t)) add(n, "cut-off-end", `table row ends "${t.slice(-20)}"`);
    else {
      const m = t.match(/([A-Za-z]{3,})$/);
      if (m && !(vocab.get(m[1]) > 1)) {
        for (const [w, c] of vocab) if (c >= 5 && w.length > m[1].length && w.startsWith(m[1])) { add(n, "cut-off-end", `"${m[1]}" (${w}?)`); break; }
      }
    }
  }
  return out;
}

function selfTest() {
  let fail = 0;
  const t = (name, ok) => { if (!ok) { fail++; console.error(`  self-test FAILED: ${name}`); } };
  const kinds = (md, v) => scanText(md, v).map((p) => p.kind);
  const has = (md, k, v) => kinds(md, v).includes(k);
  const vocab = new Map([["without", 9], ["Kubernetes", 9], ["with", 9]]);
  t("empty code block", has("# A\n\nCaption\n```\n\n```\n", "empty-code"));
  t("code block with code passes", !has("# A\n```bash\nls\n```\n", "empty-code"));
  t("breadcrumb line", has("# A\n\nCI/CD & GitOps › FluxCD\n", "breadcrumb"));
  t("› in a heading", has("# A\n\n## Containers › eBPF\n", "breadcrumb"));
  t("bold cross-reference passes", !has("# A\n\nSee **Ethical Hacking › Intermediate › Metasploit** for the concepts.\n", "breadcrumb"));
  t("› inside code passes", !has("# A\n```text\nHome › Docs\n```\n", "breadcrumb"));
  t("run-on level badges", has("# A\n\nBeginnerEngineerArchitectLinux kernel\n", "level-run-on"));
  t("#sec- anchor", has("# A\n\n[What](#sec-what)[Q&A](#sec-interview)\n", "sec-anchor"));
  t("Copy caption above a block", has("# A\n\nBCC tools + bpftrace — usageCopy\n\n```\nx\n```\n", "copy-caption"));
  t("emoji title", has("# A\n\n⚡**eBPF**\n", "emoji-title"));
  t("emoji-only card line", has("# A\n\n🚶\n30 min daily walk\n", "emoji-only"));
  t("emoji list item passes", !has("# A\n\n- 🚶 30 min daily walk\n", "emoji-only"));
  t("filter list", has("# A\n\nAll\nArchitect\nEngineer\n", "filter-list"));
  t("second H1", has("# A\n\ntext\n\n# A again\n", "multiple-h1"));
  t("adjacent duplicate heading", has("# A\n\n## What is eBPF?\n\n\n#### What is eBPF?\n\ntext\n", "dup-heading"));
  t("same heading over different sections passes", !kinds("# A\n\n## Steps\n1. a\n\n## Other\nx\n\n## Steps\n1. b\n").some((k) => k.startsWith("dup")));
  t("pasted duplicate section", has("# A\n\n## Core\n- a\n- b\n- c\n\n## X\ny\n\n## Core\n- a\n- b\n- c\n", "dup-section"));
  t("page cut mid-word", has("# A\n\nThe paradigm shift: observability witho\n", "cut-off-end", vocab));
  t("table cut mid-row", has("# A\n\n| a | b |\n|---|---|\n| Approach | Templates wit\n", "cut-off-end", vocab));
  t("complete last line passes", !has("# A\n\nEnds with a real word without\n", "cut-off-end", vocab));
  t("replacement character", has("# A\n\nCaf\uFFFD menu\n", "stray-char"));
  t("zero-width space", has("# A\n\nsome\u200Btext\n", "stray-char"));
  t("example inside inline code passes", !has("# A\n\nShows `\uFFFD` instead of é\n", "stray-char"));
  t("unclosed fence", has("# A\n```bash\nls\n", "empty-code"));
  t("indented fence", has("# A\n\n1. Step:\n   ```bash\n   ls\n   ```\n", "indented-fence"));
  t("# comment in an indented block is not an H1", !has("# A\n\n1. Step:\n   ```bash\n   # comment\n   ```\n", "multiple-h1"));
  t("##### heading", has("# A\n\n##### Deep\n", "deep-heading"));
  if (fail) { console.error(`check:content-debris self-test — ${fail} failed`); process.exit(1); }
  return 27;
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => d.isDirectory() ? walk(join(dir, d.name)) : d.name.endsWith(".md") ? [join(dir, d.name)] : []);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  const n = selfTest();
  const files = walk(join(ROOT, "public/content"));
  const texts = files.map((f) => readFileSync(f, "utf8"));
  const vocab = vocabulary(texts);
  const problems = [];
  files.forEach((f, i) => {
    const rel = relative(ROOT, f).replace(/\\/g, "/");
    for (const p of scanText(texts[i], vocab)) problems.push(`${rel}:${p.line}: ${p.kind}${p.detail ? ` — ${p.detail}` : ""}`);
  });
  if (problems.length) {
    console.error(`check:content-debris — ${problems.length} problem(s). Rewrite the damaged part from the source docs; don't just delete what the reader needed:`);
    for (const p of problems) console.error("  " + p);
    process.exit(1);
  }
  console.log(`check:content-debris — ${files.length} lesson files clean; ${n} self-tests passed.`);
}
