// EMR v3 — proves the OASIS / Plan of Care / SDOH scoring rules
// (lib/emr-practice/reviewScoring.ts) with fixed fixtures against every
// case that has a `review`, plus the packet gating (lib/emr-practice/packet.ts).
//
// Fixtures (CC-TASK-EMR-v3 Part 5): perfect answers, flag-everything,
// miss-everything, partial, SDOH over-coding. SDOH documentation rule
// (fix/emr-sdoh-rules, lib/emr-practice/sdohRules.ts): an OASIS answer is a
// screen; a key code needs a documented problem/risk line, I.C.21.c.17 and
// its FY 2027 Index entry — "lives alone" alone is not Z60.2, loneliness
// alone is not Z60.4.
// Run with: npm run test:emr-v3

import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-test-emr-v3-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT } });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { emrCases } = loadModule(join(ROOT, "lib/data/emr/index.ts"));
const { scoreReviewItems, scoreSdoh, subScores, isReviewAnswerCorrect, answerText, keyText } = loadModule(join(ROOT, "lib/emr-practice/reviewScoring.ts"));
const { buildPacket } = loadModule(join(ROOT, "lib/emr-practice/packet.ts"));
const { screenPositive, checkSdohKey, checkSdohNotCodedPositive } = loadModule(join(ROOT, "lib/emr-practice/sdohRules.ts"));

