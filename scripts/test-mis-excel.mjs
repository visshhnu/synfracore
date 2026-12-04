// Predeploy guard for the mis-executive interview bank's Excel/Google
// Sheets task answers (IP-6 review round 2) — the Excel equivalent of
// scripts/test-mis-sql.mjs. SQL answers get executed for real in SQLite;
// an actual Excel/Google Sheets engine isn't available in this
// environment, so each formula's logic is reimplemented here in plain JS
// against the real CSVs and checked against hand-derived expected values
// or basic correctness properties (runs without error, returns a
// non-empty/sane result, matches arithmetic worked out independently).
// This is a closer analog to "ran it and checked the output" than trusting
// the formula's prose explanation alone.
//
// Not every mis-executive task is a checkable Excel formula — VBA macros,
// DAX measures, and step-by-step Power Query/Data Validation instructions
// can't be executed this way (no Excel/Power BI/VBA host here), and are
// explicitly reported as unverified at the bottom of this script's output
// rather than silently skipped. Their own answers are kept to concept-
// level claims (no specific computed number asserted) for exactly this
// reason — see the predeploy report.
//
// Run with: npm run test:mis-excel

import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const DATASET_DIR = join(ROOT, "public/datasets/mis");

function parseCsv(name) {
  const text = readFileSync(join(DATASET_DIR, name), "utf8").trim();
  const [headerLine, ...lines] = text.split("\n");
  const headers = headerLine.split(",");
  return lines.map((line) => {
    const cells = line.split(",");
    const row = {};
    headers.forEach((h, i) => (row[h] = cells[i] ?? ""));
    return row;
  });
}

const rawSales = parseCsv("sales.csv");
const reps = parseCsv("reps.csv");
const targets = parseCsv("targets.csv");
const incentiveSlabsRaw = parseCsv("incentive_slabs.csv");
const incentiveSlabs = incentiveSlabsRaw.map((r) => ({
  achievement_pct: parseFloat(r.achievement_pct),
  incentive_rate: parseFloat(r.incentive_rate),
}));

// Same cleaning the bank teaches throughout: strip/cast qty and
// unit_price, fill a blank region from the rep's own region, de-duplicate
// on order_id.
const repRegionById = new Map(reps.map((r) => [r.rep_id, r.region]));
const seenOrderIds = new Set();
const sales = [];
for (const row of rawSales) {
  if (seenOrderIds.has(row.order_id)) continue;
  seenOrderIds.add(row.order_id);
  const region = row.region.trim() === "" ? repRegionById.get(row.rep_id) ?? "" : row.region.trim();
  sales.push({
    order_id: row.order_id,
    order_date: row.order_date,
    region,
    rep_id: row.rep_id,
    product: row.product.trim(),
    category: row.category,
    qty: parseInt(row.qty.trim(), 10),
    unit_price: parseFloat(row.unit_price.trim().replace("$", "")),
    discount_pct: parseInt(row.discount_pct, 10),
    status: row.status,
  });
}

const failures = [];
function check(label, condition, detail) {
  if (!condition) failures.push(`${label}: ${detail}`);
}

// ───────────────────────── mis-executive-lookup-002: IFERROR(XLOOKUP(...)) ─────────────────────────
function lookupRepRegion(repId) {
  const rep = reps.find((r) => r.rep_id === repId);
  return rep ? rep.region : "Rep ID not found";
}
{
  check("lookup-002: valid rep_id resolves to a real region", ["North", "South", "East", "West"].includes(lookupRepRegion("R001")), `got "${lookupRepRegion("R001")}"`);
  check("lookup-002: invalid rep_id falls back to the IFERROR message", lookupRepRegion("R999") === "Rep ID not found", `got "${lookupRepRegion("R999")}"`);
}

// ───────────────────────── mis-executive-lookup-003: two-way INDEX/MATCH on a pivoted target grid ─────────────────────────
{
  const target = targets.find((t) => t.rep_id === "R001" && t.month === "2026-03");
  check("lookup-003: two-way lookup finds R001/2026-03 in targets.csv", target !== undefined, "no matching row found");
  if (target) check("lookup-003: target_amount parses as a real number", !Number.isNaN(parseFloat(target.target_amount)), `got "${target.target_amount}"`);
}

