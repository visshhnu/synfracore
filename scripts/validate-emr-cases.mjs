// Phase-D2 Part 2: guards the Practice EMR's case data
// (lib/data/emr/cases/*.ts) for medical accuracy and the "generic,
// clearly fictional" hard rules from CC-TASK-PHASE-D2-practice-emr.md.
//
// Branch-independent: reads only the current working tree and
// data/icd10cm/'s FY2027 files (no git ref), so it passes identically
// before and after any future merge.
//
// Checks:
//   1. Every `code` in primary/secondary/acceptAlso/commonMistakes.wrongCode
//      is a real billable FY2027 ICD-10-CM code (wrongCode may be any real
//      code — it's a plausible mistake, not a correct answer — but it must
//      exist). A query case's primary.code may be "" when answer.queryNeeded
//      is set, since there is deliberately no code to choose.
//   2. No answer key (primary + required secondaries) contains an
//      Excludes1 pair, per data/icd10cm/fy2027-instructional-notes.json's
//      "excludes1" field if present for a code. The current FY2027 parse
//      has no excludes1 data at all (confirmed by inspection — only
//      useAdditionalCode/codeFirst are populated), so this check runs
//      against zero real data today and prints a WARNING rather than
//      silently reporting a pass (CC-TASK-PHASE-D2-FIX Part D) — it's
//      still implemented, not skipped, so it starts working for real the
//      moment that field is ever populated.
//   3. Every `guideline` field is non-empty and matches the chapter-
//      specific guideline shape (I.A/B/C...), a Section II/III/IV citation
//      (e.g. "IV.J"), or literally names "Official Guidelines". A small set
//      of code prefixes (I13, I11, I69, L89, Z99) must cite one specific,
//      verified guideline section — see GUIDELINE_PREFIX_MAP.
//   4. Every document (referral, faceToFace, dischargeSummary,
//      historyAndPhysical if present, planOfCareOrders, socVisitNote) is
//      150-400 words, and every `why` has at most 30 words per sentence.
//   5. Every patient MRN starts with "DEMO-". A blocklist of real EMR
//      vendor names must not appear anywhere under lib/data/emr/** or
//      app/emr-practice/**.
//
// Run with: npm run validate:emr-cases

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { loadIcd10Data } from "./lib/icd10-check.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-emr-validate-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { emrCases } = loadModule(join(ROOT, "lib/data/emr/index.ts"));
const { billableCodes, billableDescriptions, instructionalNotes } = loadIcd10Data(ROOT);

const failures = [];

// CC-TASK-PHASE-D2-FIX Part D: the Excludes1 check above is a silent no-op
// whenever the FY2027 instructional-notes snapshot has no "excludes1" data
// at all (true today — the source CMS tabular XML needed to populate it
// isn't available in this workspace; see scripts/generate-icd10-notes.mjs).
// Warn instead of quietly reporting a pass in that case.
const hasExcludes1Data = Object.values(instructionalNotes ?? {}).some(
  (n) => Array.isArray(n?.excludes1) && n.excludes1.length > 0
);

// I.[A-C](.\d+)*(.[a-z](.\d+)?)? per the task spec — e.g. "I.C.9.a.4",
// "I.A.15", "I.C.19.a", "I.C.9" — or a Section II/III/IV citation of the
// form "IV.J" (Outpatient Services, item J — e.g. "code all documented
// conditions that coexist" for additional-diagnosis reporting) — or the
// literal string "Official Guidelines".
const GUIDELINE_RE = /^(I\.[A-C](\.\d+)*(\.[a-z](\.\d+)?)?|(II|III|IV)\.[A-Z])$/;

// CC-TASK-PHASE-D2-FIX Part A/D: verified against the FY2023 ICD-10-CM
// Official Guidelines PDF (docs/CPC & HHCoder/ICD_10_CM_Guidelines_FY2023
// (1).pdf) — I.C.9.a.3 is "Hypertensive Heart and Chronic Kidney Disease"
// (not a.4, which is Hypertensive Cerebrovascular Disease); I.C.9.a.1 is
// "Hypertension with Heart Disease"; I.C.9.d is "Sequelae of
// Cerebrovascular Disease" (not I.C.9.e, which is Acute Myocardial
// Infarction); I.C.12.a is the pressure ulcer stage codes section;
// I.C.21.c.3 is the "Status" Z-code category (covers Z99.81).
const GUIDELINE_PREFIX_MAP = {
  "I13": "I.C.9.a.3",
  "I11": "I.C.9.a.1",
  "I69": "I.C.9.d",
  "L89": "I.C.12.a",
  "Z99": "I.C.21.c.3",
};

function checkGuideline(label, guideline) {
  if (!guideline || guideline.trim() === "") {
    failures.push(`${label}: guideline field is empty`);
    return;
  }
  if (guideline === "Official Guidelines") return;
  if (!GUIDELINE_RE.test(guideline)) {
    failures.push(`${label}: guideline "${guideline}" doesn't match the expected citation shape and doesn't name "Official Guidelines"`);
  }
}

function checkCodeExists(label, code, { allowEmpty = false } = {}) {
  if (allowEmpty && code === "") return;
  if (!billableCodes.has(code)) {
    failures.push(`${label}: "${code}" is not a real billable FY2027 ICD-10-CM code`);
  }
}

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function checkDocumentLength(label, text) {
  const words = wordCount(text);
  if (words < 150 || words > 400) {
    failures.push(`${label}: ${words} words, outside the required 150-400 word range`);
  }
}

function checkWhySentences(label, why) {
  for (const sentence of why.split(/(?<=[.!?])\s+/)) {
    const words = wordCount(sentence);
    if (words > 30) {
      failures.push(`${label}: a sentence in "why" has ${words} words (max 30): "${sentence}"`);
    }
  }
}

