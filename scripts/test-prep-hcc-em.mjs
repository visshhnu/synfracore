// Risk Adjustment (HCC) & E/M prep workbook gate (PREP17, 2026-12-29). Run:
//   npm run test:prep-hcc-em      (self-test: node scripts/test-prep-hcc-em.mjs --self-test)
// Runs on the .nvmrc Node (22) and on Node 24: plain node: APIs only.
//
// 1. Counts: 16 sections (the 15 charts span two pages), 187 items (EXPECTED per section), mock 40
//    questions with the premium label.
// 2. ICD-10-CM: data/hcc-em/icd10cm-order-2027-subset.txt hashes to
//    provenance.json; every code the workbook and mock name is a line in it;
//    every chart answer-key code is billable (flag 1), its short description
//    is there, and its long description equals both the subset line and
//    data/icd10cm/fy2027-billable-codes.tsv (two independent cuts of the
//    FY 2027 files).
// 3. HCC (V28): every code in hcc.ts is in the ICD subset; every "HCC n" in
//    the workbook and mock is a claim or a label in hcc.ts.
//    data/hcc-em/v28-2027-midyear-final-subset.csv (verbatim lines of the CMS
//    "2027 Midyear_Final ICD-10-CM Mappings" CSV; SHA-256 in provenance.json)
//    must hash to provenance, carry the CMS title and header rows, and give
//    every claim exactly its V28 HCC set (a code absent from the CMS file
//    must be listed in provenance's absentCodes, and maps to none). Every
//    code the workbook names must be in the subset or in absentCodes.
//    Labels (V28_LABELS) and hierarchies (V28_DROPS) must equal
//    data/hcc-em/v28-labels-2024.tsv (2024 CMS-HCC model tables, CY 2024
//    Rate Announcement), which also hashes to provenance.
// 4. E/M teaching aid: mdmLevel against a brute-force 2-of-3 over all 64
//    combinations; dataLevel, codeByTime, officeCode, units99417 and unitsG2212 against
//    fixed cases; every chart's stored E/M level equals the computed one; the
//    e01 table equals OFFICE_TIME_MIN.
// 5. CPT/HCPCS: every code number in the workbook and mock is in
//    data/hcc-em/pfs2027-codes.json with at least one source.
// 7. The reviewer pack (docs/review/PREP17-coder-review.md) lists every item.
// 6. Hidden while in review: the workbook, its mock and its path have
//    status "review"; none is in the listed registries (prepWorkbooks,
//    practiceSets, learningPaths), the /interview strip, any entry-point
//    card, the sitemap or a roadmap's path; the Home Health workbook's link
//    to it is dropped by visibleLinks; its pages set REVIEW_ROBOTS (noindex);
//    no listed page's source links to it.
//    Launched (PREP17 launch, 2027-01-01): once the workbook has no status,
//    the mock and the path must have none either (all three launch in one
//    commit); all three are in the listed registries; the path's roadmap is
//    risk-adjustment-coder (and that roadmap shows it); a review record
//    (role + credential + date, no name) covers every section; the
//    /interview strip, the entry-point cards on both coder roadmaps and the
//    Home Health workbook's link show it; no review prefix covers it.
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const WB = "hcc-em", MOCK = "prep-hcc-em-mock", PATH = "hcc-em-coder", ROADMAP = "risk-adjustment-coder";

function loadModule(entryPoint) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-hcc-em-"));
  const out = join(dir, "mod.cjs");
  try {
    const r = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent", external: ["next", "next/*"] });
    writeFileSync(out, r.outputFiles[0].contents);
    return require(out);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export const EXPECTED = {
  "one-hour-plan": 1, doubts: 8, "icd10-risk": 16, "ra-basics": 16, "v28-py2027": 12, documentation: 16, audits: 12,
  "em-foundations": 16, "em-practice": 16, charts: 8, "charts-2": 7, "tools-ai": 8, "interview-questions": 35, "coding-tests": 4, "hr-round": 8, "study-plan": 4,
};
const MOCK_COUNT = 40;
const DOTTED = /\b[A-Z]\d{2}\.[A-Z0-9]{1,4}\b/g;
const CPT_HCPCS = /\b(?:99\d{3}|[A-V]\d{4})\b/g;
const HCC_NUM = /\bHCCs? (\d{1,3})\b/g;
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

/** Every text string in an object tree (item fields, mock questions). */
function strings(x, out = []) {
  if (typeof x === "string") out.push(x);
  else if (Array.isArray(x)) for (const v of x) strings(v, out);
  else if (x && typeof x === "object") for (const v of Object.values(x)) strings(v, out);
  return out;
}

export function parseOrderLines(text) {
  const m = new Map();
  for (const line of text.split(/\r?\n/)) {
    if (line.length < 16) continue;
    const raw = line.slice(6, 13).trim();
    const code = raw.length > 3 ? `${raw.slice(0, 3)}.${raw.slice(3)}` : raw;
    m.set(code, { billable: line[14] === "1", short: line.slice(16, 76).trim(), long: line.slice(77).trim() });
  }
  return m;
}

/** One CSV line (CMS quoting: "" inside quotes). */
export function splitCsv(line) {
  const out = []; let f = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ",") { out.push(f); f = ""; } else f += c;
  }
  out.push(f);
  return out;
}
const dotted = (c) => (c.length > 3 ? `${c.slice(0, 3)}.${c.slice(3)}` : c);

