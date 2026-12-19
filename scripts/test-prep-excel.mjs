// Excel & VBA prep workbook — expected-value gate (Phase 4, 2026-12-19).
// Run with: npm run test:prep-excel   (self-test: node scripts/test-prep-excel.mjs --self-test)
//
// Excel and VBA can't run on this site (no Excel host), so — the
// test:mis-excel pattern — each number the workbook states is recomputed in
// plain JS from the DOWNLOADABLE practice files (public/downloads/prep/
// excel-vba/, read with scripts/lib/read-xlsx.mjs):
//   1. answers.json (the source workbook's expected answers, computed there
//      with pandas; check:prep keeps lib/data/prep/excel-vba/answers.json
//      byte for byte equal to it) must equal what the data gives;
//   2. every "data-checked" Excel task, and every lab whose verification
//      says its numbers are recomputed, must state exactly those numbers
//      (EXPECTATIONS below) — so the data, answers.json and the page can't
//      drift apart. Lab 2's totals are not in answers.json: they are
//      recomputed here directly. Lab 16's UDF outputs come from a line-by-
//      line JS transcription of the lab's VBA (FinYear, FYQuarter,
//      RupeesInWords). Lab 3's 120 clean rows / 3 duplicates come from a JS
//      transcription of CleanRawDump on the Raw_Dump sheet.
//   3. every procedure in a lab's VBA (except the UserForm Lab 12 and the event Lab 14,
//      which go in a form/sheet module) appears verbatim in the downloadable
//      All_VBA_Macros.bas, so the page and the import file are the same code.
// The formulas and macros themselves are NOT executed: that is what the
// "data-checked" / "code-reviewed" labels on the page say.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";
import { readXlsx, serialToIso } from "./lib/read-xlsx.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const DL = join(ROOT, "public/downloads/prep/excel-vba");
/** The phrase vbaReviewed(VBA_DATA) puts in a lab's verification method. */
const DATA_PHRASE = "recomputed from the practice workbook on every build";

