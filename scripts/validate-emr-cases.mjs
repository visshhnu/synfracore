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
//   6. (EMR v2.1) Answer-key lock: every case's answer key (primary,
//      secondary, acceptAlso, queryNeeded) must equal
//      scripts/emr-answer-key-snapshot.json, taken from main before v2.1.
//      Packet pages and the medication review may never change an answer.
//      To change a key on purpose, edit the case and re-run with
//      --update-answer-key-snapshot (and say so in the task report).
//   7. (EMR v2.1) Packet pages: 8-14 pages per case; one fax cover whose
//      "Pages: N" equals the number of faxed pages; a face sheet, vitals
//      flowsheet, progress note, visit schedule, a duplicate and a blank or
//      unreadable page. No extra page may contain an ICD-10-CM code pattern,
//      a real EMR vendor name, or a diagnosis term (DIAGNOSIS_TERMS) that is
//      not in the case's documentedDiagnoses. Every documentedDiagnoses
//      entry must itself be backed by the original documents
//      (its key words must appear in them).
//   8. (EMR v2.1) Medication review: exactly one entry per medicine in
//      documents.medicationList, same order; reason is 30 words or fewer;
//      sourceDoc is a real page title in the packet (sourceDoc is the
//      citation — the reason doesn't have to repeat it).
//      "supported" entries: `supports` is in documentedDiagnoses and
//      `evidence` is an exact quote found on the sourceDoc page.
//      Any entry with `absentTerms`: none of them appears on any page
//      of the packet (the absence is checked, not assumed).
//      queryWorthy entries accept no-dx or have `supports`, and their reason
//      says "query"; no other reason may say "query".
//   9. (EMR v2.1 fix round) Start-of-care dates on added pages equal the
//      visit date in the SOC/ROC visit note; a non-ROC case's socDate equals
//      it too; a ROC case's rocDate and
//      "Resumption of care:" dates equal it too.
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
const { buildPacket } = loadModule(join(ROOT, "lib/emr-practice/packet.ts"));

const failures = [];

// ── EMR v2.1 ────────────────────────────────────────────────────────────
const SNAPSHOT_PATH = join(ROOT, "scripts/emr-answer-key-snapshot.json");
const UPDATE_SNAPSHOT = process.argv.includes("--update-answer-key-snapshot");

function answerKeyOf(c) {
  return {
    primary: c.answer.primary,
    secondary: c.answer.secondary,
    acceptAlso: c.answer.acceptAlso ?? null,
    queryNeeded: c.answer.queryNeeded ?? null,
  };
}

// An ICD-10-CM code shape: letter, digit, letter-or-digit, optional dot part.
// Case-sensitive on purpose, so "A1c" (lab test) is not a match.
const ICD_PATTERN = /\b[A-TV-Z][0-9][0-9A-Z](?:\.[0-9A-Z]{1,4})?\b/;

// Diagnosis words an extra packet page may use only when the case's
// documentedDiagnoses already contains them. Lower-case substring match.
// Not a full medical dictionary: it is a tripwire for the diagnoses a
// home-health packet is most likely to name by accident. Symptoms and
// events (pain, swelling, fall, wound) are deliberately not listed.
const DIAGNOSIS_TERMS = [
  "hypertensi", "heart failure", "chf", "htn", "kidney disease", "ckd", "renal failure",
  "diabet", "copd", "obstructive pulmonary", "emphysema", "asthma", "bronchitis", "pneumonia",
  "stroke", "infarction", "hemiplegia", "hemiparesis", "aphasia", "fibrillation", "arrhythmia",
  "angina", "coronary", "cardiomyopathy", "osteoporosis", "osteopenia", "arthritis", "gout",
  "hyperlipidemia", "cholesterol", "lipid", "anemia", "depression", "anxiety", "dementia",
  "alzheimer", "parkinson", "cancer", "carcinoma", "tumor", "gerd", "reflux", "constipation",
  "incontinence", "neuropathy", "retinopathy", "cataract", "glaucoma", "fracture", "ulcer",
  "venous insufficiency", "thrombosis", "embolism", "infection", "sepsis", "cellulitis",
  "obesity", "malnutrition", "deficiency", "insomnia", "seizure", "epilepsy", "acidosis",
  "hypothyroid", "hyperthyroid", "hypoglycemia", "hyperglycemia", "dehydration", "delirium",
  "osteomyelitis", "gangrene", "amputation", "dysphagia", "deconditioning",
];