/** The CMS mapping subset: title rows + verbatim data rows. Map dotted code → sorted V28 HCC numbers. */
export function parseV28(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.length);
  const header = splitCsv(lines[3] ?? "");
  const iV28 = header.indexOf("CMS-HCC Model Category V28");
  const codes = new Map();
  for (const l of lines.slice(4)) {
    const f = splitCsv(l);
    const code = dotted(f[0]);
    const set = codes.get(code) ?? [];
    if (f[iV28]) set.push(Number(f[iV28]));
    codes.set(code, [...new Set(set)].sort((a, b) => a - b));
  }
  return { title: lines[0] ?? "", scope: lines[1] ?? "", header, iV28, codes };
}

/** Labels/hierarchy file: "label<TAB>n<TAB>text" and "drops<TAB>n<TAB>a,b". */
export function parseLabels(text) {
  const labels = new Map(), drops = new Map();
  for (const l of text.split(/\r?\n/)) {
    if (!l || l.startsWith("#")) continue;
    const [k, n, v] = l.split("\t");
    if (k === "label") labels.set(Number(n), v);
    else if (k === "drops") drops.set(Number(n), v.split(",").map(Number));
  }
  return { labels, drops };
}

/** Pure: all checks over loaded data. Returns { problems, notes }. */
export function check(d) {
  const P = [], N = [];
  const p = (m) => P.push(m);
  const { wb, listed, mock, listedSets, paths, listedPaths, em, charts, hcc, order, orderSha, prov, billableTsv, codeDescriptions, cptList, v28, v28Sha, labelsFile, labelsSha, hidden, launch } = d;

  // 1. Counts
  if (!wb) { p(`workbook "${WB}" is not registered`); return { problems: P, notes: N }; }
  const got = Object.fromEntries(wb.sections.map((s) => [s.slug, s.items.length]));
  for (const [s, n] of Object.entries(EXPECTED)) if (got[s] !== n) p(`counts: section ${s} has ${got[s] ?? "no"} items (expected ${n})`);
  for (const s of Object.keys(got)) if (!(s in EXPECTED)) p(`counts: unexpected section ${s}`);
  const items = wb.sections.flatMap((s) => s.items);
  if (items.length !== 187) p(`counts: ${items.length} items (expected 187)`);
  if (!mock) p(`mock ${MOCK} is not registered`);
  else {
    if (mock.questions.length !== MOCK_COUNT) p(`counts: mock has ${mock.questions.length} questions (expected ${MOCK_COUNT})`);
    if (!mock.premiumLabel) p("mock: premium label missing");
  }

  // 2. ICD-10-CM subset
  if (orderSha !== prov.icd10cmOrderSubset.sha256) p(`icd: subset SHA-256 ${orderSha} differs from provenance.json`);
  const allText = [...strings(items), ...strings(mock?.questions ?? [])].join("\n");
  const named = new Set([...allText.matchAll(DOTTED)].map((m) => m[0]));
  for (const c of named) if (!order.has(c)) p(`icd: ${c} is named but not in the FY 2027 order subset`);
  const chartCodes = charts.flatMap((c) => c.codes.map((x) => x.code));
  for (const c of new Set(chartCodes)) {
    const o = order.get(c);
    if (!o) continue;
    if (!o.billable) p(`icd: chart code ${c} is not billable in FY 2027`);
    if (!o.short) p(`icd: ${c} has no short description in the subset`);
    if (billableTsv.get(c) !== o.long) p(`icd: ${c} long description differs between the subset and fy2027-billable-codes.tsv`);
    if (codeDescriptions[c] !== o.long) p(`icd: codeDescriptions.ts ${c} is not the FY 2027 description`);
  }

  // 3. HCC claims
  const claimCodes = new Set(hcc.HCC_CLAIMS.map((c) => c.code));
  for (const c of claimCodes) if (!order.has(c)) p(`hcc: claim code ${c} is not in the FY 2027 order subset`);
  for (const ch of charts) for (const x of ch.codes) if (!claimCodes.has(x.code)) p(`hcc: chart ${ch.id} code ${x.code} has no row in hcc.ts`);
  const knownNums = new Set([...hcc.HCC_CLAIMS.flatMap((c) => c.v28), ...Object.keys(hcc.V28_LABELS).map(Number)]);
  for (const m of allText.matchAll(HCC_NUM)) if (!knownNums.has(Number(m[1]))) p(`hcc: "HCC ${m[1]}" is in the text but not in hcc.ts`);
  for (const n of hcc.HCC_CLAIMS.flatMap((c) => c.v28)) if (!hcc.V28_LABELS[n]) p(`hcc: HCC ${n} has no label in hcc.ts`);
  const vp = prov.v28Mapping ?? {};
  if (!v28) p("hcc: data/hcc-em/v28-2027-midyear-final-subset.csv is missing");
  else {
    if (v28Sha !== vp.subsetSha256) p("hcc: the V28 subset does not match its SHA-256 in provenance.json (edited by hand?)");
    if (!/ICD-10-CM Codes, ESRD, CMS-HCC and RxHCC Models/.test(v28.title) || !/FY2027/.test(v28.scope) || v28.iV28 < 0) p("hcc: the V28 subset lost the CMS title/header rows or is not the FY2027 (midyear/final) file");
    const absent = new Set(vp.absentCodes ?? []);
    for (const c of hcc.HCC_CLAIMS) {
      const real = v28.codes.get(c.code) ?? (absent.has(c.code) ? [] : undefined);
      if (real === undefined) { p(`hcc: ${c.code} is neither in the V28 subset nor listed as absent from the CMS file`); continue; }
      const mine = [...c.v28].sort((a, b) => a - b);
      if (JSON.stringify(real) !== JSON.stringify(mine)) p(`hcc: ${c.code} maps to ${real.length ? real.map((n) => `HCC ${n}`).join(" + ") : "no payment HCC"} in the CMS 2027 file, hcc.ts says ${mine.length ? mine.map((n) => `HCC ${n}`).join(" + ") : "none"}`);
    }
    for (const c of named) if (!v28.codes.has(c) && !absent.has(c)) p(`hcc: ${c} is named but neither in the V28 subset nor listed as absent`);
    for (const c of absent) if (v28.codes.has(c)) p(`hcc: ${c} is listed as absent but is in the V28 subset`);
  }
  if (!labelsFile) p("hcc: data/hcc-em/v28-labels-2024.tsv is missing");
  else {
    if (labelsSha !== vp.labelsSha256) p("hcc: v28-labels-2024.tsv does not match its SHA-256 in provenance.json");
    for (const [n, label] of Object.entries(hcc.V28_LABELS)) if (labelsFile.labels.get(Number(n)) !== label) p(`hcc: HCC ${n} label "${label}" differs from the 2024 model table ("${labelsFile.labels.get(Number(n)) ?? "missing"}")`);
    for (const [n, low] of Object.entries(hcc.V28_DROPS)) if (JSON.stringify(labelsFile.drops.get(Number(n))) !== JSON.stringify(low)) p(`hcc: hierarchy for HCC ${n} differs from the 2024 model table`);
  }
  N.push(`HCC: ${hcc.HCC_CLAIMS.length} claim(s) checked against the CMS 2027 Midyear/Final mapping subset; ${Object.keys(hcc.V28_LABELS).length} labels and ${Object.keys(hcc.V28_DROPS).length} hierarchies against the 2024 model tables.`);

  // 4. E/M teaching aid
  const L = em.MDM_LEVELS;
  for (const a of L) for (const b of L) for (const c of L) {
    const brute = [...L].reverse().find((lvl) => [a, b, c].filter((x) => L.indexOf(x) >= L.indexOf(lvl)).length >= 2);
    if (em.mdmLevel({ problems: a, data: b, risk: c }) !== brute) p(`em: mdmLevel(${a}, ${b}, ${c}) is not the 2-of-3 level ${brute}`);
  }
  const D = (tests, historian = false, interpretation = false, discussion = false) => ({ tests, historian, interpretation, discussion });
  const dataCases = [[D(0), "straightforward"], [D(1), "straightforward"], [D(2), "low"], [D(0, true), "low"], [D(3), "moderate"], [D(2, true), "moderate"], [D(0, false, true), "moderate"], [D(0, false, false, true), "moderate"], [D(3, false, true), "high"], [D(1, false, true, true), "high"], [D(2, true, false, true), "high"]];
  for (const [facts, want] of dataCases) if (em.dataLevel(facts) !== want) p(`em: dataLevel(${JSON.stringify(facts)}) = ${em.dataLevel(facts)}, expected ${want}`);
  const timeCases = [["new", 14, null], ["new", 15, "99202"], ["new", 44, "99203"], ["new", 45, "99204"], ["new", 60, "99205"], ["established", 9, null], ["established", 10, "99212"], ["established", 29, "99213"], ["established", 30, "99214"], ["established", 40, "99215"]];
  for (const [pt, min, want] of timeCases) if (em.codeByTime(pt, min) !== want) p(`em: codeByTime(${pt}, ${min}) = ${em.codeByTime(pt, min)}, expected ${want}`);
  const want417 = [["new", 74, 0], ["new", 75, 1], ["new", 89, 1], ["new", 90, 2], ["established", 54, 0], ["established", 55, 1], ["established", 70, 2]];
  for (const [pt, min, n] of want417) if (em.units99417(pt, min) !== n) p(`em: units99417(${pt}, ${min}) = ${em.units99417(pt, min)}, expected ${n}`);
  // G2212 (Medicare): from 89 min new / 69 min established, +1 unit per further full 15 min.
  const wantG2212 = [["new", 74, 0], ["new", 88, 0], ["new", 89, 1], ["new", 103, 1], ["new", 104, 2], ["new", 119, 3], ["established", 54, 0], ["established", 68, 0], ["established", 69, 1], ["established", 83, 1], ["established", 84, 2], ["established", 99, 3]];
  for (const [pt, min, n] of wantG2212) if (em.unitsG2212(pt, min) !== n) p(`em: unitsG2212(${pt}, ${min}) = ${em.unitsG2212(pt, min)}, expected ${n}`);
  const oc = em.officeCode("established", "moderate", 45);
  if (oc?.code !== "99215" || oc.basis !== "time") p("em: officeCode should pick time when it supports a higher level");
  if (em.officeCode("established", "high", 20)?.code !== "99215") p("em: officeCode should keep the MDM level when time is lower");
  for (const c of charts) {
    const got2 = d.computedEm(c);
    if (got2 !== c.em) p(`em: chart ${c.id} stores ${c.em} but the teaching aid computes ${got2}`);
  }
  for (const it of items) if (it.type === "chart" && (!it.findingsLabel || /OASIS|POC/.test(it.findingsLabel))) p(`charts: ${it.id} has no findingsLabel (would show the Home Health "OASIS / POC findings" heading)`);
  const e01 = items.find((i) => i.id === "e01");
  for (const row of e01?.body?.find((b) => b.table)?.table.rows ?? []) {
    const min = em.OFFICE_TIME_MIN[row[0]];
    if (min !== undefined && row[3] !== `${min} min`) p(`em: e01 row ${row[0]} shows "${row[3]}", OFFICE_TIME_MIN says ${min}`);
  }

  // 5. CPT/HCPCS code numbers
  for (const c of new Set([...allText.matchAll(CPT_HCPCS)].map((m) => m[0]))) {
    if (!cptList.codes[c]?.foundIn?.length) p(`cpt/hcpcs: ${c} is not in data/hcc-em/pfs2027-codes.json with a source`);
  }

  // 7. Reviewer pack lists every item (regenerate: node scripts/prep/hcc-em-review-pack.mjs).
  for (const i of items) if (!d.pack.includes(`| ${i.id} |`)) p(`review pack: item ${i.id} is missing from docs/review/PREP17-coder-review.md (regenerate it)`);

  // 6. Hidden while in review, or launched (all three together)
  if (wb.status !== "review") {
    N.push("review gate: LAUNCHED (workbook, mock and path listed; launch checks run, hidden checks skipped)");
    if (mock?.status) p(`launch: the mock still has status "${mock.status}" (launch all three together)`);
    const path = paths.find((x) => x.slug === PATH);
    if (!path) p(`launch: path ${PATH} is missing`);
    else {
      if (path.status) p(`launch: the path still has status "${path.status}" (launch all three together)`);
      if (path.roadmap !== ROADMAP) p(`launch: the path's roadmap is "${path.roadmap}", expected "${ROADMAP}"`);
    }
    if (!listed.some((w) => w.slug === WB)) p("launch: workbook is not in prepWorkbooks (listed)");
    if (!listedSets.some((s) => s.slug === MOCK)) p("launch: mock is not in practiceSets (listed)");
    if (!listedPaths.some((x) => x.slug === PATH)) p("launch: path is not in learningPaths (listed)");
    const covered = new Set((wb.reviews ?? []).flatMap((r) => r.sections ?? []));
    for (const s of wb.sections) if (!covered.has(s.slug)) p(`launch: section ${s.slug} is not covered by a review record`);
    for (const m of launch.problems) p(`launch: ${m}`);
  } else {
    if (mock?.status !== "review") p("hidden: the mock is not status \"review\"");
    const path = paths.find((x) => x.slug === PATH);
    if (!path) p(`hidden: path ${PATH} is not prepared`);
    else if (path.status !== "review") p("hidden: the path is not status \"review\"");
    if (listed.some((w) => w.slug === WB)) p("hidden: workbook is in prepWorkbooks (listed)");
    if (listedSets.some((s) => s.slug === MOCK)) p("hidden: mock is in practiceSets (listed)");
    if (listedPaths.some((x) => x.slug === PATH)) p("hidden: path is in learningPaths (listed)");
    for (const m of hidden.problems) p(`hidden: ${m}`);
  }
  return { problems: P, notes: N };
}