let failures = 0;
function check(name, condition, detail) {
  if (condition) console.log(`  ok - ${name}`);
  else {
    failures++;
    console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`);
  }
}

const perfect = (items) => Object.fromEntries(items.map((i) => [i.itemId, { status: i.status, action: i.status === "inconsistent" ? i.correctAction : "" }]));
const allAs = (items, status, action) => Object.fromEntries(items.map((i) => [i.itemId, { status, action }]));
const count = (items, pred) => items.filter(pred).length;

const withReview = emrCases.filter((c) => c.review);
check("at least one case has an EMR v3 review", withReview.length > 0);

for (const c of withReview) {
  const r = c.review;
  console.log(`\n== ${c.id}: ${r.oasisReview.length} OASIS items, ${r.pocReview.length} POC locators, ${r.sdohAnswer.length} SDOH code(s)`);
  const keyCodes = r.sdohAnswer.map((a) => a.code);

  // 1. Perfect answers.
  const oP = scoreReviewItems(r.oasisReview, perfect(r.oasisReview));
  const pP = scoreReviewItems(r.pocReview, perfect(r.pocReview));
  const sP = scoreSdoh(r, keyCodes);
  check("perfect: OASIS 100%", oP.correct === oP.total && oP.percent === 100, `${oP.correct}/${oP.total}`);
  check("perfect: POC 100%", pP.correct === pP.total && pP.percent === 100, `${pP.correct}/${pP.total}`);
  check("perfect: SDOH 100%, nothing missed or wrong", sP.percent === 100 && sP.missed.length === 0 && sP.wrong.length === 0, JSON.stringify(sP));
  check("perfect: overall 100%", subScores({ coding: 100, medications: 100, oasis: oP.percent, poc: pP.percent, sdoh: sP.percent }).overall === 100);

  // 2. Flag everything: only the inconsistent items whose action is a
  // clinician flag earn a point; every consistent item is lost.
  for (const [name, items] of [["OASIS", r.oasisReview], ["POC", r.pocReview]]) {
    const s = scoreReviewItems(items, allAs(items, "inconsistent", "flag to clinician"));
    const expected = count(items, (i) => i.status === "inconsistent" && i.correctAction === "flag to clinician");
    check(`flag-everything: ${name} earns only the real clinician flags (${expected}/${items.length})`, s.correct === expected, `${s.correct}/${s.total}`);
    check(`flag-everything: ${name} is below 100%`, s.percent < 100);
  }
  // …and "all consistent" earns exactly the consistent items.
  for (const [name, items] of [["OASIS", r.oasisReview], ["POC", r.pocReview]]) {
    const s = scoreReviewItems(items, allAs(items, "consistent", ""));
    check(`all-consistent: ${name} earns exactly the consistent items`, s.correct === count(items, (i) => i.status === "consistent"), `${s.correct}/${s.total}`);
  }

  // 3. Miss everything (nothing answered).
  const oM = scoreReviewItems(r.oasisReview, {});
  const pM = scoreReviewItems(r.pocReview, {});
  const sM = scoreSdoh(r, []);
  check("miss-everything: OASIS 0, every row empty", oM.correct === 0 && oM.rows.every((x) => x.empty));
  check("miss-everything: POC 0", pM.correct === 0 && pM.percent === 0);
  check("miss-everything: SDOH lists every key code as missed", sM.missed.length === keyCodes.length && sM.points === 0);
  check("miss-everything: overall 0 with coding and medications at 0", subScores({ coding: 0, medications: 0, oasis: 0, poc: 0, sdoh: sM.percent }).overall === (keyCodes.length === 0 ? 20 : 0));

  // 4. Partial: right status, wrong action on every inconsistent item.
  for (const [name, items] of [["OASIS", r.oasisReview], ["POC", r.pocReview]]) {
    const answers = perfect(items);
    for (const i of items) if (i.status === "inconsistent") answers[i.itemId] = { status: "inconsistent", action: i.correctAction === "fix code" ? "flag to clinician" : "fix code" };
    const s = scoreReviewItems(items, answers);
    check(`partial: ${name} wrong action earns no point (${count(items, (i) => i.status === "consistent")}/${items.length})`, s.correct === count(items, (i) => i.status === "consistent"), `${s.correct}/${s.total}`);
  }
  const firstFinding = r.oasisReview.find((i) => i.status === "inconsistent") ?? r.pocReview.find((i) => i.status === "inconsistent");
  check("partial: status alone is not enough on an inconsistent item", !isReviewAnswerCorrect(firstFinding, { status: "inconsistent", action: "" }));
  check("partial: a consistent item ignores a stray action", r.oasisReview.filter((i) => i.status === "consistent").every((i) => isReviewAnswerCorrect(i, { status: "consistent", action: "fix code" })));

  // 5. SDOH over-coding: every not-coded item's code added on top of the key.
  const extra = r.sdohNotCoded.map((n) => n.wouldBeCode);
  const sO = scoreSdoh(r, [...keyCodes, ...extra]);
  check("over-coding: each wrong code costs 1 point, floor 0", sO.points === Math.max(0, keyCodes.length - extra.length), `points ${sO.points}`);
  check("over-coding: every wrong code gets its own explanation", sO.wrong.length === extra.length && sO.wrong.every((w) => w.explanation && w.explanation.reason), JSON.stringify(sO.wrong));
  const sOnlyWrong = scoreSdoh(r, extra.slice(0, 1));
  check("over-coding: wrong codes alone never go below 0", sOnlyWrong.points === 0 && sOnlyWrong.percent === 0);
  const sUnknown = scoreSdoh(r, [...keyCodes, "Z59.00"]);
  check("over-coding: an unrelated SDOH code is wrong, with no item explanation", sUnknown.wrong.length === 1 && sUnknown.wrong[0].explanation === null);
  check("SDOH entry is forgiving: lower case, spaces, duplicates", scoreSdoh(r, keyCodes.flatMap((k) => [` ${k.toLowerCase()} `, k])).points === keyCodes.length);

  // Wording shown in the feedback.
  check("answer text: not answered", answerText(undefined) === "Not answered");
  check("key text names the action", r.pocReview.filter((i) => i.status === "inconsistent").every((i) => keyText(i).startsWith("Inconsistent — ")));

  // Packet gating: review pages are hidden until the first Submit to QA,
  // and adding them never renumbers an earlier page.
  const before = buildPacket(c);
  const after = buildPacket(c, { includeReview: true });
  check("packet: no review page before Submit to QA", before.every((p) => !p.isReview));
  check("packet: review pages come last", after.length === before.length + r.docs.length && after.slice(before.length).every((p) => p.isReview));
  check("packet: earlier pages keep their numbers", before.every((p, i) => after[i].pageTitle === p.pageTitle && after[i].pageNumber === p.pageNumber));
}

// A chart where no SDOH code applies: full marks for adding none.
{
  const none = { sdohAnswer: [], sdohNotCoded: [{ fromItem: "D0700", response: "0 – Never", wouldBeCode: "Z60.4", reason: "x" }] };
  check("no-SDOH chart: adding nothing is 100%", scoreSdoh(none, []).percent === 100);
  check("no-SDOH chart: adding a code is 0%", scoreSdoh(none, ["Z60.4"]).percent === 0);
}

// ── SDOH documentation rule (I.C.21.c.17) ──────────────────────────────
console.log("\n== SDOH documentation rule");
{
  const byId = Object.fromEntries(emrCases.map((c) => [c.id, c]));
  const pagesOf = (id) => buildPacket(byId[id], { includeReview: true });
  const SRC = (index, item, pp) => `ICD-10-CM Official Guidelines I.B.14, I.C.21.c.17; FY 2027 ICD-10-CM Index: ${index}; OASIS-E2 Guidance Manual, ${item}, ${pp}`;
  const has = (errs, re) => errs.some((e) => re.test(e));

  // Every key code in the live data passes the rule, and every
  // screen-positive "not coded" entry gives the rule that stops it.
  for (const c of withReview) {
    const pages = pagesOf(c.id);
    for (const a of c.review.sdohAnswer) {
      const errs = checkSdohKey(a, pages);
      check(`${c.id} key ${a.code}: documented problem line + I.C.21.c.17 + Index`, errs.length === 0, errs.join("; "));
    }
    for (const n of c.review.sdohNotCoded) {
      const errs = checkSdohNotCodedPositive(n);
      check(`${c.id} not coded ${n.fromItem} "${n.response}": reason gives the rule`, errs.length === 0, errs.join("; "));
    }
  }

  // Screens.
  check("screen: B1300/D0700 2-4 positive, 0/1/7/8 not", ["2 – Sometimes", "3 – Often", "4 – Always"].every((r) => screenPositive("D0700", r) && screenPositive("B1300", r)) && ["0 – Never", "1 – Rarely", "7 – Patient declines to respond", "8 – Patient unable to respond"].every((r) => !screenPositive("D0700", r)));
  check("screen: M1100 row A and A1255 0 (Yes) positive", screenPositive("M1100", "A – Patient lives alone") && screenPositive("A1255", "0 – Yes") && !screenPositive("A1255", "1 – No") && !screenPositive("M1100", "B – Patient lives with other person(s) in the home"));

  // Lives alone WITHOUT a documented problem → Z60.2 is wrong (case-02 intake).
  const aloneOnly = { code: "Z60.2", fromItem: "M1100", response: "A – Patient lives alone", source: SRC("Living alone (problems with)", "M1100", "p. 117"),
    evidence: { page: "Referral / Intake", quote: "lives alone, daughter visits twice weekly, independent with most ADLs" } };
  check("lives alone, no problem documented → Z60.2 is wrong (I.C.21.c.17)", has(checkSdohKey(aloneOnly, pagesOf("case-02")), /Z60\.2: .*no documented risk or unmet need.*I\.C\.21\.c\.17/));
  // Lives alone WITH a documented unmet need → Z60.2 supported (case-03 H&P).
  const aloneNeed = { ...aloneOnly, evidence: { page: "History & Physical", quote: "moderate assist, uses walker for all transfers, lives alone" } };
  check("lives alone + documented need for help → Z60.2 supported", checkSdohKey(aloneNeed, pagesOf("case-03")).length === 0, checkSdohKey(aloneNeed, pagesOf("case-03")).join("; "));
  // The OASIS answer row is a screen, not documentation.
  const rowOnly = { code: "Z60.4", fromItem: "D0700", response: "3 – Often", source: SRC("Isolation, social", "D0700", "pp. 113–114"),
    evidence: { page: "OASIS-E2 Excerpt (2 of 2)", quote: "D0700 Social isolation | Response: 3 – Often" } };
  check("evidence = the OASIS answer row → rejected", has(checkSdohKey(rowOnly, pagesOf("case-04")), /OASIS answer row/));
  // Loneliness only → Z60.4 is wrong; documented isolation → supported.
  const lonely = { ...rowOnly, response: "2 – Sometimes", evidence: { page: "OASIS-E2 Excerpt (2 of 2)", quote: "sometimes feels lonely during the long afternoons" } };
  check("loneliness only → Z60.4 is wrong, R45.89 named", has(checkSdohKey(lonely, pagesOf("case-09")), /loneliness.*R45\.89/));
  const isolated = { ...rowOnly, evidence: { page: "OASIS-E2 Excerpt (2 of 2)", quote: "often feels cut off from his friends" } };
  check("documented social isolation → Z60.4 supported", checkSdohKey(isolated, pagesOf("case-04")).length === 0, checkSdohKey(isolated, pagesOf("case-04")).join("; "));
  // Missing or wrong evidence / citations.
  check("no evidence → rejected", has(checkSdohKey({ ...isolated, evidence: undefined }, pagesOf("case-04")), /needs evidence/));
  check("quote not on the page → rejected", has(checkSdohKey({ ...isolated, evidence: { page: "OASIS-E2 Excerpt (2 of 2)", quote: "not in this chart at all" } }, pagesOf("case-04")), /not on one line/));
  check("source without I.C.21.c.17 → rejected", has(checkSdohKey({ ...isolated, source: "ICD-10-CM Official Guidelines I.B.14; FY 2027 ICD-10-CM Index: Isolation, social" }, pagesOf("case-04")), /I\.C\.21\.c\.17/));
  check("source without the Index entry → rejected", has(checkSdohKey({ ...isolated, source: "ICD-10-CM Official Guidelines I.B.14, I.C.21.c.17" }, pagesOf("case-04")), /FY 2027 Index entry/));

  // Screen-positive "not coded" reasons.
  check("D0700 positive not coded without R45.89/provider/flag → rejected", checkSdohNotCodedPositive({ fromItem: "D0700", response: "3 – Often", reason: "Not coded." }).length === 2);
  check("M1100 lives alone not coded without I.C.21.c.17 → rejected", checkSdohNotCodedPositive({ fromItem: "M1100", response: "A – Patient lives alone", reason: "Not coded." }).length === 1);
  check("negative screen not coded needs no rule", checkSdohNotCodedPositive({ fromItem: "D0700", response: "1 – Rarely", reason: "x" }).length === 0);

  // Scoring on the live cases: the old codes are now wrong, with the rule shown.
  const s9 = scoreSdoh(byId["case-09"].review, ["Z60.4"]);
  check("case-09: entering Z60.4 for loneliness costs the point and explains R45.89", s9.percent === 0 && s9.wrong.length === 1 && /R45\.89/.test(s9.wrong[0].explanation?.reason ?? ""));
  for (const id of ["case-02", "case-10"]) {
    const sx = scoreSdoh(byId[id].review, ["Z60.2"]);
    check(`${id}: entering Z60.2 for "lives alone" with no documented problem is wrong (I.C.21.c.17)`, sx.wrong.length === 1 && /I\.C\.21\.c\.17/.test(sx.wrong[0].explanation?.reason ?? ""));
  }
  check("case-04: Z60.4 for documented isolation is still the key", byId["case-04"].review.sdohAnswer.some((a) => a.code === "Z60.4"));
}

// Overall = plain average of the five sub-scores.
check("overall is the rounded average", subScores({ coding: 100, medications: 80, oasis: 75, poc: 67, sdoh: 0 }).overall === 64);

console.log("");
if (failures > 0) {
  console.error(`test:emr-v3 — FAIL: ${failures} check(s) failed.`);
  process.exit(1);
}
console.log("test:emr-v3 — all checks passed.");