function loadModule(entryPoint) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-test-prep-excel-"));
  const out = join(dir, "mod.cjs");
  try {
    const r = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(out, r.outputFiles[0].contents);
    return require(out);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** 85676200 → "8,56,76,200" (Indian grouping). */
export function fmtIN(n) {
  const s = String(Math.round(n));
  if (s.length <= 3) return s;
  return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + s.slice(-3);
}

const daysBetween = (a, b) => Math.round(b - a); // Excel serials are days

/** Everything answers.json holds, recomputed from the practice workbook. */
export function computeAnswers(wb, monthly) {
  const rows = wb.Claims_Data.slice(1).filter((r) => r[0]);
  const C = { no: 0, insurer: 1, type: 2, hospital: 3, claimType: 5, recd: 6, closed: 7, status: 8, claimed: 9, settled: 10, proc: 11 };
  const iso = (r) => serialToIso(r[C.recd]);
  const tat = (r) => (typeof r[C.closed] === "number" ? daysBetween(r[C.recd], r[C.closed]) : null);
  const limit = (r) => (r[C.claimType] === "Cashless" ? 10 : 21);
  const closed = rows.filter((r) => tat(r) !== null);
  const within = closed.filter((r) => tat(r) <= limit(r));
  const count = (xs, key) => xs.reduce((m, r) => ((m[r[key]] = (m[r[key]] ?? 0) + 1), m), {});
  const sum = (xs, key) => xs.reduce((n, r) => n + r[key], 0);
  const network = new Map(wb.Hospitals.slice(1).filter((r) => r[0]).map((r) => [r[0], r[3]]));
  const maxRow = rows.reduce((a, r) => (r[C.claimed] > a[C.claimed] ? r : a));
  const psu = rows.filter((r) => r[C.type] === "PSU");
  const pivot = {};
  for (const r of psu) (pivot[r[C.insurer]] ??= {})[r[C.status]] = (pivot[r[C.insurer]]?.[r[C.status]] ?? 0) + 1;
  const proc = {};
  for (const r of rows) {
    const p = (proc[r[C.proc]] ??= { claims: 0, settled: 0, breach: 0 });
    p.claims++; p.settled += r[C.settled];
    if (tat(r) !== null && tat(r) > limit(r)) p.breach++;
  }
  const isos = rows.map(iso).sort();
  const fy = (d) => { const [y, m] = d.split("-").map(Number); const s = m >= 4 ? y : y - 1; return `FY${s}-${String(s + 1).slice(2)}`; };
  return {
    rows: rows.length,
    E1: sum(psu, C.settled),
    E2: rows.filter((r) => r[C.status] === "Pending" || r[C.status] === "Query Raised").length,
    E3: sum(rows.filter((r) => r[C.claimType] === "Cashless" && iso(r) >= "2026-10-01" && iso(r) <= "2026-10-31"), C.settled),
    E4_h: rows[0][C.hospital],
    E4: network.get(rows[0][C.hospital]),
    E5: Math.round((closed.reduce((n, r) => n + tat(r), 0) / closed.length) * 100) / 100,
    E6: Math.round((1000 * within.length) / closed.length) / 10,
    E7: count(rows.filter((r) => r[C.insurer] === "SynfraCore Assurance 01 Ltd"), C.status),
    E8: new Set(rows.map((r) => r[C.hospital])).size,
    E9: [maxRow[C.no], maxRow[C.claimed]],
    E10: rows.filter((r) => iso(r).startsWith("2026-08")).length,
    E1_lakh: Math.round(sum(psu, C.settled) / 1000) / 100,
    by_insurer: count(rows, C.insurer),
    sla_counts: { Open: rows.length - closed.length, "Within SLA": within.length, "SLA Breach": closed.length - within.length },
    procAll: proc,
    pivot,
    monthly_rows: Object.fromEntries(Object.entries(monthly).map(([m, w]) => [m, w.Data.slice(1).filter((r) => r[0]).length])),
    // Not in answers.json: recomputed here (Lab 2, E11).
    totalSettled: sum(rows, C.settled),
    settledA03: sum(rows.filter((r) => r[C.insurer] === "SynfraCore Assurance 03 Ltd"), C.settled),
    fyAll: [...new Set(isos.map(fy))],
    dump: cleanRawDump(wb.Raw_Dump),
  };
}

const near = (a, b) => typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 1e-9 : a === b;

/** answers.json vs the data. */
export function compareAnswers(got, ans) {
  const p = [];
  for (const k of ["rows", "E1", "E2", "E3", "E4_h", "E4", "E5", "E6", "E8", "E10", "E1_lakh"]) if (!near(got[k], ans[k])) p.push(`answers.json ${k} = ${ans[k]}, the data gives ${got[k]}`);
  if (got.E9[0] !== ans.E9[0] || !near(got.E9[1], ans.E9[1])) p.push(`answers.json E9 = ${ans.E9}, the data gives ${got.E9}`);
  for (const k of ["E7", "by_insurer", "sla_counts", "monthly_rows"]) if (JSON.stringify(sortKeys(got[k])) !== JSON.stringify(sortKeys(ans[k]))) p.push(`answers.json ${k} = ${JSON.stringify(ans[k])}, the data gives ${JSON.stringify(got[k])}`);
  if (JSON.stringify(sortKeys(got.pivot, 2)) !== JSON.stringify(sortKeys(ans.pivot, 2))) p.push("answers.json pivot differs from the data");
  const maxClaims = Math.max(...Object.values(got.procAll).map((x) => x.claims));
  const sorted = Object.values(got.procAll).map((x) => x.claims).sort((a, b) => b - a);
  ans.proc.forEach(([name, claims, settled, breach], i) => {
    const g = got.procAll[name];
    if (!g || g.claims !== claims || !near(g.settled, settled) || g.breach !== breach) p.push(`answers.json proc ${name} = ${claims}/${settled}/${breach}, the data gives ${g ? `${g.claims}/${g.settled}/${g.breach}` : "no such processor"}`);
    else if (claims !== sorted[i]) p.push(`answers.json proc #${i + 1} ${name} (${claims}) is not the #${i + 1} processor by claims (${sorted[i]}; max ${maxClaims})`);
  });
  if (got.fyAll.length !== 1 || got.fyAll[0] !== "FY2026-27") p.push(`claims are not all FY2026-27: ${got.fyAll.join(", ")}`);
  // Lab 3 says: 120 clean rows, 3 duplicates, all dates in October 2026, only Settled/Rejected.
  const d = got.dump;
  if (d.clean !== 120 || d.removed !== 3) p.push(`Lab 3 recount: ${d.clean} clean rows / ${d.removed} duplicates, the lab says 120 / 3`);
  if (d.unparsed || d.months.join() !== "2026-10") p.push(`Lab 3 recount: dates ${d.months.join(", ")} (${d.unparsed} unparsed), the lab says all in October 2026`);
  if (d.statuses.join() !== "Rejected,Settled") p.push(`Lab 3 recount: statuses ${d.statuses.join(", ")}, the lab says Settled or Rejected only`);
  return p;
}
function sortKeys(o, depth = 1) {
  if (!o || typeof o !== "object" || depth === 0) return o;
  return Object.fromEntries(Object.keys(o).sort().map((k) => [k, sortKeys(o[k], depth - 1)]));
}

// ---- Lab 16: line-by-line JS transcription of the lab's VBA UDFs.
const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const twoDigitWords = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]} ${ONES[n % 10]}`.trim());
function indianWords(n) {
  const crore = Math.floor(n / 1e7); n -= crore * 1e7;
  const lakh = Math.floor(n / 1e5); n -= lakh * 1e5;
  const thousand = Math.floor(n / 1000); n -= thousand * 1000;
  const hundred = Math.floor(n / 100), rest = n - hundred * 100;
  let s = "";
  if (crore > 0) s += `${indianWords(crore)} Crore `;
  if (lakh > 0) s += `${twoDigitWords(lakh)} Lakh `;
  if (thousand > 0) s += `${twoDigitWords(thousand)} Thousand `;
  if (hundred > 0) s += `${twoDigitWords(hundred)} Hundred `;
  if (rest > 0) s += twoDigitWords(rest);
  return s.trim();
}
/** VBA Round is banker's rounding; the lab's inputs never hit a .5 tie. */
export function rupeesInWords(amount) {
  if (amount < 0) return `Minus ${rupeesInWords(-amount)}`;
  let rupees = Math.floor(amount), paise = Math.round((amount - rupees) * 100);
  if (paise === 100) { rupees++; paise = 0; }
  let txt = `Rupees ${rupees === 0 ? "Zero" : indianWords(rupees)}`;
  if (paise > 0) txt += ` and ${twoDigitWords(paise)} Paise`;
  return `${txt} Only`;
}
export const finYear = (y, m) => { const s = m >= 4 ? y : y - 1; return `FY${s}-${String(s + 1).slice(-2)}`; };
export const fyQuarter = (m) => `Q${Math.floor(((m + 8) % 12) / 3) + 1}`;

// ---- Lab 3: JS transcription of CleanRawDump / CleanAmount / ParseDumpDate
// on the downloadable workbook's Raw_Dump sheet (not in answers.json; the
// same cleaning in pandas gives 120 / 3 in the MIS workbook's P02 run).
const vbTrim = (s) => s.replace(/^ +| +$/g, ""); // VBA Trim: spaces only
const cstr = (v) => (v === null || v === undefined ? "" : String(v));
const properCase = (s) => s.toLowerCase().replace(/(^|[^\p{L}\p{N}'])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
const MONTHS = "JanFebMarAprMayJunJulAugSepOctNovDec";
const isoOf = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
/** A real Excel date (a number here) or text → "YYYY-MM-DD", or null (#VALUE!). */
export function parseDumpDate(v) {
  if (typeof v === "number") return serialToIso(v);
  const p = vbTrim(cstr(v)).replace(/\//g, "-").split("-");
  if (p.length !== 3) return null;
  if (p[0].length === 4) return isoOf(+p[0], +p[1], +p[2]); // yyyy-mm-dd
  if (/^\d+$/.test(p[1])) return isoOf(+p[2], +p[1], +p[0]); // dd-mm-yyyy
  const m = (MONTHS.toLowerCase().indexOf(p[1].slice(0, 3).toLowerCase()) + 3) / 3; // dd-Mon-yyyy
  return Number.isInteger(m) && m >= 1 ? isoOf(+p[2], m, +p[0]) : null;
}
/** VBA Val: the leading number, "." as the decimal point; 0 when none. */
const val = (s) => { const m = /^[+-]?(\d+\.?\d*|\.\d+)/.exec(s.replace(/\s+/g, "")); return m ? Number(m[0]) : 0; };
export function cleanAmount(v) {
  const s = vbTrim(cstr(v)).replaceAll("\u20b9", "").replaceAll(",", "");
  return s === "" || s === "-" ? 0 : val(s);
}
/** { clean, removed, statuses, months } as CleanRawDump would leave Raw_Dump. */
export function cleanRawDump(sheet) {
  let rows = sheet.map((r) => [...r]);
  if (/Daily Claims Dump/.test(cstr(rows[0]?.[0]))) rows = rows.slice(3); // 1) title rows
  const body = rows.slice(1) // 2) blank / Grand Total rows out, the rest cleaned
    .filter((r) => !(vbTrim(cstr(r[0])) === "" || r[0] === "Grand Total"))
    .map((r) => {
      const c = Array.from({ length: 9 }, (_, j) => r[j] ?? null);
      c[2] = vbTrim(cstr(c[2]));
      c[3] = properCase(vbTrim(cstr(c[3])));
      c[5] = properCase(vbTrim(cstr(c[5])));
      c[4] = parseDumpDate(c[4]);
      c[6] = cleanAmount(c[6]);
      c[7] = cleanAmount(c[7]);
      return c;
    });
  // 3) RemoveDuplicates on all 9 columns (Excel compares text case-insensitively).
  const seen = new Set(), clean = [];
  for (const c of body) { const k = JSON.stringify(c.map((x) => (typeof x === "string" ? x.toLowerCase() : x))); if (!seen.has(k)) { seen.add(k); clean.push(c); } }
  return { clean: clean.length, removed: body.length - clean.length, unparsed: clean.filter((c) => c[4] === null).length,
    statuses: [...new Set(clean.map((c) => c[5]))].sort(), months: [...new Set(clean.map((c) => (c[4] ?? "?").slice(0, 7)))].sort() };
}

/** item id → strings its expected text must contain, from the answers. */
export function expectations(a, got) {
  const p = a.pivot, s = a.sla_counts, b = a.by_insurer, A01 = a.E7;
  const pv = (ins) => ["Settled", "Rejected", "Pending", "Query Raised"].map((k) => p[ins][k] ?? 0).join("/");
  return {
    e01: [String(a.E1), fmtIN(a.E1), `₹${a.E1_lakh} lakh`],
    e02: [`**${a.E2}**`],
    e03: [String(a.E3), fmtIN(a.E3)],
    e04: [`**${a.E4}**`, a.E4_h],
    e05: [`${a.E5} days`],
    e06: [fmtIN(s["Within SLA"]), `**${s["SLA Breach"]}**`, `**${s.Open}**`, `${a.E6}%`],
    e07: [`Settled **${A01.Settled}**`, `Rejected **${A01.Rejected}**`, `Pending **${A01.Pending}**`, `Query Raised **${A01["Query Raised"]}**`, `total ${b["SynfraCore Assurance 01 Ltd"]}`],
    e08: [`**${a.E8}**`],
    e09: [fmtIN(a.E9[1]), a.E9[0]],
    e10: [`**${a.E10}**`],
    e11: [got.fyAll.length === 1 ? got.fyAll[0] : "FY?", finYear(2027, 2)],
    e12: [`**${s["SLA Breach"]}**`],
    e14: [`${a.E1} → **${fmtIN(a.E1)}**`, `${a.E9[1]} → **${fmtIN(a.E9[1])}**`],
    e15: [fmtIN(a.E1)],
    l01: [`**${a.rows}**`],
    l02: [fmtIN(got.totalSettled), fmtIN(got.settledA03)],
    l03: [`Clean rows: **${got.dump.clean}**`, `Duplicates removed: **${got.dump.removed}**`],
    l04: [fmtIN(s["Within SLA"]), `**${s["SLA Breach"]}**`, `**${s.Open}**`],
    l05: [`**${Object.keys(b).length}**`, ...Object.values(b).map(String)],
    l07: [`**${Object.keys(a.monthly_rows).length}**`, `**${Object.values(a.monthly_rows).reduce((x, y) => x + y, 0)}**`, ...Object.values(a.monthly_rows).map(String)],
    l08: Object.keys(p).map((ins) => `${ins.replace("SynfraCore ", "").replace(" Ltd", "")} ${pv(ins)}`),
    l13: a.proc.map(([name, claims, , breach]) => `${name} **${claims}**`).concat(a.proc.map(([, , , breach]) => `${breach}`)),
    l16: [finYear(2027, 2), fyQuarter(12), rupeesInWords(123456.75), rupeesInWords(10000000)],
  };
}

/** The workbook's items vs the expectations, and the labs' code vs the .bas. */
export function checkItems(items, exp, bas) {
  const p = [];
  const byId = new Map(items.map((i) => [i.id, i]));
  for (const [id, needles] of Object.entries(exp)) {
    const it = byId.get(id);
    if (!it) { p.push(`${id}: no such item`); continue; }
    for (const n of needles) if (!(it.expected ?? "").includes(n)) p.push(`${id}: expected result does not say "${n}"`);
  }
  for (const it of items) {
    const claims = it.verification?.status === "data-checked" || (it.verification?.method ?? "").includes(DATA_PHRASE);
    if (claims && !(it.id in exp)) p.push(`${it.id}: says its numbers are re-checked, but test:prep-excel has no expectation for it`);
    if (!claims && it.id in exp) p.push(`${it.id}: is re-checked here, but its verification does not say so`);
    if (it.type === "task" && it.tags.includes("lab") && it.id !== "l12" && it.id !== "l14") {
      // Procedure by procedure: a lab shows its helpers next to it, the .bas keeps them elsewhere.
      for (const c of it.solution) if (c.lang === "vba") for (const proc of c.code.split(/\n\n(?=(?:Public |Private )?(?:Sub|Function) )/)) if (!bas.includes(proc)) p.push(`${it.id}: its VBA is not verbatim in All_VBA_Macros.bas (${proc.split("\n")[0].slice(0, 60)})`);
    }
  }
  return p;
}

function load() {
  const { excelVba } = loadModule(join(ROOT, "lib/data/prep/excel-vba/index.ts"));
  const wb = readXlsx(join(DL, "VBA_Practice_Workbook.xlsx"));
  const monthly = Object.fromEntries(["2026-08", "2026-09", "2026-10"].map((m) => [m, readXlsx(join(DL, "Monthly_Files", `claims_${m}.xlsx`))]));
  const answers = JSON.parse(readFileSync(join(ROOT, "lib/data/prep/excel-vba/answers.json"), "utf8"));
  const bas = readFileSync(join(DL, "All_VBA_Macros.bas"), "utf8").replace(/\r\n/g, "\n");
  const items = excelVba.sections.flatMap((s) => s.items);
  return { wb, monthly, answers, bas, items };
}

export function run({ wb, monthly, answers, bas, items }) {
  const got = computeAnswers(wb, monthly);
  return [...compareAnswers(got, answers), ...checkItems(items, expectations(answers, got), bas)];
}

const ctx = load();
if (process.argv.includes("--self-test")) {
  let fail = 0;
  const expect = (name, mutate, needle) => {
    const c = structuredClone(ctx); mutate(c);
    const probs = run(c);
    if (!probs.some((x) => x.includes(needle))) { fail++; console.log(`  FAIL: ${name} not caught (${probs.length} problems: ${probs.slice(0, 2).join(" | ")})`); }
  };
  expect("answers.json drift", (c) => { c.answers.E1 += 100; }, "answers.json E1");
  expect("a deleted data row", (c) => { c.wb.Claims_Data.splice(5, 1); }, "answers.json rows");
  expect("a changed settled amount", (c) => { c.wb.Claims_Data[9][10] += 1000; }, "answers.json");
  expect("Lab 3: an extra duplicate in Raw_Dump", (c) => { c.wb.Raw_Dump.splice(6, 0, [...c.wb.Raw_Dump[5]]); }, "Lab 3 recount");
  expect("Lab 3: a bad text date", (c) => { c.wb.Raw_Dump[5][4] = "01-Okt-2026"; }, "Lab 3 recount");
  expect("monthly file row lost", (c) => { c.monthly["2026-09"].Data.pop(); }, "monthly_rows");
  expect("page number drift", (c) => { const e = c.items.find((i) => i.id === "e05"); e.expected = e.expected.replace("9.39", "9.4"); }, "e05: expected result does not say");
  expect("Lab 2 total drift", (c) => { const e = c.items.find((i) => i.id === "l02"); e.expected = e.expected.replace("9,48,49,600", "9,48,49,000"); }, "l02:");
  expect("UDF output drift", (c) => { const e = c.items.find((i) => i.id === "l16"); e.expected = e.expected.replace("Fifty Six", "Fifty Seven"); }, "l16:");
  expect("lab code not in the .bas", (c) => { const l = c.items.find((i) => i.id === "l03"); l.solution[0].code += "\n' edited"; }, "not verbatim");
  expect("re-check claimed but not tested", (c) => { c.items.find((i) => i.id === "l10").verification.method += ` ${DATA_PHRASE}`; }, "l10: says its numbers are re-checked");
  expect("tested but not labelled", (c) => { c.items.find((i) => i.id === "e08").verification.status = "author-reviewed"; }, "e08: is re-checked here");
  // The UDF transcription itself, against the lab's own comment line.
  if (rupeesInWords(123456.75) !== "Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six and Seventy Five Paise Only") { fail++; console.log("  FAIL: rupeesInWords transcription"); }
  if (fmtIN(85676200) !== "8,56,76,200" || fmtIN(940700) !== "9,40,700" || fmtIN(1012) !== "1,012") { fail++; console.log("  FAIL: fmtIN"); }
  console.log(fail ? `test:prep-excel self-test — ${fail} failed` : "test:prep-excel self-test — all checks passed.");
  process.exit(fail ? 1 : 0);
}

const problems = run(ctx);
const got = computeAnswers(ctx.wb, ctx.monthly);
console.log(`test:prep-excel — ${got.rows} claims, ${Object.keys(expectations(ctx.answers, got)).length} items re-checked against answers.json and the practice data; lab code vs All_VBA_Macros.bas.`);
if (problems.length) {
  console.log(`\nFAIL — ${problems.length} problem(s):`);
  for (const x of problems) console.log(`  - ${x}`);
  process.exit(1);
}
console.log("test:prep-excel — answers.json = data, every stated number matches, lab code = .bas: Pass.");