/** The launched-state checks that need the real site modules (PREP17 launch). */
function launchChecks(mods) {
  const out = [];
  const { entry, vis, pathsMod, hh, nav, rev, wb } = mods;
  // The reviewed line: on every needs-verification item of both workbooks
  // (16 hcc-em, 40 Home Health), which keep that status.
  for (const w of [wb, hh]) for (const s of w.sections) {
    const ids = s.items.map((i) => i.id);
    for (const i of s.items) if (i.verification.status === "needs-verification" && !rev.itemReviewLine(w, i, ids)) out.push(`${w.slug} ${i.id} (needs-verification) shows no reviewed line`);
  }
  const nvCount = [wb, hh].map((w) => w.sections.flatMap((s) => s.items).filter((i) => i.verification.status === "needs-verification").length);
  if (nvCount[0] !== 16 || nvCount[1] !== 40) out.push(`needs-verification counts are ${nvCount[0]} (hcc-em) and ${nvCount[1]} (home-health), expected 16 and 40 from the review record: a relabel needs a real source check and an update here`);
  if (!entry.PREP_INTERVIEW_FEATURED.includes(WB)) out.push("PREP_INTERVIEW_FEATURED does not list the workbook");
  if (!entry.featuredPrepCards(1000).some((c) => c.slug === WB)) out.push("the /interview strip does not show the workbook");
  for (const page of ["/roadmaps/healthcare-coder", `/roadmaps/${ROADMAP}`]) if (!entry.prepCardsForPath(page).some((c) => c.slug === WB)) out.push(`no entry-point card on ${page}`);
  if (!vis.visibleLinks(hh.links).some((l) => l.href === `/prep/${WB}`)) out.push("the Home Health workbook page does not show the link");
  if (!nav.roadmaps.some((r) => r.slug === ROADMAP)) out.push(`roadmap ${ROADMAP} is not in lib/data/navigation.ts`);
  if (pathsMod.pathForRoadmap(ROADMAP)?.slug !== PATH) out.push(`roadmap ${ROADMAP} does not show the path`);
  if (vis.isReviewHref(`/prep/${WB}/charts`) || vis.isReviewHref(`/practice/${MOCK}`) || vis.isReviewHref(`/paths/${PATH}`)) out.push("a review prefix still covers the workbook, mock or path");
  return { problems: out };
}

