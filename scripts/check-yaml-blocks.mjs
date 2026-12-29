// LESSON6 (2026-12-23): every YAML code block a learner can copy must parse.
//
// Scans three places:
//   1. lessons: every ```yaml / ```yml fence in public/content/**/*.md,
//      found the way components/tech/SectionContent.tsx finds fences (a line
//      that starts with ``` opens a block, the next line that starts with
//      ``` closes it; the info string is the rest of the opening line);
//   2. labs: every step in lib/data/labs/*.ts whose `language` is yaml/yml;
//   3. workbooks: every CodeBlock in lib/data/prep/**/*.ts whose `lang` is
//      yaml/yml.
// Each block goes through yaml's parseAllDocuments, so several documents
// separated by `---` are fine; any parse error fails the check.
//
// Skipped only when the block says so in its info string / language, after
// the word yaml:
//   ```yaml fragment   pieces of a file shown side by side (a cheat sheet,
//                      a list of alternatives), not a whole document;
//   ```yaml template   Helm/Go template source, which is YAML only after
//                      helm renders it.
// The renderer shows the whole info string as the block's label, so the
// reader sees "YAML FRAGMENT" / "YAML TEMPLATE" too.
//
// On origin/main 58b4594 (before LESSON6) 50 of 562 lesson blocks (40 files)
// and 2 of 12 lab/workbook blocks failed.
//
// Run with: npm run check:yaml-blocks   (self-tests run first, in memory)

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { buildSync } from "esbuild";
import { parseAllDocuments } from "yaml";

const ROOT = process.cwd();
const SKIP_WORDS = new Set(["fragment", "template"]);

/** "yaml" | "skip" | null for an info string or a language/lang value. */
export function classify(info) {
  const words = String(info ?? "").trim().toLowerCase().split(/\s+/);
  if (words[0] !== "yaml" && words[0] !== "yml") return null;
  return words.slice(1).some((w) => SKIP_WORDS.has(w)) ? "skip" : "yaml";
}

export function yamlError(code) {
  for (const d of parseAllDocuments(code)) if (d.errors.length) return d.errors[0].message.split("\n")[0];
  return null;
}

/** Fenced blocks of one markdown text, as SectionContent.tsx reads them. */
export function mdBlocks(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith("```")) continue;
    const info = lines[i].slice(3).trim();
    const start = i + 1;
    const body = [];
    for (i++; i < lines.length && !lines[i].startsWith("```"); i++) body.push(lines[i]);
    out.push({ info, line: start, code: body.join("\n") });
  }
  return out;
}

/** Every { language|lang, code } object reachable from a module's exports. */
export function codeObjects(root) {
  const out = [];
  const seen = new Set();
  const walk = (o) => {
    if (!o || typeof o !== "object" || seen.has(o)) return;
    seen.add(o);
    const lang = o.language ?? o.lang;
    if (typeof lang === "string" && typeof o.code === "string") out.push({ lang, code: o.code, id: o.id ?? o.label ?? "" });
    for (const v of Object.values(o)) walk(v);
  };
  walk(root);
  return out;
}

function walkFiles(dir, ext, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, ext, out);
    else if (e.name.endsWith(ext)) out.push(p);
  }
  return out;
}

function loadModule(file) {
  const code = buildSync({ entryPoints: [file], bundle: true, platform: "node", format: "cjs", write: false, logLevel: "silent" }).outputFiles[0].text;
  const mod = { exports: {} };
  new Function("module", "exports", "require", code)(mod, mod.exports, () => ({}));
  return mod.exports;
}

