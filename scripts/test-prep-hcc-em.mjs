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
// 3. HCC (V28): every code in hcc.ts is in the subset; every "HCC n" in the
//    workbook and mock is a claim or a label in hcc.ts. When
//    data/hcc-em/v28-2027-subset.tsv exists (cut from the CMS 2027 mapping
//    file), every claim — "maps to HCC n" and "no V28 payment HCC" — must
//    match it and every label must match its HCC. Until then: the claims are
//    reported UNCHECKED and every item that names an HCC number must be
//    "needs-verification".
// 4. E/M teaching aid: mdmLevel against a brute-force 2-of-3 over all 64
//    combinations; dataLevel, codeByTime, officeCode and units99417 against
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
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const WB = "hcc-em", MOCK = "prep-hcc-em-mock", PATH = "hcc-em-coder";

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

/** V28 subset: "code<TAB>hcc" (empty hcc = no payment HCC), plus "#label<TAB>n<TAB>text" rows. */
export function parseV28(text) {
  const codes = new Map(), labels = new Map();
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const f = line.split("\t");
    if (f[0] === "#label") labels.set(Number(f[1]), f[2]);
    else if (!line.startsWith("#")) codes.set(f[0], f[1] ? Number(f[1]) : null);
  }
  return { codes, labels };
}