/** The hidden-while-review checks that need the real site modules. */
function hiddenChecks(mods) {
  const out = [];
  const { prep, entry, vis, pathsMod, hh } = mods;
  const allCards = entry.featuredPrepCards(1000).map((c) => c.slug);
  if (allCards.includes(WB)) out.push("/interview strip shows the workbook");
  for (const page of Object.keys(entry.PREP_ENTRY_LINKS)) if (entry.prepCardsForPath(page).some((c) => c.slug === WB)) out.push(`entry-point card on ${page}`);
  if (vis.visibleLinks(hh.links).some((l) => l.href.startsWith(`/prep/${WB}`))) out.push("the Home Health workbook page would show the link");
  for (const w of prep.prepWorkbooks) if (vis.visibleLinks(w.links).some((l) => vis.isReviewHref(l.href))) out.push(`listed workbook ${w.slug} shows a link to a review page`);
  for (const r of ["healthcare-coder", "risk-adjustment-coder"]) if (pathsMod.pathForRoadmap(r)?.slug === PATH) out.push(`roadmap ${r} would show the path`);
  if (!vis.isReviewHref(`/prep/${WB}/charts`) || !vis.isReviewHref(`/practice/${MOCK}`) || !vis.isReviewHref(`/paths/${PATH}`)) out.push("isReviewHref does not cover the workbook, mock and path");
  // Pages: noindex when in review.
  const pages = ["app/prep/[workbook]/page.tsx", "app/prep/[workbook]/[section]/page.tsx", "app/prep/[workbook]/print/page.tsx", "app/prep/[workbook]/print/[part]/page.tsx", "app/practice/[slug]/page.tsx", "app/paths/[role]/page.tsx"];
  for (const f of pages) if (!readFileSync(join(ROOT, f), "utf8").includes("REVIEW_ROBOTS")) out.push(`${f} does not set REVIEW_ROBOTS`);
  // Sitemap: reads the listed registries only.
  const sm = readFileSync(join(ROOT, "app/sitemap.ts"), "utf8");
  if (/allPrepWorkbooks|allPracticeSets|allLearningPaths/.test(sm)) out.push("app/sitemap.ts reads an all-* registry (would list review pages)");
  for (const name of ["prepWorkbooks", "practiceSets", "learningPaths"]) if (!new RegExp(`\\b${name}\\b`).test(sm)) out.push(`app/sitemap.ts no longer reads ${name} (check the review gate by hand)`);
  // Listed hubs read the listed registries.
  for (const [f, name] of [["app/prep/page.tsx", "prepWorkbooks"], ["app/practice/page.tsx", "practiceSets"], ["app/paths/page.tsx", "learningPaths"], ["components/paths/PathLinks.tsx", "learningPaths"]]) {
    const src = readFileSync(join(ROOT, f), "utf8");
    if (/allPrepWorkbooks|allPracticeSets|allLearningPaths/.test(src) || !src.includes(name)) out.push(`${f} must list from ${name} only`);
  }
  // No other source links to the review pages (prepared links are allowed only where a filter drops them).
  const ALLOWED = new Set(["lib/data/prep/entryPoints.ts", "lib/data/prep/home-health/index.ts", "lib/data/paths/index.ts", "lib/data/practice/index.ts", `lib/data/practice/sets/${MOCK}.ts`, "scripts/test-prep-hcc-em.mjs"]);
  const needles = [`/prep/${WB}`, `/paths/${PATH}`, MOCK];
  const scan = (dir) => {
    for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) { if (!["node_modules", ".next", ".open-next", ".git"].includes(e.name) && rel !== `lib/data/prep/${WB}`) scan(rel); continue; }
      if (!/\.(tsx?|mjs|md|json)$/.test(e.name) || ALLOWED.has(rel)) continue;
      const t = readFileSync(join(ROOT, rel), "utf8");
      for (const n of needles) if (t.includes(n)) out.push(`${rel} mentions "${n}" (a link from a listed page)`);
    }
  };
  for (const d of ["app", "components", "lib", "public/content"]) scan(d);
  const nav = readFileSync(join(ROOT, "lib/data/navigation.ts"), "utf8");
  if (nav.includes(WB)) out.push("lib/data/navigation.ts mentions the workbook");
  return { problems: out };
}