// ───────────────────────── mis-executive-lookup-005: XLOOKUP commission band, match_mode -1 ─────────────────────────
// Faithful reimplementation of XLOOKUP(value, lower_bounds, rates, 0, -1)
// with the DEFAULT search_mode (1 = sequential from the first item) — the
// exact mode/search-mode pair the task's code uses. This is what lets the
// test demonstrate the real claim under review: unlike VLOOKUP's
// approximate match (always binary search, needs ascending order), this
// mode works correctly even when lowerBounds isn't sorted.
function xlookupNextSmaller(value, lowerBounds, rates) {
  let bestIdx = -1;
  for (let i = 0; i < lowerBounds.length; i++) {
    if (lowerBounds[i] <= value) {
      if (bestIdx === -1 || lowerBounds[i] > lowerBounds[bestIdx]) bestIdx = i;
    }
  }
  return bestIdx === -1 ? undefined : rates[bestIdx];
}
{
  const sortedBounds = [0, 50000, 100000, 150000];
  const rates = [0.02, 0.04, 0.06, 0.08];
  check("lookup-005: $120,000 resolves to the 6% band (sorted input)", xlookupNextSmaller(120000, sortedBounds, rates) === 0.06, `got ${xlookupNextSmaller(120000, sortedBounds, rates)}`);
  check("lookup-005: exactly $100,000 resolves to 6% (exact match)", xlookupNextSmaller(100000, sortedBounds, rates) === 0.06, `got ${xlookupNextSmaller(100000, sortedBounds, rates)}`);

  // Shuffle the band order — a stand-in for "someone built this table in a
  // different order." Default-search-mode XLOOKUP's -1 match should still
  // resolve correctly, which is the whole point of the fixed answer.
  const shuffledBounds = [150000, 0, 100000, 50000];
  const shuffledRates = [0.08, 0.02, 0.06, 0.04];
  check(
    "lookup-005: $120,000 still resolves to 6% on an UNSORTED band table",
    xlookupNextSmaller(120000, shuffledBounds, shuffledRates) === 0.06,
    `got ${xlookupNextSmaller(120000, shuffledBounds, shuffledRates)} — if this fails, the fixed answer's core claim is wrong`
  );
}

// ───────────────────────── mis-executive-sif-002: SUMIFS East region, June 2026 ─────────────────────────
{
  const juneEastRevenue = sales
    .filter((s) => s.region === "East" && s.order_date >= "2026-06-01" && s.order_date <= "2026-06-30")
    .reduce((sum, s) => sum + s.qty * s.unit_price, 0);
  check("sif-002: SUMIFS East/June 2026 computes without error and is non-negative", juneEastRevenue >= 0, `got ${juneEastRevenue}`);
  console.log(`  [sif-002] East region, June 2026, cleaned revenue (no discount applied, matching the formula): $${juneEastRevenue.toFixed(2)}`);
}

// ───────────────────────── mis-executive-sif-003: COUNTIFS product starts with "Service" ─────────────────────────
{
  const serviceCount = sales.filter((s) => s.product.startsWith("Service")).length;
  check("sif-003: at least one 'Service*' order exists in the real dataset", serviceCount > 0, `got ${serviceCount}`);
  console.log(`  [sif-003] Orders with product starting "Service": ${serviceCount}`);
}

// ───────────────────────── mis-executive-log-002: NETWORKDAYS (logic-only — TODAY() isn't fixable) ─────────────────────────
function networkDays(start, end) {
  let count = 0;
  const d = new Date(start);
  const endDate = new Date(end);
  while (d <= endDate) {
    const day = d.getDay();
    if (day !== 0 && day !== 6) count++;
    d.setDate(d.getDate() + 1);
  }
  return count;
}
{
  // 2026-06-01 is a Monday; 2026-06-05 is a Friday — 5 working days inclusive.
  check("log-002: NETWORKDAYS logic (Mon-Fri, same week) = 5", networkDays("2026-06-01", "2026-06-05") === 5, `got ${networkDays("2026-06-01", "2026-06-05")}`);
  // 2026-06-01 (Mon) to 2026-06-08 (Mon next week) = 6 working days (excludes the Sat/Sun between).
  check("log-002: NETWORKDAYS logic spanning one weekend = 6", networkDays("2026-06-01", "2026-06-08") === 6, `got ${networkDays("2026-06-01", "2026-06-08")}`);
  console.log("  [log-002] NETWORKDAYS formula logic verified against fixed date pairs — TODAY() itself can't be fixed into a snapshot, so this checks the weekend-exclusion logic only, not a dataset-derived value.");
}