function excludes1Pair(codeA, codeB) {
  if (!instructionalNotes) return false;
  for (const [a, b] of [[codeA, codeB], [codeB, codeA]]) {
    const entry = instructionalNotes[a];
    const excl = entry?.excludes1;
    if (Array.isArray(excl) && excl.some((group) => Array.isArray(group) && group.some((note) => typeof note === "string" && note.includes(b)))) {
      return true;
    }
  }
  return false;
}

const VENDOR_BLOCKLIST = [
  "WellSky", "HCHB", "Homecare Homebase", "Kinnser", "Axxess", "Netsmart", "MatrixCare", "Epic", "Cerner",
];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

for (const c of emrCases) {
  const label = c.id;

  if (!c.patient.mrn.startsWith("DEMO-")) {
    failures.push(`${label}: patient MRN "${c.patient.mrn}" does not start with "DEMO-"`);
  }

  // Code existence.
  const isQueryCase = !!c.answer.queryNeeded;
  checkCodeExists(`${label} primary`, c.answer.primary.code, { allowEmpty: isQueryCase });
  for (const sec of c.answer.secondary) {
    checkCodeExists(`${label} secondary ${sec.code}`, sec.code);
  }
  if (c.answer.acceptAlso) {
    for (const [key, alts] of Object.entries(c.answer.acceptAlso)) {
      checkCodeExists(`${label} acceptAlso key ${key}`, key, { allowEmpty: isQueryCase });
      for (const alt of alts) checkCodeExists(`${label} acceptAlso alt ${alt}`, alt);
    }
  }
  for (const mistake of c.commonMistakes) {
    checkCodeExists(`${label} commonMistakes.wrongCode ${mistake.wrongCode}`, mistake.wrongCode);
  }

  // Excludes1 pairs among actual answer-key codes (primary + required secondaries).
  const answerCodes = [c.answer.primary.code, ...c.answer.secondary.filter((s) => s.required).map((s) => s.code)].filter(Boolean);
  for (let i = 0; i < answerCodes.length; i++) {
    for (let j = i + 1; j < answerCodes.length; j++) {
      if (excludes1Pair(answerCodes[i], answerCodes[j])) {
        failures.push(`${label}: answer key contains an Excludes1 pair (${answerCodes[i]}, ${answerCodes[j]})`);
      }
    }
  }

  // Guideline fields.
  checkGuideline(`${label} primary`, c.answer.primary.guideline);
  for (const sec of c.answer.secondary) checkGuideline(`${label} secondary ${sec.code}`, sec.guideline);

  // Guideline-prefix map (CC-TASK-PHASE-D2-FIX Part A/D): a handful of code
  // prefixes have one specific, verified guideline-section citation — catch
  // a stale/wrong citation (e.g. the pre-fix "I.C.9.a.4" for I13.0) instead
  // of only checking that *some* valid-shaped citation was given.
  for (const sec of [c.answer.primary, ...c.answer.secondary]) {
    if (!sec.code) continue;
    for (const [prefix, expected] of Object.entries(GUIDELINE_PREFIX_MAP)) {
      if (sec.code.startsWith(prefix) && sec.guideline !== expected) {
        failures.push(`${label}: code "${sec.code}" (prefix "${prefix}") cites guideline "${sec.guideline}", expected "${expected}"`);
      }
    }
  }

  // Document lengths.
  const docs = c.documents;
  for (const key of ["referral", "faceToFace", "dischargeSummary", "planOfCareOrders", "socVisitNote"]) {
    checkDocumentLength(`${label} documents.${key}`, docs[key]);
  }
  if (docs.historyAndPhysical) {
    checkDocumentLength(`${label} documents.historyAndPhysical`, docs.historyAndPhysical);
  }

  // Why sentence length.
  checkWhySentences(`${label} primary.why`, c.answer.primary.why);
  for (const sec of c.answer.secondary) checkWhySentences(`${label} secondary ${sec.code}.why`, sec.why);
}

// Vendor-name blocklist across lib/data/emr/** and app/emr-practice/**.
const scanDirs = [join(ROOT, "lib/data/emr"), join(ROOT, "app/emr-practice")];
for (const dir of scanDirs) {
  let files = [];
  try {
    files = walk(dir);
  } catch {
    continue; // app/emr-practice may not exist yet at the point this check first runs
  }
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const vendor of VENDOR_BLOCKLIST) {
      if (text.includes(vendor)) {
        failures.push(`${relative(ROOT, file).replace(/\\/g, "/")}: contains blocked vendor name "${vendor}"`);
      }
    }
  }
}

console.log(`validate:emr-cases — ${emrCases.length} case(s) checked.`);

if (!hasExcludes1Data) {
  console.warn(
    "\nWARNING: Excludes1 data unavailable — check skipped. " +
    "data/icd10cm/fy2027-instructional-notes.json has no \"excludes1\" entries, " +
    "so the Excludes1-pair guard above ran against zero real data and cannot " +
    "catch an actual Excludes1 conflict in any case's answer key. This is not " +
    "a pass — it's an unverified check. Fix by re-running " +
    "scripts/generate-icd10-notes.mjs against the CMS tabular XML (not present " +
    "in this workspace) once scripts/lib/parse-icd10-notes.mjs captures " +
    "excludes1, not just useAdditionalCode/codeFirst.\n"
  );
}

if (failures.length > 0) {
  console.error(`\nvalidate:emr-cases — FAIL: ${failures.length} issue(s):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log("validate:emr-cases — all checks passed" + (hasExcludes1Data ? "." : " (Excludes1 check unverified — see WARNING above)."));