function load() {
  const prep = loadModule(join(ROOT, "lib/data/prep/index.ts"));
  const practice = loadModule(join(ROOT, "lib/data/practice/index.ts"));
  const pathsMod = loadModule(join(ROOT, "lib/data/paths/index.ts"));
  const entry = loadModule(join(ROOT, "lib/data/prep/entryPoints.ts"));
  const vis = loadModule(join(ROOT, "lib/data/prep/visibility.ts"));
  const em = loadModule(join(ROOT, "lib/data/prep/hcc-em/em.ts"));
  const ch = loadModule(join(ROOT, "lib/data/prep/hcc-em/charts.ts"));
  const hcc = loadModule(join(ROOT, "lib/data/prep/hcc-em/hcc.ts"));
  const { CODE_DESCRIPTIONS } = loadModule(join(ROOT, "lib/data/prep/codeDescriptions.ts"));
  const orderBuf = readFileSync(join(ROOT, "data/hcc-em/icd10cm-order-2027-subset.txt"));
  const billableTsv = new Map(readFileSync(join(ROOT, "data/icd10cm/fy2027-billable-codes.tsv"), "utf8").split(/\r?\n/).filter(Boolean).map((l) => l.split("\t")).map(([c, d]) => [c, d]));
  const v28Buf = readFileSync(join(ROOT, "data/hcc-em/v28-2027-midyear-final-subset.csv"));
  const labelsBuf = readFileSync(join(ROOT, "data/hcc-em/v28-labels-2024.tsv"));
  const hh = prep.getWorkbook("home-health");
  const nav = loadModule(join(ROOT, "lib/data/navigation.ts"));
  const rev = loadModule(join(ROOT, "lib/data/prep/review.ts"));
  const wbLive = prep.getWorkbook(WB);
  return {
    wb: prep.getWorkbook(WB), listed: prep.prepWorkbooks,
    mock: practice.getPracticeSet(MOCK), listedSets: practice.practiceSets,
    paths: pathsMod.allLearningPaths, listedPaths: pathsMod.learningPaths,
    em, charts: ch.CHART_CASES, computedEm: ch.computedEm, hcc,
    order: parseOrderLines(orderBuf.toString("utf8")), orderSha: sha256(orderBuf),
    prov: JSON.parse(readFileSync(join(ROOT, "data/hcc-em/provenance.json"), "utf8")),
    billableTsv, codeDescriptions: CODE_DESCRIPTIONS,
    cptList: JSON.parse(readFileSync(join(ROOT, "data/hcc-em/pfs2027-codes.json"), "utf8")),
    v28: parseV28(v28Buf.toString("latin1")), v28Sha: sha256(v28Buf),
    labelsFile: parseLabels(labelsBuf.toString("utf8")), labelsSha: sha256(labelsBuf),
    hidden: hiddenChecks({ prep, entry, vis, pathsMod, hh }),
    launch: launchChecks({ entry, vis, pathsMod, hh, nav, rev, wb: wbLive }),
    mods: { prep, entry, vis, pathsMod, hh, nav, rev, wb: wbLive },
    pack: existsSync(join(ROOT, "docs/review/PREP17-coder-review.md")) ? readFileSync(join(ROOT, "docs/review/PREP17-coder-review.md"), "utf8") : "",
  };
}