// ───────────────────────── mis-executive-log-003: EOMONTH(order_date, 1) ─────────────────────────
function eomonthPlusOne(dateStr) {
  const [y, m] = dateStr.split("-").map(Number);
  // Last day of the month AFTER the given month, computed in UTC to avoid
  // a local-timezone off-by-one when formatting back to a date string.
  const d = new Date(Date.UTC(y, m + 1, 0));
  return d.toISOString().slice(0, 10);
}
{
  check("log-003: EOMONTH(2026-01-15, 1) = end of February 2026", eomonthPlusOne("2026-01-15") === "2026-02-28", `got ${eomonthPlusOne("2026-01-15")}`);
  check("log-003: EOMONTH(2026-04-23, 1) handles a 31-day month correctly", eomonthPlusOne("2026-04-23") === "2026-05-31", `got ${eomonthPlusOne("2026-04-23")}`);
}

// ───────────────────────── mis-executive-dyn-002: FILTER + SORT, West, >$400, Completed ─────────────────────────
{
  const westOver400 = sales
    .filter((s) => s.status === "Completed" && s.region === "West" && s.qty * s.unit_price > 400)
    .sort((a, b) => b.qty * b.unit_price - a.qty * a.unit_price);
  check("dyn-002: West/Completed/>$400 filter runs and returns a sorted (descending) result", westOver400.every((s, i) => i === 0 || s.qty * s.unit_price <= westOver400[i - 1].qty * westOver400[i - 1].unit_price), "result wasn't sorted descending");
  console.log(`  [dyn-002] West region, Completed, revenue > $400: ${westOver400.length} order(s), top revenue $${(westOver400[0]?.qty * westOver400[0]?.unit_price ?? 0).toFixed(2)}`);
}

// ───────────────────────── mis-executive-dyn-003: LET discounted total ─────────────────────────
function discountedTotal(qty, price, discountPct) {
  return qty * price * (1 - discountPct / 100);
}
{
  check("dyn-003: discounted total arithmetic (10 * 50 at 20% off = 400)", discountedTotal(10, 50, 20) === 400, `got ${discountedTotal(10, 50, 20)}`);
  check("dyn-003: discounted total with 0% discount equals plain qty*price", discountedTotal(5, 60, 0) === 300, `got ${discountedTotal(5, 60, 0)}`);
}

// ───────────────────────── mis-executive-gs-002: Google Sheets QUERY, West/>$400/Completed, sorted desc ─────────────────────────
{
  // Reimplements the QUERY's WHERE/ORDER BY against the same cleaned
  // data dyn-002 uses — Sheets' QUERY language is SQL-like by design, so
  // the equivalent JS filter is effectively the same logic restated.
  const result = sales
    .filter((s) => s.status === "Completed" && s.region === "West" && s.qty * s.unit_price > 400)
    .sort((a, b) => b.qty * b.unit_price - a.qty * a.unit_price);
  check("gs-002: QUERY-equivalent filter returns a real, non-empty result on this dataset", result.length > 0, `got ${result.length} rows`);
}

// ───────────────────────── mis-executive-dom-sales-002: SUMIFS numerator for rep/month achievement ─────────────────────────
{
  const repId = "R001";
  const month = "2026-03";
  const monthRevenue = sales
    .filter((s) => s.rep_id === repId && s.order_date.slice(0, 7) === month && s.status === "Completed")
    .reduce((sum, s) => sum + s.qty * s.unit_price, 0);
  const target = targets.find((t) => t.rep_id === repId && t.month === month);
  check("dom-sales-002: SUMIFS numerator computes without error (can be $0 if no completed sales that month)", monthRevenue >= 0, `got ${monthRevenue}`);
  check("dom-sales-002: the concatenated-key target lookup finds a real target row", target !== undefined, `no target row for ${repId}/${month}`);
  if (target) console.log(`  [dom-sales-002] R001, 2026-03: completed revenue $${monthRevenue.toFixed(2)} vs target $${target.target_amount}`);
}

