// Prep Workbooks gate (Phase 1, 2026-12-18). Run with: npm run check:prep
//                                         self-test: npm run check:prep -- --self-test
//
// Fails on any of:
//   1. Schema: slugs/ids (lowercase kebab, unique per workbook, never
//      "print"), item type has a renderer (ITEM_TYPES), level, tags,
//      non-empty text, https sources, verification status/date, an item
//      marked volatile that only says "author-reviewed", a section whose
//      data file isn't lib/data/prep/<workbook>/<section>.ts (the sitemap
//      reads its date from there).
//   2. Parity: item/term counts per section match the source README's
//      "Item counts" (EXPECTED below) — a conversion that drops or adds an
//      item fails.
//   3. Links: every workbook link resolves (scripts/lib/route-resolver.mjs).
//   4. ICD-10-CM: every code-shaped token is a FY 2027 billable code, a real
//      category, or a family written with a trailing dash ("Z59.1-").
//   5. SDOH: one rule with EMR v3. Any OASIS SDOH item named next to a Z
//      code must lead to SDOH_ITEM_CODE's code (lib/emr-practice/sdohRules.ts),
//      and the home-health "SDOH items" doubt must name exactly its items.
//   6. Personal data: no word or word pair whose SHA-256 is in
//      scripts/prep/pii-denylist.json (hashes only; the readable list
//      stays outside the repo). Reports item + field, never the value.
//   7. Copying: no 10-word run shared with public/content/**/*.md or the
//      interview banks (same rule as validate:practice).
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";
import { loadIcd10Data, DOTTED_CODE_RE, BARE_CATEGORY_RE } from "./lib/icd10-check.mjs";
import { createResolver } from "./lib/route-resolver.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-check-prep-"));
  const out = join(dir, "mod.cjs");
  try {
    const r = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(out, r.outputFiles[0].contents);
    return require(out);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Source README "Item counts" (docs/source-material/prep-workbooks/README.md),
// for the sections built so far. A later phase adds its sections here.
export const EXPECTED = {
  "home-health": {
    doubts: { items: 9 },
    glossary: { items: 6, terms: 55 },
  },
};

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const RESERVED_SECTION_SLUGS = new Set(["print"]);
const SDOH_ITEM_RE = /\b[A-Z]\d{4}\b/g;
const SDOH_CODE_RE = /\bZ(?:5[5-9]|6[0-5])\.[A-Z0-9]{1,4}\b/g;

/** Every text field of an item, as [field, text]. */
export function itemTexts(item) {
  const out = [["title", item.title]];
  if (item.type === "qa") out.push(["answer", item.answer]);
  if (item.type === "glossary") item.terms.forEach((t, i) => out.push([`terms[${i}]`, `${t.term} ${t.meaning}`]));
  if (item.whyItMatters) out.push(["whyItMatters", item.whyItMatters]);
  if (item.mistake) out.push(["mistake", `${item.mistake.mistake} ${item.mistake.fix}`]);
  return out;
}

export const sha256 = (s) => createHash("sha256").update(s).digest("hex");

function words(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s']/g, " ").split(/\s+/).filter(Boolean);
}

/** Pure: problems for these workbooks. `ctx` carries the reference data. */
export function checkWorkbooks(workbooks, ctx) {
  const { types, levels, statuses, icd, sdohItemCode, denyHashes, resolves, fileExists, ngramToFile, expected } = ctx;
  const problems = [];
  const p = (where, msg) => problems.push(`${where}: ${msg}`);
  const wbSlugs = new Set();

  for (const w of workbooks) {
    const W = `workbook ${w.slug}`;
    if (!SLUG_RE.test(w.slug)) p(W, "slug is not lowercase kebab");
    if (wbSlugs.has(w.slug)) p(W, "duplicate workbook slug");
    wbSlugs.add(w.slug);
    for (const k of ["title", "summary", "banner", "color"]) if (!w[k]?.trim()) p(W, `${k} is empty`);
    for (const l of w.links) if (!resolves(l.href)) p(W, `link "${l.href}" does not resolve to a real page`);

    const ids = new Set(), secSlugs = new Set();
    for (const s of w.sections) {
      const S = `${w.slug}/${s.slug}`;
      if (!SLUG_RE.test(s.slug) || RESERVED_SECTION_SLUGS.has(s.slug)) p(S, "section slug is not allowed");
      if (secSlugs.has(s.slug)) p(S, "duplicate section slug");
      secSlugs.add(s.slug);
      if (!s.title?.trim() || !s.intro?.trim()) p(S, "title or intro is empty");
      if (!fileExists(`lib/data/prep/${w.slug}/${s.slug}.ts`)) p(S, `data file lib/data/prep/${w.slug}/${s.slug}.ts not found`);
      if (s.items.length === 0) p(S, "has no items");

      const exp = expected[w.slug]?.[s.slug];
      if (!exp) p(S, "no expected count in check-prep EXPECTED (add it from the source README)");
      else {
        if (s.items.length !== exp.items) p(S, `${s.items.length} items, README says ${exp.items}`);
        if (exp.terms !== undefined) {
          const terms = s.items.reduce((n, i) => n + (i.type === "glossary" ? i.terms.length : 0), 0);
          if (terms !== exp.terms) p(S, `${terms} terms, README says ${exp.terms}`);
        }
      }

      for (const item of s.items) {
        const I = `${S}#${item.id}`;
        if (!SLUG_RE.test(item.id)) p(I, "id is not lowercase kebab");
        if (ids.has(item.id)) p(I, "duplicate item id in workbook");
        ids.add(item.id);
        if (!types.includes(item.type)) p(I, `type "${item.type}" has no renderer`);
        if (!levels.includes(item.level)) p(I, `level "${item.level}" is not one of ${levels.join("/")}`);
        if (!Array.isArray(item.tags)) p(I, "tags must be an array");
        if (!item.title?.trim()) p(I, "title is empty");
        if (item.type === "qa" && !item.answer?.trim()) p(I, "answer is empty");
        if (item.type === "glossary") {
          if (!item.terms?.length) p(I, "glossary has no terms");
          for (const t of item.terms ?? []) if (!t.term?.trim() || !t.meaning?.trim()) p(I, "a term or meaning is empty");
        }
        for (const src of item.sources ?? []) if (!src.label?.trim() || !/^https:\/\//.test(src.url)) p(I, "a source needs a label and an https url");
        const v = item.verification;
        if (!v || !statuses.includes(v.status)) p(I, "verification.status is missing or unknown");
        else {
          if (!DATE_RE.test(v.checkedOn ?? "")) p(I, "verification.checkedOn must be YYYY-MM-DD");
          if (!v.method?.trim()) p(I, "verification.method is empty");
          if (item.volatile && v.status === "author-reviewed") p(I, "a volatile item must be source-checked or marked needs-verification");
          if (v.status === "source-checked" && (item.sources ?? []).length === 0) p(I, "source-checked but no source cited");
        }
        if (item.volatile && !DATE_RE.test(item.volatile.lastChecked ?? "")) p(I, "volatile.lastChecked must be YYYY-MM-DD");

        for (const [field, text] of itemTexts(item)) {
          const F = `${I} ${field}`;
          // 4. ICD-10-CM
          for (const m of text.matchAll(DOTTED_CODE_RE)) {
            const dashed = text[m.index + m[0].length] === "-";
            const ok = icd.billableCodes.has(m[0]) || (dashed && (icd.billablePrefixes.has(m[0]) || icd.icd10Categories.has(m[0])));
            if (!ok) p(F, `"${m[0]}" is not a FY 2027 billable code${dashed ? " or code family" : " (write a family with a trailing dash)"}`);
          }
          for (const m of text.matchAll(BARE_CATEGORY_RE)) {
            if (!icd.icd10Categories.has(m[0])) p(F, `"${m[0]}" is not a FY 2027 ICD-10-CM category`);
          }
          // 5. SDOH: an item next to a Z55–Z65 code, in one sentence.
          for (const sentence of text.split(/(?<=[.;!?])\s+|\n+/)) {
            const items = [...new Set([...sentence.matchAll(SDOH_ITEM_RE)].map((m) => m[0]).filter((x) => x in sdohItemCode))];
            const codes = [...new Set([...sentence.matchAll(SDOH_CODE_RE)].map((m) => m[0]))];
            if (items.length === 1 && codes.length > 0 && !codes.includes(sdohItemCode[items[0]])) {
              p(F, `${items[0]} is paired with ${codes.join(", ")}; sdohRules.ts says ${sdohItemCode[items[0]]}`);
            }
          }
          // 6. Personal data (hashes only; never print the value).
          const ws = words(text);
          for (let i = 0; i < ws.length; i++) {
            if (denyHashes.has(sha256(ws[i])) || (i + 1 < ws.length && denyHashes.has(sha256(`${ws[i]} ${ws[i + 1]}`)))) {
              p(F, "contains a denylisted personal-data token (see scripts/prep/pii-denylist.json; value not printed)");
              break;
            }
          }
          // 7. Copying.
          for (let i = 0; i + 10 <= ws.length; i++) {
            const gram = ws.slice(i, i + 10).join(" ");
            if (ngramToFile.has(gram)) { p(F, `shares a 10-word run with ${ngramToFile.get(gram)}`); break; }
          }
        }
      }
    }

    // 5b. The home-health SDOH doubt names exactly the SDOH items of EMR v3.
    if (w.slug === "home-health") {
      const db = w.sections.flatMap((s) => s.items).find((i) => i.tags.includes("sdoh") && i.type === "qa");
      if (!db) p(W, "no SDOH doubt found");
      else {
        const named = new Set([...db.answer.matchAll(SDOH_ITEM_RE)].map((m) => m[0]));
        const want = Object.keys(sdohItemCode);
        if (named.size !== want.length || !want.every((k) => named.has(k))) p(`${W}#${db.id}`, `names ${[...named].sort().join(", ")}; sdohRules.ts has ${want.sort().join(", ")}`);
      }
    }
  }
  for (const slug of Object.keys(expected)) if (!wbSlugs.has(slug)) p(`workbook ${slug}`, "in EXPECTED but not registered");
  return problems;
}

function walkMd(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walkMd(p, out);
    else if (e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

function buildContext() {
  const types = loadModule(join(ROOT, "lib/data/prep/types.ts"));
  const { SDOH_ITEM_CODE } = loadModule(join(ROOT, "lib/emr-practice/sdohRules.ts"));
  const deny = JSON.parse(readFileSync(join(ROOT, "scripts/prep/pii-denylist.json"), "utf8"));
  if (!Array.isArray(deny.sha256) || deny.sha256.some((h) => !/^[0-9a-f]{64}$/.test(h))) throw new Error("pii-denylist.json: sha256 must be an array of 64-char hex hashes");

  const ngramToFile = new Map();
  const corpus = [
    ...walkMd(join(ROOT, "public/content")),
    ...readdirSync(join(ROOT, "lib/data/interview-bank")).filter((f) => f.endsWith(".ts") && f !== "types.ts" && f !== "index.ts").map((f) => join(ROOT, "lib/data/interview-bank", f)),
  ];
  for (const f of corpus) {
    const w = words(readFileSync(f, "utf8"));
    for (let i = 0; i + 10 <= w.length; i++) {
      const gram = w.slice(i, i + 10).join(" ");
      if (!ngramToFile.has(gram)) ngramToFile.set(gram, f.slice(ROOT.length + 1).replace(/\\/g, "/"));
    }
  }
  return {
    types: [...types.ITEM_TYPES], levels: [...types.LEVELS], statuses: [...types.VERIFICATION_STATUSES],
    icd: loadIcd10Data(ROOT), sdohItemCode: SDOH_ITEM_CODE, denyHashes: new Set(deny.sha256),
    resolves: createResolver(ROOT), fileExists: (rel) => existsSync(join(ROOT, rel)), ngramToFile, expected: EXPECTED,
  };
}

function selfTest(workbooks, ctx) {
  let fail = 0;
  const clone = () => JSON.parse(JSON.stringify(workbooks));
  const expectHit = (name, mutate, needle) => {
    const wb = clone(); mutate(wb);
    const probs = checkWorkbooks(wb, ctx);
    if (!probs.some((x) => x.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); }
  };
  const hh = (wb) => wb.find((w) => w.slug === "home-health");
  const first = (wb, sec) => hh(wb).sections.find((s) => s.slug === sec).items[0];

  if (checkWorkbooks(clone(), ctx).length) { fail++; console.log("  FAIL: real data is not clean"); }
  expectHit("non-billable full code", (wb) => { first(wb, "doubts").answer += " Code Z59.86 here."; }, "Z59.86");
  expectHit("dash family accepted, bad family caught", (wb) => { first(wb, "doubts").answer += " See Z59.1- and U99.9-."; }, "U99.9");
  expectHit("unknown category", (wb) => { first(wb, "doubts").answer += " Range Z55 to U98."; }, "\"U98\"");
  expectHit("SDOH item with the wrong code", (wb) => { first(wb, "doubts").answer += " D0700 leads to Z60.2 here."; }, "sdohRules.ts says Z60.4");
  expectHit("SDOH doubt missing an item", (wb) => {
    const db = hh(wb).sections.flatMap((s) => s.items).find((i) => i.tags.includes("sdoh"));
    db.answer = db.answer.replace(/A1255/g, "the transport item");
  }, "sdohRules.ts has");
  expectHit("count drift vs README", (wb) => { hh(wb).sections[0].items.pop(); }, "README says 9");
  expectHit("term drift vs README", (wb) => { first(wb, "glossary").terms.pop(); }, "README says 55");
  expectHit("duplicate id", (wb) => { const s = hh(wb).sections[0]; s.items[1].id = s.items[0].id; }, "duplicate item id");
  expectHit("reserved section slug", (wb) => { hh(wb).sections[0].slug = "print"; }, "section slug is not allowed");
  expectHit("type without renderer", (wb) => { first(wb, "doubts").type = "practice-chart"; }, "has no renderer");
  expectHit("volatile but only author-reviewed", (wb) => { const i = first(wb, "doubts"); i.volatile = { lastChecked: "2026-12-18" }; i.verification.status = "author-reviewed"; }, "volatile item");
  expectHit("source-checked without a source", (wb) => { const i = first(wb, "doubts"); i.sources = []; i.verification.status = "source-checked"; }, "no source cited");
  expectHit("broken link", (wb) => { hh(wb).links.push({ label: "x", href: "/academies/healthcare/no-such-tech" }); }, "does not resolve");
  // A planted fake token, hashed in memory only — never written to disk.
  const planted = "zqxplantedtoken";
  const ctxDeny = { ...ctx, denyHashes: new Set([sha256(planted)]) };
  { const wb = clone(); first(wb, "doubts").answer += ` ${planted}`; if (!checkWorkbooks(wb, ctxDeny).some((x) => x.includes("denylisted") && !x.includes(planted))) { fail++; console.log("  FAIL: denylist hit not caught, or value printed"); } }
  // Copying: plant a 10-word run in memory.
  const gram = "alpha bravo charlie delta echo foxtrot golf hotel india juliet";
  const ctxCopy = { ...ctx, ngramToFile: new Map([[gram, "fixture.md"]]) };
  { const wb = clone(); first(wb, "doubts").answer += ` ${gram}`; if (!checkWorkbooks(wb, ctxCopy).some((x) => x.includes("fixture.md"))) { fail++; console.log("  FAIL: copied run not caught"); } }

  console.log(fail ? `check:prep self-test — ${fail} failed` : "check:prep self-test — all checks passed.");
  process.exit(fail ? 1 : 0);
}

// Owner helper: hash names from a file OUTSIDE the repo (one per line) into
// lowercase-token hashes for pii-denylist.json. Prints hashes only.
function hashFile(path) {
  const out = new Set();
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const ws = words(line);
    ws.forEach((w) => out.add(sha256(w)));
    for (let i = 0; i + 1 < ws.length; i++) out.add(sha256(`${ws[i]} ${ws[i + 1]}`));
  }
  console.log(JSON.stringify([...out], null, 2));
}

const args = process.argv.slice(2);
if (args[0] === "--hash-file") { hashFile(args[1]); process.exit(0); }
const { prepWorkbooks } = loadModule(join(ROOT, "lib/data/prep/index.ts"));
const ctx = buildContext();
if (args.includes("--self-test")) selfTest(prepWorkbooks, ctx);

const problems = checkWorkbooks(prepWorkbooks, ctx);
const items = prepWorkbooks.reduce((n, w) => n + w.sections.reduce((m, s) => m + s.items.length, 0), 0);
console.log(`check:prep — ${prepWorkbooks.length} workbook(s), ${items} items, ${ctx.denyHashes.size} denylist hash(es).`);
if (problems.length) {
  console.error(`\nFAIL — ${problems.length} problem(s):`);
  for (const x of problems) console.error(`  - ${x}`);
  process.exit(1);
}
console.log("check:prep — schema, README parity, links, ICD-10-CM, SDOH, personal data and copying: Pass.");