// Small words that don't help prove a documentedDiagnoses entry is backed by
// the original documents.
const DX_STOPWORDS = new Set([
  "with", "and", "the", "of", "after", "not", "this", "type", "use", "term", "long", "new",
  "onset", "stage", "side", "left", "right", "newly", "started", "treated", "episode", "weeks",
  "ago", "minor", "limited", "skin", "region", "documented", "acuity", "stable", "former",
  "chronic", "disease", "neck", "closed", "routine", "home", "lower", "extremity", "residual",
  "dominant", "resolved", "hospitalization", "therapy", "supplemental", "breakdown",
]);

function wordsOf(text) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

function checkV21(c) {
  const label = c.id;
  const documented = Array.isArray(c.documentedDiagnoses) ? c.documentedDiagnoses : [];
  if (documented.length === 0) {
    failures.push(`${label}: documentedDiagnoses is missing or empty`);
  }
  const documentedLower = documented.join(" | ").toLowerCase();

  const pages = buildPacket(c);
  const originals = pages.filter((p) => p.isOriginal);
  const extras = pages.filter((p) => !p.isOriginal);
  const originalText = originals.map((p) => p.lines.join("\n")).join("\n").toLowerCase();
  const allText = pages.map((p) => p.lines.join("\n")).join("\n").toLowerCase();

  // documentedDiagnoses must be backed by the original documents.
  for (const dx of documented) {
    const key = wordsOf(dx).filter((w) => w.length > 3 && !DX_STOPWORDS.has(w));
    const missing = key.filter((w) => !originalText.includes(w));
    if (key.length === 0 || missing.length > 0) {
      failures.push(`${label}: documentedDiagnoses entry "${dx}" is not backed by the original documents (not found: ${missing.join(", ") || "no key words"})`);
    }
  }

  // Packet shape.
  if (pages.length < 8 || pages.length > 14) {
    failures.push(`${label}: packet has ${pages.length} pages, outside the 8-14 range`);
  }
  if (extras.length < 4 || extras.length > 8) {
    failures.push(`${label}: ${extras.length} extra packet pages, outside the 4-8 range`);
  }
  const countType = (t) => extras.filter((p) => p.docType === t).length;
  for (const t of ["fax-cover", "face-sheet", "vitals-flowsheet", "progress-note", "scheduling", "duplicate"]) {
    if (countType(t) !== 1) failures.push(`${label}: packet needs exactly one "${t}" page, found ${countType(t)}`);
  }
  if (countType("blank") + countType("unreadable") !== 1) {
    failures.push(`${label}: packet needs exactly one blank or unreadable page`);
  }
  const titles = pages.map((p) => p.pageTitle);
  for (const t of new Set(titles)) {
    if (titles.filter((x) => x === t).length > 1) failures.push(`${label}: two packet pages share the title "${t}"`);
  }

  // Fax cover page count must be true.
  const cover = extras.find((p) => p.docType === "fax-cover");
  const faxedCount = pages.filter((p) => p.origin === "fax").length;
  if (cover) {
    const m = cover.lines.join("\n").match(/Pages: (\d+)/);
    if (!m) failures.push(`${label}: fax cover has no "Pages: N" line`);
    else if (Number(m[1]) !== faxedCount) failures.push(`${label}: fax cover says ${m[1]} pages but the packet has ${faxedCount} faxed pages`);
    if (!cover.date) failures.push(`${label}: fax cover has no date (needed for the "Received via fax" stamp)`);
  }

  // Vitals flowsheet: 3-5 readings (rows that start with a date).
  const vitals = extras.find((p) => p.docType === "vitals-flowsheet");
  if (vitals) {
    const readings = vitals.lines.filter((l) => /^\d{4}-\d{2}-\d{2}/.test(l)).length;
    if (readings < 3 || readings > 5) failures.push(`${label}: vitals flowsheet has ${readings} readings, expected 3-5`);
  }

  // Extra pages: no codes, no undocumented diagnoses, no vendor names.
  // A duplicate page is a copy of an original document, so it is skipped.
  for (const p of extras) {
    if (p.docType === "duplicate") {
      if (p.lines.length === 0) failures.push(`${label}: duplicate page "${p.pageTitle}" copies a document this case doesn't have`);
      continue;
    }
    if (p.lines.length === 0) failures.push(`${label}: packet page "${p.pageTitle}" has no lines`);
    for (const line of p.lines) {
      const code = line.match(ICD_PATTERN);
      if (code) failures.push(`${label}: packet page "${p.pageTitle}" contains an ICD-10 code pattern "${code[0]}"`);
      const lower = line.toLowerCase();
      for (const term of DIAGNOSIS_TERMS) {
        if (lower.includes(term) && !documentedLower.includes(term)) {
          failures.push(`${label}: packet page "${p.pageTitle}" uses diagnosis term "${term}", which is not in documentedDiagnoses`);
        }
      }
    }
  }

  // Medication review.
  const meds = c.documents.medicationList;
  const review = Array.isArray(c.medicationReview) ? c.medicationReview : [];
  if (review.length !== meds.length) {
    failures.push(`${label}: medicationReview has ${review.length} entries for ${meds.length} medicines`);
  }
  meds.forEach((med, i) => {
    const e = review[i];
    if (!e) return;
    const where = `${label} medicationReview[${i}]`;
    if (e.med !== med) failures.push(`${where}: med "${e.med}" does not match medicationList[${i}] "${med}"`);
    if (e.answer !== "supported" && e.answer !== "no-documented-dx") failures.push(`${where}: answer "${e.answer}" is not valid`);
    const words = wordCount(e.reason ?? "");
    if (words === 0 || words > 30) failures.push(`${where}: reason has ${words} words (must be 1-30)`);
    // The citation is sourceDoc itself (shown as "Open: <page>" with the
    // quoted document line). The fix round's owner-written reasons don't
    // repeat the page name, so the reason is no longer required to.
    const page = pages.find((p) => p.pageTitle === e.sourceDoc);
    if (!page) failures.push(`${where}: sourceDoc "${e.sourceDoc}" is not a page title in this packet`);

    // Query wording (fix round A4/A5): only a queryWorthy entry may mention
    // a query, and a queryWorthy entry must say "query".
    const mentionsQuery = /\bquer(y|ies|ied)\b/i.test(e.reason ?? "");
    if (e.queryWorthy) {
      if (!(e.answer === "no-documented-dx" || e.supports)) failures.push(`${where}: queryWorthy needs answer "no-documented-dx" or a supports entry`);
      if (!mentionsQuery) failures.push(`${where}: queryWorthy entry's reason must contain the word "query"`);
    } else if (mentionsQuery) {
      failures.push(`${where}: reason mentions a query but the entry is not queryWorthy — say "don't code it from the medicine" instead`);
    }
    if (e.queryWorthy !== undefined && typeof e.queryWorthy !== "boolean") failures.push(`${where}: queryWorthy must be true/false`);
    for (const alt of e.alsoAccept ?? []) {
      if (alt !== "no-documented-dx" && !documented.includes(alt)) failures.push(`${where}: alsoAccept "${alt}" is not in documentedDiagnoses`);
      if (alt === e.supports || (alt === "no-documented-dx" && e.answer === "no-documented-dx")) failures.push(`${where}: alsoAccept repeats the main answer`);
    }
    if (e.answer === "supported") {
      if (!e.supports || !documented.includes(e.supports)) failures.push(`${where}: supports "${e.supports}" is not in documentedDiagnoses`);
      if (!e.evidence || e.evidence.trim().length < 12) failures.push(`${where}: a "supported" answer needs an evidence quote`);
      else if (page && !page.lines.join("\n").includes(e.evidence)) failures.push(`${where}: evidence quote is not found on page "${e.sourceDoc}"`);
      if (page && !page.isOriginal) failures.push(`${where}: evidence must come from an original document, not an added packet page`);
    } else if (e.answer === "no-documented-dx") {
      if (e.supports) failures.push(`${where}: a "no-documented-dx" answer must not set supports`);
      if (!Array.isArray(e.absentTerms) || e.absentTerms.length === 0) failures.push(`${where}: a "no-documented-dx" answer needs absentTerms`);
    }
    // absentTerms are checked on every entry that has them: on a
    // "supported" entry they prove a "don't add X" teaching point.
    for (const term of e.absentTerms ?? []) {
      if (allText.includes(term.toLowerCase())) failures.push(`${where}: absentTerms "${term}" does appear in the packet, so the diagnosis may be documented after all`);
    }
  });

  // Dates (fix round B1/B2): a "Start of care" date printed on an added
  // packet page must equal the SOC visit note's date; a "Resumption of
  // care" date must equal the ROC visit note's date. A ROC case needs
  // patient.rocDate, equal to that same date.
  const visitDate = (c.documents.socVisitNote.match(/Visit date (\d{4}-\d{2}-\d{2})/) ?? [])[1];
  const isRoc = c.episodeType === "ROC";
  if (!visitDate) failures.push(`${label}: socVisitNote has no "Visit date YYYY-MM-DD"`);
  if (isRoc && c.patient.rocDate !== visitDate) failures.push(`${label}: ROC case needs patient.rocDate = ROC visit note date ${visitDate}, got ${c.patient.rocDate}`);
  if (!isRoc && c.patient.rocDate) failures.push(`${label}: rocDate is set on a ${c.episodeType} case`);
  // socDate is shown in the banner and queue and drives Due, so it must be
  // the SOC visit date too (a ROC case keeps its original episode SOC).
  if (!isRoc && c.patient.socDate !== visitDate) failures.push(`${label}: patient.socDate ${c.patient.socDate} must equal the SOC visit note date ${visitDate}`);
  for (const p of extras) {
    if (p.docType === "duplicate") continue;
    for (const line of p.lines) {
      for (const m of line.matchAll(/start of care(?: requested)?:? (\d{4}-\d{2}-\d{2})/gi)) {
        // On a ROC case the start of care is the original episode's, before
        // this hospital stay; only the resumption date is tied to the note.
        if (!isRoc && m[1] !== visitDate) failures.push(`${label}: packet page "${p.pageTitle}" says start of care ${m[1]}, but the SOC visit note is dated ${visitDate}`);
      }
      for (const m of line.matchAll(/resumption of care(?: requested)?:? (\d{4}-\d{2}-\d{2})/gi)) {
        if (m[1] !== visitDate) failures.push(`${label}: packet page "${p.pageTitle}" says resumption of care ${m[1]}, but the ROC visit note is dated ${visitDate}`);
      }
    }
  }
}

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

  checkV21(c);
}