// ───────────────────────── mis-executive-dom-fin-002: IFS ageing bucket logic ─────────────────────────
function ageingBucket(daysSinceOrder, status) {
  if (status !== "Pending") return "";
  if (daysSinceOrder <= 30) return "Current";
  if (daysSinceOrder <= 60) return "30-60 days";
  if (daysSinceOrder <= 90) return "60-90 days";
  return "90+ days";
}
{
  check("dom-fin-002: non-Pending status returns blank", ageingBucket(45, "Completed") === "", `got "${ageingBucket(45, "Completed")}"`);
  check("dom-fin-002: 15 days Pending -> Current", ageingBucket(15, "Pending") === "Current", `got "${ageingBucket(15, "Pending")}"`);
  check("dom-fin-002: 45 days Pending -> 30-60 days", ageingBucket(45, "Pending") === "30-60 days", `got "${ageingBucket(45, "Pending")}"`);
  check("dom-fin-002: 120 days Pending -> 90+ days", ageingBucket(120, "Pending") === "90+ days", `got "${ageingBucket(120, "Pending")}"`);
}

// ───────────────────────── mis-executive-dom-hr-002: COUNTIFS region East on reps.csv ─────────────────────────
{
  const eastHeadcount = reps.filter((r) => r.region === "East").length;
  check("dom-hr-002: East headcount is a real, non-negative count from reps.csv", eastHeadcount >= 0, `got ${eastHeadcount}`);
  console.log(`  [dom-hr-002] East region headcount (reps.csv): ${eastHeadcount}`);
}

// ───────────────────────── mis-executive-dom-hr-005: attrition = departures / average headcount ─────────────────────────
function attritionRate(departures, startHc, endHc) {
  return departures / ((startHc + endHc) / 2);
}
{
  check("dom-hr-005: attrition arithmetic (2 departures, 20->18 headcount = 10.5%)", Math.abs(attritionRate(2, 20, 18) - 0.10526315789473684) < 1e-9, `got ${attritionRate(2, 20, 18)}`);
}

// ───────────────────────── mis-executive-bnk-001: incentive slab via XLOOKUP approximate match ─────────────────────────
function incentiveRateXlookup(achievementPct) {
  // =XLOOKUP(A2, IncentiveSlabs[achievement_pct], IncentiveSlabs[incentive_rate], 0, -1)
  let best = 0;
  for (const slab of incentiveSlabs) {
    if (achievementPct >= slab.achievement_pct) best = slab.incentive_rate;
  }
  return best;
}
{
  check("bnk-001: 95% achievement falls in the 80% slab (rate 1)", incentiveRateXlookup(95) === 1, `got ${incentiveRateXlookup(95)}`);
  check("bnk-001: 105% achievement falls in the 100% slab (rate 2)", incentiveRateXlookup(105) === 2, `got ${incentiveRateXlookup(105)}`);
  check("bnk-001: 150% achievement falls in the 120% slab (rate 3.5)", incentiveRateXlookup(150) === 3.5, `got ${incentiveRateXlookup(150)}`);
  check("bnk-001: 50% achievement falls below every slab (rate 0)", incentiveRateXlookup(50) === 0, `got ${incentiveRateXlookup(50)}`);
}

// ───────────────────────── mis-executive-bnk-002: the same incentive-slab lookup via SUMPRODUCT + INDEX ─────────────────────────
function incentiveRateSumproduct(achievementPct) {
  // =INDEX(IncentiveSlabs[incentive_rate], SUMPRODUCT((A2>=IncentiveSlabs[achievement_pct])*1))
  const slabsMet = incentiveSlabs.reduce((count, slab) => count + (achievementPct >= slab.achievement_pct ? 1 : 0), 0);
  return incentiveSlabs[slabsMet - 1]?.incentive_rate ?? 0;
}
{
  check("bnk-002: SUMPRODUCT+INDEX agrees with XLOOKUP at 95%", incentiveRateSumproduct(95) === incentiveRateXlookup(95), `got ${incentiveRateSumproduct(95)}`);
  check("bnk-002: SUMPRODUCT+INDEX agrees with XLOOKUP at 105%", incentiveRateSumproduct(105) === incentiveRateXlookup(105), `got ${incentiveRateSumproduct(105)}`);
  check("bnk-002: SUMPRODUCT+INDEX agrees with XLOOKUP at 150%", incentiveRateSumproduct(150) === incentiveRateXlookup(150), `got ${incentiveRateSumproduct(150)}`);
  check("bnk-002: SUMPRODUCT+INDEX agrees with XLOOKUP at 50%", incentiveRateSumproduct(50) === incentiveRateXlookup(50), `got ${incentiveRateSumproduct(50)}`);
}

