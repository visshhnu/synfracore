// NAV1 workbook wayfinding gate (2027-01-02). Run with:
//   npm run check:prep-nav   (self-test: node scripts/check-prep-nav.mjs --self-test)
//
// For every prep workbook (review workbooks too):
// 1. Data: section slugs are unique; the Prev/Next chain from section 1
//    visits every section exactly once, in order, and each section's
//    position is its index + 1 of the section count; the last section has a
//    finish step whose first link is the workbook's /practice mock, and that
//    practice set exists.
// 2. Built HTML (when .next/server/app holds a NAV1 build): each section page
//    shows "Section N of M" with the right N, links its previous and next
//    section, and the last section links every finish mock; a section whose
//    banner is over the LONG_BANNER limit shows "About the practice setup";
//    every section page has the top strip and the "All sections" menu
//    except those listed in NO_NAV1 (over their page-weight limit with
//    them), which must have neither and no "Section N of M";
//    the workbook home links section 1 with "Start:". A build from before
//    NAV1 (no "Section 1 of" anywhere) is a note, not a failure, like
//    check:page-weight --if-built.
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const APP = join(ROOT, ".next", "server", "app");

function loadModule(entry) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-prep-nav-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, entry)], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs"));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** Pure: the section chain, positions and finish step of one workbook. */
export function chainProblems(w, nav, practiceSlugs) {
  const out = [];
  const P = (m) => out.push(`${w.slug}: ${m}`);
  const slugs = w.sections.map((s) => s.slug);
  if (!slugs.length) { P("has no sections"); return out; }
  if (new Set(slugs).size !== slugs.length) P("two sections share a slug");
  const seen = [];
  for (let s = w.sections[0], guard = 0; s && guard <= slugs.length; guard++) {
    const pos = nav.sectionPosition(w, s.slug);
    if (pos.m !== slugs.length) P(`${s.slug}: shows "of ${pos.m}", the workbook has ${slugs.length} sections`);
    if (pos.n !== seen.length + 1) P(`${s.slug}: shows "Section ${pos.n}", it is section ${seen.length + 1} in the chain`);
    if (pos.next && nav.sectionPosition(w, pos.next.slug).prev?.slug !== s.slug) P(`${s.slug} → ${pos.next.slug}: the next section's Prev does not lead back`);
    seen.push(s.slug);
    s = pos.next;
  }
  if (seen.length !== slugs.length || seen.some((s, i) => s !== slugs[i])) P(`the Prev/Next chain visits ${seen.length} of ${slugs.length} sections in order`);
  const mocks = nav.finishMocks(w);
  if (!w.mockTest) P("has no mock test for the finish step");
  else {
    if (mocks[0]?.href !== `/practice/${w.mockTest.setSlug}`) P("the finish step does not start with the workbook's mock test");
    if (!practiceSlugs.has(w.mockTest.setSlug)) P(`the mock test set "${w.mockTest.setSlug}" does not exist`);
  }
  for (const m of mocks.filter((m) => m.href.startsWith(`/prep/${w.slug}/`))) if (!slugs.includes(m.href.split("/").pop())) P(`finish link ${m.href} is not a section`);
  return out;
}

/** Pure: one built section page against its expected position and links. */
export function sectionHtmlProblems(w, s, html, nav, bannerLong) {
  const out = [];
  const P = (m) => out.push(`${w.slug}/${s.slug}: ${m}`);
  const { n, m, prev, next } = nav.sectionPosition(w, s.slug);
  const label = nav.positionLabel(n, m);
  const listed = !nav.hasNav1(w.slug, s.slug);
  const strip = html.includes('class="pn-strip');
  const menu = html.includes("<summary>All sections</summary>");
  if (listed) {
    if (strip || /Section \d+ of \d+/.test(html)) P('is listed in NO_NAV1 but shows the top strip');
    if (menu) P('is listed in NO_NAV1 but shows the "All sections" menu');
  } else {
    if (!strip) P("has no top strip");
    if (!menu) P('has no "All sections" menu');
    if (!html.includes(label)) P(`does not show "${label}"`);
    for (const other of [...html.matchAll(/Section (\d+) of (\d+)/g)]) if (other[0] !== label) { P(`shows "${other[0]}", expected "${label}"`); break; }
  }
  const href = (p) => `href="${p}"`;
  if (prev && !html.includes(href(`/prep/${w.slug}/${prev.slug}`))) P(`does not link its previous section ${prev.slug}`);
  if (next && !html.includes(href(`/prep/${w.slug}/${next.slug}`))) P(`does not link its next section ${next.slug}`);
  if (!next) {
    if (!html.includes("Next: take the mock test")) P('the last section has no "Next: take the mock test" step');
    for (const mk of nav.finishMocks(w)) if (!html.includes(href(mk.href))) P(`the last section does not link ${mk.href}`);
    if (!html.includes(href(`/prep/${w.slug}`))) P("the last section does not link back to the workbook home");
  }
  if (bannerLong && !html.includes("About the practice setup")) P('a long banner is not collapsed into "About the practice setup"');
  return out;
}

