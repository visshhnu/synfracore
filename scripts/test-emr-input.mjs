// fix/emr-code-input: tests for lib/emr-practice/normalizeIcdCode.ts and its
// use inside lib/emr-practice/scoring.ts's codeMatchesAnswer — the Practice
// EMR's forgiving ICD-10-CM code entry (trim/uppercase/space-removal,
// comma-as-decimal, leading-1/0-vs-I/O, missing dot, multi-code detection).
// Run with: npm run test:emr-input

import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-test-emr-input-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { normalizeIcdCode, leadingDigitCorrection, looksLikeMultipleCodes } = loadModule(join(ROOT, "lib/emr-practice/normalizeIcdCode.ts"));
const { codeMatchesAnswer } = loadModule(join(ROOT, "lib/emr-practice/scoring.ts"));

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log(`  ok - ${name}`);
  } else {
    failures++;
    console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`);
  }
}

// ── normalizeIcdCode: the exact cases from the task spec ──────────────────
const NORMALIZE_CASES = [
  ["113.0", "I13.0"],
  ["i13.0", "I13.0"],
  [" I13.0 ", "I13.0"],
  ["I130", "I13.0"],
  ["150,32", "I50.32"],
  ["N1830", "N18.30"],
  ["Z794", "Z79.4"],
  ["S72001D", "S72.001D"],
];

for (const [input, expected] of NORMALIZE_CASES) {
  const actual = normalizeIcdCode(input);
  check(`normalizeIcdCode(${JSON.stringify(input)}) === ${JSON.stringify(expected)}`, actual === expected, `got ${JSON.stringify(actual)}`);
}

// ── multi-code detection ────────────────────────────────────────────────
check(
  '"150,32 N18.30" is detected as two codes',
  looksLikeMultipleCodes("150,32 N18.30") === true
);
check(
  '"150,32" alone (comma as decimal) is NOT detected as two codes',
  looksLikeMultipleCodes("150,32") === false
);
check(
  '"I13.0 N18.30" (two real codes, space-separated) is detected as two codes',
  looksLikeMultipleCodes("I13.0 N18.30") === true
);
check(
  '"I13.0" alone is NOT detected as two codes',
  looksLikeMultipleCodes("I13.0") === false
);
check(
  '"I13.0; N18.30" (semicolon-separated) is detected as two codes',
  looksLikeMultipleCodes("I13.0; N18.30") === true
);

// ── leadingDigitCorrection ──────────────────────────────────────────────
check('leadingDigitCorrection("113.0") === "I"', leadingDigitCorrection("113.0") === "I");
check('leadingDigitCorrection("0789") === "O"', leadingDigitCorrection("0789") === "O");
check('leadingDigitCorrection("I13.0") === null (already a letter)', leadingDigitCorrection("I13.0") === null);
check('leadingDigitCorrection("N1830") === null (leading letter, not 1/0)', leadingDigitCorrection("N1830") === null);

// ── codeMatchesAnswer: normalization also drives scoring, not just lookup ──
check(
  'codeMatchesAnswer("113.0", "I13.0") — leading-digit typo still scores correct',
  codeMatchesAnswer("113.0", "I13.0") === true
);
check(
  'codeMatchesAnswer("i130", "I13.0") — lowercase + missing dot still scores correct',
  codeMatchesAnswer("i130", "I13.0") === true
);
check(
  'codeMatchesAnswer("N1830", "N18.30") — missing dot still scores correct',
  codeMatchesAnswer("N1830", "N18.30") === true
);
check(
  'codeMatchesAnswer("", "I13.0") — an empty box never matches',
  codeMatchesAnswer("", "I13.0") === false
);
check(
  'codeMatchesAnswer("Z79.4", "Z79.5") — a genuinely different code still does not match',
  codeMatchesAnswer("Z79.4", "Z79.5") === false
);
check(
  'codeMatchesAnswer respects acceptAlso with a normalized typo',
  codeMatchesAnswer("s72001d", "S72.001A", { "S72.001A": ["S72.001D"] }) === true
);

// ── EMR v2.1: medication review scoring, due dates, packet, coding score ──
{
  const { emrCases } = loadModule(join(ROOT, "lib/data/emr/index.ts"));
  const { scoreCase } = loadModule(join(ROOT, "lib/emr-practice/scoring.ts"));
  const { scoreMedicationReview, expectedAnswer, NO_DX } = loadModule(join(ROOT, "lib/emr-practice/medicationScoring.ts"));
  const { addDays, dueDate, isOverdue, DEMO_DATE } = loadModule(join(ROOT, "lib/emr-practice/demoDate.ts"));
  const { buildPacket, searchPacket } = loadModule(join(ROOT, "lib/emr-practice/packet.ts"));
  const byId = Object.fromEntries(emrCases.map((c) => [c.id, c]));

  // Every case: the answer key earns full marks, blanks earn none.
  for (const c of emrCases) {
    const key = c.medicationReview.map(expectedAnswer);
    const full = scoreMedicationReview(c, key);
    check(`${c.id}: the medication answer key scores ${full.total}/${full.total}`, full.correct === full.total && full.total === c.documents.medicationList.length);
    const none = scoreMedicationReview(c, []);
    check(`${c.id}: no medication answers scores 0`, none.correct === 0 && none.rows.every((r) => r.status === "empty"));
  }

  const c1 = byId["case-01"];
  const allNoDx = scoreMedicationReview(c1, c1.medicationReview.map(() => NO_DX));
  check("case-01: answering \"no matching diagnosis\" for everything scores 2/5 (statin, aspirin)", allNoDx.correct === 2, `got ${allNoDx.correct}`);
  const wrongDx = scoreMedicationReview(c1, ["Hypertension", "", "", "Hypertension", ""]);
  check("case-01: furosemide marked as a blood pressure medicine is wrong", wrongDx.rows[0].status === "wrong");
  check("case-01: a statin marked as supported is wrong", wrongDx.rows[3].status === "wrong");
  const alt = scoreMedicationReview(c1, ["Hypertensive heart and chronic kidney disease with heart failure"]);
  check("case-01: an alsoAccept diagnosis earns the mark", alt.rows[0].status === "correct");
  const c6 = byId["case-06"];
  check("case-06: aspirin accepts \"no matching diagnosis\" as well", scoreMedicationReview(c6, [NO_DX]).rows[0].status === "correct");

  // The medication review must never move the coding score.
  const rows = [
    { slot: "primary", code: "I13.0", onsetOrExacerbation: "", date: "", codingNote: "" },
    { slot: "secondary", code: "I50.32", onsetOrExacerbation: "", date: "", codingNote: "" },
    { slot: "secondary", code: "N18.30", onsetOrExacerbation: "", date: "", codingNote: "" },
  ];
  check("case-01: the answer key still scores 100% on coding", scoreCase(c1, rows).score === 100, `got ${scoreCase(c1, rows).score}`);
  check("scoreCase takes no medication input (2 parameters)", scoreCase.length === 2);

  // Due dates.
  check("addDays crosses a month end", addDays("2027-01-30", 2) === "2027-02-01");
  check("dueDate is the start-of-care date + 2 days", dueDate("2027-01-14") === "2027-01-16");
  check("a chart due before the demo date is overdue", isOverdue("2027-01-14", "2027-02-21") === true);
  check("a chart due on the demo date is not overdue", isOverdue("2027-02-19", "2027-02-21") === false);
  check("a chart due after the demo date is not overdue", isOverdue("2027-03-10", "2027-02-21") === false);
  check("the demo date splits the queue (some overdue, some not)", emrCases.some((c) => isOverdue(c.patient.socDate, DEMO_DATE)) && emrCases.some((c) => !isOverdue(c.patient.socDate, DEMO_DATE)));

  // Fix round: ROC due date, queryWorthy, the three corrected answers.
  const { dueBaseDate } = loadModule(join(ROOT, "lib/emr-practice/demoDate.ts"));
  const { NO_DX_LABEL, QUERY_WORTHY_NOTE } = loadModule(join(ROOT, "lib/emr-practice/medicationScoring.ts"));
  const c9 = byId["case-09"];
  check("case-09 (ROC) is due 2 days after the resumption date", dueDate(dueBaseDate(c9.patient, c9.episodeType)) === "2027-02-24");
  check("case-09 is not overdue on the demo date", !isOverdue(dueBaseDate(c9.patient, c9.episodeType), DEMO_DATE));
  check("a SOC case still counts from its SOC date", dueBaseDate(c1.patient, c1.episodeType) === c1.patient.socDate);
  const qw = emrCases.flatMap((c) => c.medicationReview.filter((e) => e.queryWorthy).map((e) => `${c.id}:${e.med.split(" ")[0]}`));
  check("queryWorthy is set only on case-03 alendronate and case-08 furosemide", qw.join() === "case-03:Alendronate,case-08:Furosemide", qw.join());
  check("option (b) wording", NO_DX_LABEL === "No matching diagnosis documented — don't code it from the medicine");
  check("query note wording", QUERY_WORTHY_NOTE === "Here a query could change the codes — send one.");
  const c2 = byId["case-02"], c3 = byId["case-03"];
  check("case-02 lisinopril: diabetic kidney disease is the key, no-dx also accepted",
    scoreMedicationReview(c2, ["", "", "Type 2 diabetes mellitus with diabetic chronic kidney disease"]).rows[2].status === "correct"
    && scoreMedicationReview(c2, ["", "", NO_DX]).rows[2].status === "correct");
  check("case-03 alendronate: the fracture is no longer accepted",
    scoreMedicationReview(c3, ["", "", "", "Closed fracture of the neck of the right femur, routine healing"]).rows[3].status === "wrong"
    && scoreMedicationReview(c3, ["", "", "", NO_DX]).rows[3].status === "correct");
  check("case-03 vitamin D still accepts the fracture", scoreMedicationReview(c3, ["", "Closed fracture of the neck of the right femur, routine healing"]).rows[1].status === "correct");
  check("case-06 atorvastatin: the stroke is the key, no-dx also accepted",
    scoreMedicationReview(c6, ["", "Cerebral infarction (stroke) with residual right dominant-side hemiplegia"]).rows[1].status === "correct"
    && scoreMedicationReview(c6, ["", NO_DX]).rows[1].status === "correct");

  // Packet.
  const pages = buildPacket(c1);
  check("case-01 packet: page numbers run 1..N", pages.every((p, i) => p.pageNumber === i + 1));
  check("case-01 packet: fax cover is page 1, visit schedule is last", pages[0].docType === "fax-cover" && pages[pages.length - 1].docType === "scheduling");
  check("case-01 packet: the seven original documents are all present", pages.filter((p) => p.isOriginal).length === 7);
  const dup = pages.find((p) => p.docType === "duplicate");
  const orig = pages.find((p) => p.isOriginal && p.docKey === dup.docKey);
  check("case-01 packet: the duplicate page is an exact copy", dup.lines.join("\n") === orig.lines.join("\n"));
  const hits = searchPacket(pages, "FUROSEMIDE");
  check("packet search is case-insensitive and finds every page", hits.length >= 4 && new Set(hits.map((h) => h.pageIndex)).size >= 3, `hits ${hits.length}`);
  check("packet search ignores a 1-letter query", searchPacket(pages, "a").length === 0);
}

if (failures > 0) {
  console.error(`\n${failures} failure(s).`);
  process.exit(1);
}
console.log("\ntest:emr-input — all checks passed.");