// Answer-key lock (check 6).
{
  const current = Object.fromEntries(emrCases.map((c) => [c.id, answerKeyOf(c)]));
  if (UPDATE_SNAPSHOT) {
    const prev = JSON.parse(readFileSync(SNAPSHOT_PATH, "utf8"));
    writeFileSync(SNAPSHOT_PATH, JSON.stringify({ ...prev, generatedFrom: "working tree, updated on purpose", cases: current }, null, 2) + "\n");
    console.log("validate:emr-cases — answer-key snapshot rewritten from the working tree.");
  } else {
    let snapshot = null;
    try {
      snapshot = JSON.parse(readFileSync(SNAPSHOT_PATH, "utf8"));
    } catch {
      failures.push("scripts/emr-answer-key-snapshot.json is missing or unreadable — the answer-key lock cannot run");
    }
    if (snapshot) {
      const ids = new Set([...Object.keys(snapshot.cases), ...Object.keys(current)]);
      for (const id of ids) {
        if (!snapshot.cases[id]) failures.push(`${id}: no answer key in scripts/emr-answer-key-snapshot.json`);
        else if (!current[id]) failures.push(`${id}: in the answer-key snapshot but no longer a case`);
        else if (JSON.stringify(snapshot.cases[id]) !== JSON.stringify(current[id])) {
          failures.push(`${id}: answer key differs from scripts/emr-answer-key-snapshot.json — answer keys must not change`);
        }
      }
    }
  }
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