/** Pure: the workbook home's numbered list and Start link. */
export function homeHtmlProblems(w, html) {
  const out = [];
  const first = w.sections[0];
  if (first && !(html.includes(`href="/prep/${w.slug}/${first.slug}"`) && html.includes("Start: "))) out.push(`${w.slug}: the workbook home has no "Start:" link to section 1`);
  if (first && !html.includes(`1. `)) out.push(`${w.slug}: the workbook home's section cards are not numbered`);
  return out;
}

const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : null);

function main() {
  const { allPrepWorkbooks } = loadModule("lib/data/prep/index.ts");
  const nav = loadModule("lib/data/prep/nav.ts");
  const { bannerText } = loadModule("lib/data/prep/review.ts");
  const { allPracticeSets } = loadModule("lib/data/practice/index.ts");
  const practiceSlugs = new Set(allPracticeSets.map((p) => p.slug));
  const problems = [];
  const notes = [];
  let sections = 0;
  for (const w of allPrepWorkbooks) { problems.push(...chainProblems(w, nav, practiceSlugs)); sections += w.sections.length; }

  let htmlChecked = 0;
  if (!existsSync(APP)) notes.push("built HTML not checked: no build output (.next/server/app)");
  else {
    const pages = allPrepWorkbooks.flatMap((w) => w.sections.map((s) => ({ w, s, html: read(join(APP, "prep", w.slug, `${s.slug}.html`)) })));
    if (!pages.some((p) => p.html?.includes("Section 1 of"))) notes.push("built HTML not checked: the build predates NAV1 (no \"Section 1 of\" in any section page)");
    else {
      for (const { w, s, html } of pages) {
        if (html === null) { problems.push(`${w.slug}/${s.slug}: no prerendered HTML in the build`); continue; }
        const long = bannerText(w, s.items.map((i) => i.id)).length > nav.LONG_BANNER;
        problems.push(...sectionHtmlProblems(w, s, html, nav, long));
        htmlChecked++;
      }
      for (const w of allPrepWorkbooks) {
        const html = read(join(APP, "prep", `${w.slug}.html`));
        if (html === null) problems.push(`${w.slug}: no prerendered workbook home in the build`);
        else problems.push(...homeHtmlProblems(w, html));
      }
    }
  }
  if (problems.length) { console.log(`check:prep-nav — FAIL, ${problems.length} problem(s):`); for (const p of problems) console.log(`  - ${p}`); process.exit(1); }
  for (const n of notes) console.log(`  note: ${n}`);
  for (const key of nav.NO_NAV1) { const [wb, sec] = key.split("/"); if (!allPrepWorkbooks.find((w) => w.slug === wb)?.sections.some((s) => s.slug === sec)) { console.log(`check:prep-nav — FAIL: NO_NAV1 lists ${key}, which is not a section`); process.exit(1); } }
  console.log(`check:prep-nav — OK: ${allPrepWorkbooks.length} workbooks, ${sections} sections; every Prev/Next chain is complete and in order; every last section finishes with its workbook's mock${htmlChecked ? `; ${htmlChecked} built section pages show the right "Section N of M" and links` : ""}.`);
}