function selfTest(d) {
  let fail = 0;
  const clone = () => {
    const c = { ...d, wb: JSON.parse(JSON.stringify(d.wb)), mock: JSON.parse(JSON.stringify(d.mock)), charts: JSON.parse(JSON.stringify(d.charts)), hcc: { ...d.hcc, HCC_CLAIMS: d.hcc.HCC_CLAIMS.map((x) => ({ ...x, v28: [...x.v28] })), V28_LABELS: { ...d.hcc.V28_LABELS }, V28_DROPS: { ...d.hcc.V28_DROPS } }, listed: [...d.listed], listedSets: [...d.listedSets], listedPaths: [...d.listedPaths], paths: d.paths.map((x) => ({ ...x })), hidden: { problems: [] }, launch: { problems: [] } };
    return c;
  };
  const expect = (name, mutate, re) => {
    const c = clone(); mutate(c);
    const hit = check(c).problems.some((m) => re.test(m));
    console.log(`  ${hit ? "ok" : "FAIL"} - ${name}`);
    if (!hit) fail++;
  };
  if (check(clone()).problems.length) { fail++; console.log("  FAIL - baseline clone is not clean"); }
  expect("item dropped from a section", (c) => c.wb.sections[1].items.pop(), /counts: section doubts/);
  expect("mock question dropped", (c) => c.mock.questions.pop(), /mock has 39/);
  expect("code not in the subset", (c) => { c.wb.sections[0].items[0].body.push({ md: "See Q99.9X here." }); }, /Q99\.9X is named/);
  expect("chart code not billable", (c) => { c.order = new Map(c.order); c.order.set("E11.22", { ...c.order.get("E11.22"), billable: false }); }, /E11\.22 is not billable/);
  expect("description drift", (c) => { c.codeDescriptions = { ...c.codeDescriptions, "C61": "Prostate cancer" }; }, /codeDescriptions\.ts C61/);
  expect("subset edited by hand", (c) => { c.orderSha = "0".repeat(64); }, /SHA-256/);
  expect("unknown HCC number in text", (c) => { c.wb.sections[0].items[0].body.push({ md: "maps to HCC 999" }); }, /"HCC 999"/);
  expect("claim disagrees with the CMS file", (c) => { c.hcc.HCC_CLAIMS.find((x) => x.code === "Z79.4").v28 = []; }, /Z79\.4 maps to HCC 38 in the CMS 2027 file, hcc\.ts says none/);
  expect("second HCC of a code dropped", (c) => { c.hcc.HCC_CLAIMS.find((x) => x.code === "E11.621").v28 = [37]; }, /E11\.621 maps to HCC 37 \+ HCC 383/);
  expect("V28 subset edited by hand", (c) => { c.v28Sha = "0".repeat(64); }, /V28 subset does not match its SHA-256/);
  expect("V28 subset from the initial file", (c) => { c.v28 = { ...c.v28, scope: "Includes ICD-10 codes valid in FY2025 and FY2026" }; }, /not the FY2027/);
  expect("named code not in the CMS subset", (c) => { c.wb.sections[0].items[0].body.push({ md: "see Z99.89 here" }); c.order = new Map(c.order); c.order.set("Z99.89", { billable: true, short: "x", long: "x" }); }, /Z99\.89 is named but neither in the V28 subset/);
  expect("label drift", (c) => { c.hcc.V28_LABELS[139] = "Alcohol Use Disorder, Moderate/Severe, or Alcohol Use with Specified Nonpsychotic Complications"; }, /HCC 139 label/);
  expect("hierarchy drift", (c) => { c.hcc.V28_DROPS = { ...c.hcc.V28_DROPS, 37: [] }; }, /hierarchy for HCC 37/);
  expect("chart E/M level wrong", (c) => { c.charts[0].em = "99215"; }, /chart c01 stores 99215/);
  expect("chart shows the Home Health findings heading", (c) => { delete c.wb.sections.find((s) => s.slug === "charts-2").items[0].findingsLabel; }, /c09 has no findingsLabel/);
  expect("G2212 counted from the minimum", (c) => { c.em = { ...c.em, unitsG2212: c.em.units99417 }; }, /unitsG2212\(new, 75\)|unitsG2212\(new, 88\)/);
  expect("mdmLevel broken", (c) => { c.em = { ...c.em, mdmLevel: () => "high" }; }, /mdmLevel\(/);
  expect("time threshold drift", (c) => { c.em = { ...c.em, OFFICE_TIME_MIN: { ...c.em.OFFICE_TIME_MIN, "99214": 25 } }; }, /e01 row 99214/);
  expect("unknown CPT code", (c) => { c.wb.sections[0].items[0].body.push({ md: "code 99499 here" }); }, /99499 is not in/);
  expect("review pack out of date", (c) => { c.pack = c.pack.replace("| d02 |", "| d0x |"); }, /item d02 is missing/);
  // Launched state (PREP17 launch, 2027-01-01): half-launches and a missing record.
  expect("mock left in review", (c) => { c.mock.status = "review"; }, /launch: the mock still has status/);
  expect("path left in review", (c) => { c.paths.find((x) => x.slug === PATH).status = "review"; }, /launch: the path still has status/);
  expect("path on the wrong roadmap", (c) => { c.paths.find((x) => x.slug === PATH).roadmap = "healthcare-coder"; }, /roadmap is "healthcare-coder"/);
  expect("workbook not listed", (c) => { c.listed = c.listed.filter((w) => w.slug !== WB); }, /workbook is not in prepWorkbooks/);
  expect("mock not listed", (c) => { c.listedSets = c.listedSets.filter((s) => s.slug !== MOCK); }, /mock is not in practiceSets/);
  expect("review record dropped", (c) => { c.wb.reviews = []; }, /section one-hour-plan is not covered/);
  expect("a launch-check finding is reported", (c) => { c.launch = { problems: ["no entry-point card on /x"] }; }, /launch: no entry-point card/);
  // Review state, in memory: the hidden branch still catches a listing.
  expect("review state: workbook listed", (c) => { c.wb.status = "review"; c.mock.status = "review"; c.paths.find((x) => x.slug === PATH).status = "review"; c.listed.push(c.wb); }, /hidden: workbook is in prepWorkbooks/);
  expect("review state: mock launched alone", (c) => { c.wb.status = "review"; c.paths.find((x) => x.slug === PATH).status = "review"; }, /mock is not status/);
  expect("review state: a hidden-check finding is reported", (c) => { c.wb.status = "review"; c.mock.status = "review"; c.paths.find((x) => x.slug === PATH).status = "review"; c.hidden = { problems: ["entry-point card on /x"] }; }, /hidden: entry-point card/);
  // The real launch checks, with one module stubbed to hide it (in memory only).
  const hide = (name, mods, re) => {
    const hit = launchChecks({ ...d.mods, ...mods }).problems.some((m) => re.test(m));
    console.log(`  ${hit ? "ok" : "FAIL"} - ${name}`);
    if (!hit) fail++;
  };
  if (launchChecks(d.mods).problems.length) { fail++; console.log("  FAIL - real launch checks are not clean"); }
  hide("/interview strip drops it", { entry: { ...d.mods.entry, featuredPrepCards: () => [] } }, /interview strip does not show/);
  hide("no roadmap card", { entry: { ...d.mods.entry, prepCardsForPath: () => [] } }, /no entry-point card on \/roadmaps\/risk-adjustment-coder/);
  hide("link filter drops it", { vis: { ...d.mods.vis, visibleLinks: () => [] } }, /Home Health workbook page does not show/);
  hide("roadmap removed", { nav: { roadmaps: [] } }, /not in lib\/data\/navigation\.ts/);
  hide("roadmap does not show the path", { pathsMod: { ...d.mods.pathsMod, pathForRoadmap: () => undefined } }, /does not show the path/);
  hide("reviewed line dropped", { rev: { ...d.mods.rev, itemReviewLine: () => undefined } }, /r05 \(needs-verification\) shows no reviewed line/);
  hide("a needs-verification item relabelled", { hh: { ...d.mods.hh, sections: d.mods.hh.sections.map((s) => ({ ...s, items: s.items.map((i) => (i.id === "db05" ? { ...i, verification: { ...i.verification, status: "source-checked" } } : i)) })) } }, /expected 16 and 40/);
  hide("still under a review prefix", { vis: { ...d.mods.vis, isReviewHref: () => true } }, /review prefix still covers/);
  // The real hidden checks still see it (they run again if it ever goes back into review).
  const seen = hiddenChecks(d.mods).problems;
  for (const [name, re] of [["hidden checks see the /interview card", /interview strip/], ["hidden checks see the roadmap card", /entry-point card/], ["hidden checks see the Home Health link", /Home Health workbook page would show/]]) {
    const hit = seen.some((m) => re.test(m));
    console.log(`  ${hit ? "ok" : "FAIL"} - ${name}`);
    if (!hit) fail++;
  }
  console.log(fail ? `\ntest:prep-hcc-em self-test — ${fail} FAILED` : "\ntest:prep-hcc-em self-test — all checks passed.");
  return fail;
}

const d = load();
if (process.argv.includes("--self-test")) process.exit(selfTest(d) ? 1 : 0);
const { problems, notes } = check(d);
const items = d.wb.sections.reduce((n, s) => n + s.items.length, 0);
console.log(`test:prep-hcc-em — ${d.wb.sections.length} sections, ${items} items, ${d.charts.length} charts, mock ${d.mock?.questions.length ?? 0}, ${d.order.size} FY 2027 order-file lines, ${Object.keys(d.cptList.codes).length} CPT/HCPCS codes.`);
for (const n of notes) console.log(`  note: ${n}`);
if (problems.length) {
  console.error(`\nFAIL — ${problems.length} problem(s):`);
  for (const m of problems) console.error(`  - ${m}`);
  process.exit(1);
}
console.log("test:prep-hcc-em — counts, ICD-10-CM subset, HCC claims, E/M teaching aid, CPT/HCPCS numbers and the review gate: Pass.");