function selfTest() {
  let fail = 0;
  const t = (name, ok) => { if (!ok) { fail++; console.error(`  self-test FAILED: ${name}`); } };
  const check = (md) => mdBlocks(md).filter((b) => classify(b.info) === "yaml").map((b) => yamlError(b.code));
  t("valid block passes", check("```yaml\na: 1\nb: [x, y]\n```\n").every((e) => e === null));
  t("two documents with --- pass", check("```yaml\nkind: A\n---\nkind: B\n```\n").every((e) => e === null));
  t("two documents without --- fail", check("```yaml\nkind: A\n\nkind: B\n```\n").some(Boolean));
  t("unindented YAML fails", check("```yaml\nmetadata:\nname: x\n  labels: y\n```\n").some(Boolean));
  t("shell line inside YAML fails", check("```yaml\na: 1\nkubectl apply -f x.yaml\n```\n").some(Boolean));
  t("invalid escape in double quotes fails", check('```yaml\na: "x\\.y"\n```\n').some(Boolean));
  t("yml is checked", check("```yml\na: 1\na: 2\n```\n").some(Boolean));
  t("info string after yaml still checked", check("```yaml title=x\na: 1\na: 2\n```\n").some(Boolean));
  t("yaml fragment is skipped", check("```yaml fragment\n!Ref X\n!GetAtt Y.Z\n```\n").length === 0);
  t("yaml template is skipped", check("```yaml template\nname: {{ .Release.Name }}\n  {{- include \"x\" . }}\n```\n").length === 0);
  t("other languages ignored", check("```bash\na: 1\na: 2\n```\n```\na: 1\na: 2\n```\n").length === 0);
  t("fence closes at the next ``` line, like the renderer", mdBlocks("```yaml\na: 1\n```\ntext\n```bash\nls\n```\n").length === 2);
  t("indented ``` is not a fence", mdBlocks("  ```yaml\n  a: 1\n  ```\n").length === 0);
  const objs = codeObjects({ labs: [{ steps: [{ id: "s1", language: "yaml", code: "a: 1\na: 2" }, { id: "s2", language: "bash", code: "a: 1\na: 2" }] }], wb: { code: { label: "x", lang: "yaml fragment", code: "!Ref X\n!Ref Y" } } });
  t("code objects found in nested data", objs.length === 3);
  t("lab yaml step checked and fails", objs.filter((o) => classify(o.lang) === "yaml").map((o) => yamlError(o.code)).some(Boolean));
  t("workbook fragment skipped", objs.filter((o) => classify(o.lang) === "skip").length === 1);
  if (fail) { console.error(`check:yaml-blocks self-test — ${fail} failed`); process.exit(1); }
  console.log("check:yaml-blocks self-test — 16 passed.");
}

function main() {
  const failures = [];
  const count = { md: 0, ts: 0, skipped: 0 };

  for (const file of walkFiles(join(ROOT, "public/content"), ".md")) {
    const rel = relative(ROOT, file).replace(/\\/g, "/");
    for (const b of mdBlocks(readFileSync(file, "utf8"))) {
      const kind = classify(b.info);
      if (kind === "skip") count.skipped++;
      if (kind !== "yaml") continue;
      count.md++;
      const err = yamlError(b.code);
      if (err) failures.push(`${rel}:${b.line} — ${err}`);
    }
  }

  // A workbook's practice-app/ and runs/ folders hold the learner's own test
  // files (PREP16: Playwright and Vitest specs that import packages this app
  // does not install), not workbook data: the page shows their code from the
  // run records, so they are not loaded here.
  const NOT_WORKBOOK_DATA = /\/lib\/data\/prep\/[^/]+\/(practice-app|runs)\//;
  const tsFiles = [...walkFiles(join(ROOT, "lib/data/labs"), ".ts"), ...walkFiles(join(ROOT, "lib/data/prep"), ".ts")]
    .filter((p) => !NOT_WORKBOOK_DATA.test(p.replace(/\\/g, "/")));
  const seen = new Set();
  for (const file of tsFiles) {
    const rel = relative(ROOT, file).replace(/\\/g, "/");
    let exportsObj;
    try { exportsObj = loadModule(file); } catch (e) { failures.push(`${rel} — could not load (${e.message.split("\n")[0]})`); continue; }
    for (const o of codeObjects(exportsObj)) {
      const kind = classify(o.lang);
      if (!kind) continue;
      const key = `${o.lang}\0${o.code}`;
      if (seen.has(key)) continue; // re-exported through an index file
      seen.add(key);
      if (kind === "skip") { count.skipped++; continue; }
      count.ts++;
      const err = yamlError(o.code);
      if (err) failures.push(`${rel} (${o.id || "block"}) — ${err}`);
    }
  }

  if (failures.length) {
    console.error(`check:yaml-blocks — ${failures.length} YAML block(s) do not parse. Fix the YAML, split shell commands into their own block, or mark a true piece of a file as \`\`\`yaml fragment (Helm source: \`\`\`yaml template):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log(`check:yaml-blocks — ${count.md} lesson + ${count.ts} lab/workbook YAML blocks parse; ${count.skipped} marked fragment/template skipped.`);
}

selfTest();
main();