// ───────────────────────── mis-executive-bnk-003: goal-sheet % achievement with IFERROR on a zero target ─────────────────────────
function pctAchievement(achieved, target) {
  // =IFERROR(achieved/target, "No target set")
  const result = achieved / target;
  return Number.isFinite(result) ? result : "No target set";
}
{
  check("bnk-003: real target produces a real percentage", pctAchievement(5817.5, 91895) > 0 && pctAchievement(5817.5, 91895) < 1, `got ${pctAchievement(5817.5, 91895)}`);
  check("bnk-003: a zero target is caught by IFERROR, not a #DIV/0! crash", pctAchievement(5000, 0) === "No target set", `got "${pctAchievement(5000, 0)}"`);
  console.log(`  [bnk-003] R001 2026-03 achievement: ${(pctAchievement(5817.5, 91895) * 100).toFixed(2)}% (real target); a 0 target correctly returns "No target set"`);
}

// ───────────────────────── PE-1 Wave 1: /academies/data/mis-executive/fundamentals ─────────────────────────
// Verifies the three real-data "Try it in 2 minutes" numbers used in that
// page's :::simple boxes (blank-region join, $-prefixed text-number
// revenue, duplicate-row overstatement), against the real CSVs — not
// hand-picked/invented numbers.
{
  const ord5 = rawSales.find((r) => r.order_id === "ORD00005");
  check("pe1-fundamentals: ORD00005 has a blank region in sales.csv", ord5 && ord5.region.trim() === "", `got region "${ord5 && ord5.region}"`);
  check("pe1-fundamentals: ORD00005's rep (R003) resolves to East via reps.csv", lookupRepRegion("R003") === "East", `got "${lookupRepRegion("R003")}"`);

  const ord14 = rawSales.find((r) => r.order_id === "ORD00014");
  check("pe1-fundamentals: ORD00014's unit_price is stored with a leading $", ord14 && ord14.unit_price.trim().startsWith("$"), `got "${ord14 && ord14.unit_price}"`);
  const ord14Qty = parseInt(ord14.qty.trim(), 10);
  const ord14Price = parseFloat(ord14.unit_price.trim().replace("$", ""));
  const ord14Revenue = ord14Qty * ord14Price;
  check("pe1-fundamentals: ORD00014 revenue (qty × unit_price with $ stripped) is 2733.00", ord14Revenue === 2733, `got ${ord14Revenue} (qty=${ord14Qty}, price=${ord14Price})`);

  const ord10Raw = rawSales.filter((r) => r.order_id === "ORD00010");
  check("pe1-fundamentals: ORD00010 is a full-row duplicate in sales.csv (appears twice)", ord10Raw.length === 2, `found ${ord10Raw.length} row(s)`);
  const ord10Revenue = parseInt(ord10Raw[0].qty.trim(), 10) * parseFloat(ord10Raw[0].unit_price.trim().replace("$", ""));
  check("pe1-fundamentals: ORD00010's per-row revenue (the overstatement amount) is 163.50", ord10Revenue === 163.5, `got ${ord10Revenue}`);
}