function selfTest() {
  const nav = loadModule("lib/data/prep/nav.ts");
  let fail = 0, cases = 0;
  const H = (name, probs, needle) => { cases++; if (!probs.some((p) => p.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  const C = (name, probs) => { cases++; if (probs.length) { fail++; console.log(`  FAIL: ${name} — flagged: ${probs[0]}`); } };
  const sec = (slug, title = slug) => ({ slug, title, items: [] });
  const wb = (sections, mock = "m-set") => ({ slug: "wb", sections, ...(mock ? { mockTest: { setSlug: mock, title: "Mock test" } } : {}) });
  const sets = new Set(["m-set"]);
  const good = wb([sec("a"), sec("b"), sec("c")]);
  C("clean chain", chainProblems(good, nav, sets));
  H("duplicate slug", chainProblems(wb([sec("a"), sec("a")]), nav, sets), "share a slug");
  H("no mock", chainProblems(wb([sec("a")], null), nav, sets), "no mock test");
  H("mock set missing", chainProblems(wb([sec("a")], "gone"), nav, sets), 'set "gone" does not exist');
  H("broken position", chainProblems(good, { ...nav, sectionPosition: (w, s) => ({ ...nav.sectionPosition(w, s), n: 1 }) }, sets), 'shows "Section 1"');
  H("broken chain", chainProblems(good, { ...nav, sectionPosition: (w, s) => ({ ...nav.sectionPosition(w, s), next: s === "a" ? w.sections[2] : nav.sectionPosition(w, s).next }) }, sets), "chain visits 2 of 3");
  const withB = wb([sec("a"), sec("full-loop", "Mock B: a full loop"), sec("z")]);
  const mb = nav.finishMocks(withB);
  cases++; if (mb.length !== 2 || mb[1].href !== "/prep/wb/full-loop") { fail++; console.log("  FAIL: Mock B section not in the finish step"); }
  const link = (p) => `<a href="${p}">x</a>`;
  const MENU = "<summary>All sections</summary>";
  const STRIP = '<nav class="pn-strip no-print">';
  const okMid = `${STRIP}<span>Section 2 of 3 · WB</span>${MENU}${link("/prep/wb/a")}${link("/prep/wb/c")}`;
  C("clean middle page", sectionHtmlProblems(good, good.sections[1], okMid, nav, false));
  H("wrong N", sectionHtmlProblems(good, good.sections[1], okMid.replace("Section 2", "Section 3"), nav, false), 'does not show "Section 2 of 3"');
  H("two labels", sectionHtmlProblems(good, good.sections[1], `${okMid} Section 1 of 3`, nav, false), 'shows "Section 1 of 3"');
  H("missing next link", sectionHtmlProblems(good, good.sections[1], okMid.replace(link("/prep/wb/c"), ""), nav, false), "next section c");
  const okLast = `${STRIP}Section 3 of 3 ${MENU}${link("/prep/wb/b")} Next: take the mock test ${link("/practice/m-set")}${link("/prep/wb")}`;
  C("clean last page", sectionHtmlProblems(good, good.sections[2], okLast, nav, false));
  H("last page without the mock", sectionHtmlProblems(good, good.sections[2], okLast.replace(link("/practice/m-set"), ""), nav, false), "does not link /practice/m-set");
  H("last page without Mock B", sectionHtmlProblems(withB, withB.sections[2], okLast.replace("Section 3 of 3", "Section 3 of 3"), nav, false), "does not link /prep/wb/full-loop");
  H("menu missing", sectionHtmlProblems(good, good.sections[1], okMid.replace(MENU, ""), nav, false), 'no "All sections" menu');
  H("strip missing", sectionHtmlProblems(good, good.sections[1], okMid.replace(STRIP, ""), nav, false), "no top strip");
  const listed = { ...nav, hasNav1: (w, s) => s !== "b" };
  const bare = `${link("/prep/wb/a")}${link("/prep/wb/c")}`;
  C("listed page with bottom Prev/Next only", sectionHtmlProblems(good, good.sections[1], bare, listed, false));
  H("listed page still shows the menu", sectionHtmlProblems(good, good.sections[1], `${MENU}${bare}`, listed, false), 'NO_NAV1 but shows the "All sections" menu');
  H("listed page still shows the strip", sectionHtmlProblems(good, good.sections[1], `${STRIP}<span>Section 2 of 3</span>${bare}`, listed, false), "NO_NAV1 but shows the top strip");
  H("listed page loses its bottom Next", sectionHtmlProblems(good, good.sections[1], link("/prep/wb/a"), listed, false), "next section c");
  H("long banner not collapsed", sectionHtmlProblems(good, good.sections[1], okMid, nav, true), "About the practice setup");
  C("clean home", homeHtmlProblems(good, `Start: a ${link("/prep/wb/a")} 1. a`));
  H("home without Start", homeHtmlProblems(good, `${link("/prep/wb/a")} 1. a`), '"Start:"');
  const rt = (done) => nav.resumeTarget([{ slug: "a", itemIds: ["a1", "a2"] }, { slug: "b", itemIds: ["b1"] }, { slug: "c", itemIds: ["c1"] }], new Set(done));
  const eq = (name, got, want) => { cases++; if (JSON.stringify(got) !== JSON.stringify(want)) { fail++; console.log(`  FAIL: ${name} — got ${JSON.stringify(got)}`); } };
  eq("nothing ticked → start at 1", rt([]), { kind: "start", index: 0 });
  eq("last ticked section unfinished → continue there", rt(["a1"]), { kind: "continue", index: 0 });
  eq("last ticked section finished → next unfinished", rt(["a1", "a2"]), { kind: "continue", index: 1 });
  eq("wraps to an earlier unfinished section", rt(["b1", "c1"]), { kind: "continue", index: 0 });
  eq("all ticked → none", rt(["a1", "a2", "b1", "c1"]), null);
  console.log(fail ? `check:prep-nav self-test — ${fail} FAIL` : `check:prep-nav self-test — OK (${cases} cases)`);
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) selfTest();
else main();