/** Pure: all checks over loaded data. Returns { problems, notes }. */
export function check(d) {
  const P = [], N = [];
  const p = (m) => P.push(m);
  const { wb, listed, mock, listedSets, paths, listedPaths, em, charts, hcc, order, orderSha, prov, billableTsv, codeDescriptions, cptList, v28, hidden } = d;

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
  const knownNums = new Set([...hcc.HCC_CLAIMS.map((c) => c.v28).filter((n) => n !== null), ...Object.keys(hcc.V28_LABELS).map(Number)]);
  for (const m of allText.matchAll(HCC_NUM)) if (!knownNums.has(Number(m[1]))) p(`hcc: "HCC ${m[1]}" is in the text but not in hcc.ts`);
  for (const n of hcc.HCC_CLAIMS.map((c) => c.v28)) if (n !== null && !hcc.V28_LABELS[n]) p(`hcc: HCC ${n} has no label in hcc.ts`);
  if (v28) {
    for (const c of hcc.HCC_CLAIMS) {
      if (!v28.codes.has(c.code)) { p(`hcc: ${c.code} is not in the V28 subset`); continue; }
      const real = v28.codes.get(c.code);
      if (real !== c.v28) p(`hcc: ${c.code} maps to ${real === null ? "no payment HCC" : `HCC ${real}`} in the CMS 2027 file, hcc.ts says ${c.v28 === null ? "none" : `HCC ${c.v28}`}`);
    }
    for (const [n, label] of Object.entries(hcc.V28_LABELS)) if (v28.labels.has(Number(n)) && v28.labels.get(Number(n)) !== label) p(`hcc: HCC ${n} label differs from the CMS file`);
    N.push(`HCC: ${hcc.HCC_CLAIMS.length} claim(s) checked against the CMS 2027 V28 subset.`);
  } else {
    const naming = items.filter((i) => /\bHCCs? \d{1,3}\b/.test(strings(i).join("\n")));
    for (const i of naming) if (i.verification.status !== "needs-verification") p(`hcc: ${i.id} names an HCC number but is "${i.verification.status}" while the V28 file is missing`);
    N.push(`HCC: ${hcc.HCC_CLAIMS.length} claim(s) UNCHECKED — data/hcc-em/v28-2027-subset.tsv not yet committed (CMS file pending); ${naming.length} item(s) carry needs-verification.`);
  }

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

  // 6. Hidden while in review
  if (wb.status !== "review") N.push(`review gate: workbook status is "${wb.status ?? "none"}" — LAUNCHED (hidden checks skipped)`);
  else {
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
  const v28File = join(ROOT, "data/hcc-em/v28-2027-subset.tsv");
  const hh = prep.getWorkbook("home-health");
  return {
    wb: prep.getWorkbook(WB), listed: prep.prepWorkbooks,
    mock: practice.getPracticeSet(MOCK), listedSets: practice.practiceSets,
    paths: pathsMod.allLearningPaths, listedPaths: pathsMod.learningPaths,
    em, charts: ch.CHART_CASES, computedEm: ch.computedEm, hcc,
    order: parseOrderLines(orderBuf.toString("utf8")), orderSha: sha256(orderBuf),
    prov: JSON.parse(readFileSync(join(ROOT, "data/hcc-em/provenance.json"), "utf8")),
    billableTsv, codeDescriptions: CODE_DESCRIPTIONS,
    cptList: JSON.parse(readFileSync(join(ROOT, "data/hcc-em/pfs2027-codes.json"), "utf8")),
    v28: existsSync(v28File) ? parseV28(readFileSync(v28File, "utf8")) : null,
    hidden: hiddenChecks({ prep, entry, vis, pathsMod, hh }),
    mods: { prep, entry, vis, pathsMod, hh },
    pack: existsSync(join(ROOT, "docs/review/PREP17-coder-review.md")) ? readFileSync(join(ROOT, "docs/review/PREP17-coder-review.md"), "utf8") : "",
  };
}

function selfTest(d) {
  let fail = 0;
  const clone = () => {
    const c = { ...d, wb: JSON.parse(JSON.stringify(d.wb)), mock: JSON.parse(JSON.stringify(d.mock)), charts: JSON.parse(JSON.stringify(d.charts)), hcc: { ...d.hcc, HCC_CLAIMS: d.hcc.HCC_CLAIMS.map((x) => ({ ...x })), V28_LABELS: { ...d.hcc.V28_LABELS } }, listed: [...d.listed], listedSets: [...d.listedSets], listedPaths: [...d.listedPaths], paths: d.paths.map((x) => ({ ...x })), hidden: { problems: [] } };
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
  expect("HCC item marked checked without the file", (c) => { const it = c.wb.sections.find((s) => s.slug === "charts").items[0]; it.verification = { ...it.verification, status: "source-checked" }; }, /names an HCC number/);
  expect("V28 file disagrees", (c) => { c.v28 = { codes: new Map(c.hcc.HCC_CLAIMS.map((x) => [x.code, x.v28])), labels: new Map() }; c.v28.codes.set("F33.1", null); }, /F33\.1 maps to no payment HCC/);
  expect("chart E/M level wrong", (c) => { c.charts[0].em = "99215"; }, /chart c01 stores 99215/);
  expect("chart shows the Home Health findings heading", (c) => { delete c.wb.sections.find((s) => s.slug === "charts-2").items[0].findingsLabel; }, /c09 has no findingsLabel/);
  expect("mdmLevel broken", (c) => { c.em = { ...c.em, mdmLevel: () => "high" }; }, /mdmLevel\(/);
  expect("time threshold drift", (c) => { c.em = { ...c.em, OFFICE_TIME_MIN: { ...c.em.OFFICE_TIME_MIN, "99214": 25 } }; }, /e01 row 99214/);
  expect("unknown CPT code", (c) => { c.wb.sections[0].items[0].body.push({ md: "code 99499 here" }); }, /99499 is not in/);
  expect("workbook listed while in review", (c) => { c.listed.push(c.wb); }, /in prepWorkbooks/);
  expect("mock listed while in review", (c) => { c.listedSets.push(c.mock); }, /in practiceSets/);
  expect("mock status dropped", (c) => { delete c.mock.status; }, /mock is not status/);
  expect("path status dropped", (c) => { c.paths.find((x) => x.slug === PATH).status = undefined; }, /path is not status/);
  expect("review pack out of date", (c) => { c.pack = c.pack.replace("| d02 |", "| d0x |"); }, /item d02 is missing/);
  expect("a hidden-check finding is reported", (c) => { c.hidden = { problems: ["entry-point card on /x"] }; }, /hidden: entry-point card/);
  // The real hidden-page checks, with one module stubbed to leak (in memory only).
  const leak = (name, mods, re) => {
    const hit = hiddenChecks({ ...d.mods, ...mods }).problems.some((m) => re.test(m));
    console.log(`  ${hit ? "ok" : "FAIL"} - ${name}`);
    if (!hit) fail++;
  };
  if (hiddenChecks(d.mods).problems.length) { fail++; console.log("  FAIL - real hidden checks are not clean"); }
  leak("entry card shown for a review workbook", { entry: { ...d.mods.entry, prepCardsForPath: () => [{ slug: WB }] } }, /entry-point card/);
  leak("/interview strip shows it", { entry: { ...d.mods.entry, featuredPrepCards: () => [{ slug: WB }] } }, /interview strip/);
  leak("link filter removed", { vis: { ...d.mods.vis, visibleLinks: (l) => l } }, /Home Health workbook page would show/);
  leak("roadmap shows the path", { pathsMod: { ...d.mods.pathsMod, pathForRoadmap: () => ({ slug: PATH }) } }, /would show the path/);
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