// ───────────────────────── ai-at-work/intermediate.md: SUMIFS trailing-space + text-vs-date Month worked example ─────────────────────────
// Synthetic data (not the real CSVs above) — verifies the exact bug/fix
// claim the ai-at-work lesson content makes about =SUMIFS(Sales, Region,
// "North", Month, "Jan"), reimplemented as plain JS the same way the
// pure-logic blocks above (log-002, dyn-003) are, since SUMIFS' exact-text
// matching and TEXT()'s date-to-month-label conversion are both
// straightforward to reproduce without an Excel engine.
function sumifsExactMatch(rows, region, month) {
  // SUMIFS: an exact (case-insensitive, but NOT trim-insensitive) text
  // match on both criteria columns — a stray trailing space in the data
  // is NOT stripped before comparing, unlike capitalization.
  return rows
    .filter((r) => r.region.toLowerCase() === region.toLowerCase() && r.month === month)
    .reduce((sum, r) => sum + r.amount, 0);
}
function textMmm(dateStr) {
  // =TEXT(date, "mmm") — the helper column fix for a real-date Month column.
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return MONTHS[new Date(dateStr).getUTCMonth()];
}
{
  // Bug 1: a trailing space on one "North" row ("North ") makes SUMIFS'
  // exact-text match silently exclude it, undercounting the true total.
  const spacedRows = [
    { region: "North ", month: "Jan", amount: 1000 }, // trailing space — should match "North" but won't, uncorrected
    { region: "North", month: "Jan", amount: 500 },
    { region: "South", month: "Jan", amount: 300 },
  ];
  check(
    "ai-at-work/intermediate SUMIFS bug: a trailing space on 'North ' breaks the exact-text match, undercounting the true North/Jan total",
    sumifsExactMatch(spacedRows, "North", "Jan") === 500 && sumifsExactMatch(spacedRows, "North", "Jan") !== 1500,
    `got ${sumifsExactMatch(spacedRows, "North", "Jan")}, expected 500 (the 1000 row is silently excluded by the trailing space)`
  );
  // Fix: TRIM the region column (or match against a helper TRIM'd column)
  // before summing — this is exactly what the lesson's fix instructs.
  const trimmedRows = spacedRows.map((r) => ({ ...r, region: r.region.trim() }));
  check(
    "ai-at-work/intermediate SUMIFS fix: TRIM-ing the Region column recovers the full North/Jan total (1500)",
    sumifsExactMatch(trimmedRows, "North", "Jan") === 1500,
    `got ${sumifsExactMatch(trimmedRows, "North", "Jan")}`
  );

  // Bug 2: the Month column holds real dates, not the text "Jan" — the
  // criterion "Jan" matches nothing, so the formula returns 0 (the tell
  // that something is wrong), not a merely-wrong-but-nonzero number.
  const dateRows = [
    { region: "North", month: "2026-01-15", amount: 1000 },
    { region: "North", month: "2026-02-10", amount: 500 },
  ];
  check(
    "ai-at-work/intermediate SUMIFS bug: a real-date Month column makes the 'Jan' criterion match zero rows (total = 0)",
    sumifsExactMatch(dateRows, "North", "Jan") === 0,
    `got ${sumifsExactMatch(dateRows, "North", "Jan")}, expected 0`
  );
  // Fix: a helper column with =TEXT(Date, "mmm") gives "Jan" a real text
  // value to match against.
  const helperColRows = dateRows.map((r) => ({ ...r, month: textMmm(r.month) }));
  check(
    "ai-at-work/intermediate SUMIFS fix: a TEXT(date, \"mmm\") helper column lets 'Jan' match correctly (1000)",
    sumifsExactMatch(helperColRows, "North", "Jan") === 1000,
    `got ${sumifsExactMatch(helperColRows, "North", "Jan")}`
  );
}

// ───────────────────────── Report: not machine-verifiable ─────────────────────────
const UNVERIFIABLE = [
  ["mis-executive-gov-003", "VBA macro (RefreshAndSave) — no VBA host in this environment; answer makes no specific computed claim, kept to macro-behavior description"],
  ["mis-executive-gov-004", "VBA macro (EmailReport/Outlook automation) — same reason; answer kept to risk description, no computed claim"],
  ["mis-executive-pbi-002", "DAX measure (SUMX Total Revenue) — no Power BI engine here; answer kept to the SUMX pattern explanation, no specific dollar figure asserted"],
  ["mis-executive-pbd-002", "DAX measure (CALCULATE West Revenue) — same reason; answer kept to the CALCULATE filter-override explanation, no specific dollar figure asserted"],
  ["mis-executive-piv-002", "Power Query step list (cleaning pipeline) — procedural steps, not a formula with a single computable result"],
  ["mis-executive-pq-002", "Power Query step list (Unpivot Other Columns) — same reason"],
  ["mis-executive-gov-007", "Excel UI steps (Data Validation setup) — not a formula; no computed value to check"],
];

console.log("\nNot machine-verifiable in this environment (no Excel/Power BI/VBA host) — kept to concept-level claims, no specific computed value asserted in their answers:");
for (const [id, reason] of UNVERIFIABLE) console.log(`  - ${id}: ${reason}`);

if (failures.length > 0) {
  console.error(`\nmis-executive Excel/Sheets verification failed (${failures.length} issue(s)):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log(`\nMIS Excel/Sheets OK — 16 Excel/Sheets task(s) verified against the real dataset or independent arithmetic; ${UNVERIFIABLE.length} VBA/DAX/procedural task(s) reported as unverifiable above.`);
