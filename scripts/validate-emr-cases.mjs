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
//  10. (EMR v3) OASIS / Plan of Care / SDOH review, for every case that has
//      `review`: OASIS-E2 excerpt + one CMS-485-style page, dated the visit
//      date; their lines show only billable codes, no SDOH code, no
//      undocumented diagnosis word and no answer-giveaway word. Every item
//      has whyPlain (1-3 sentences, ≤30 words each), source, correctAction
//      ("no action" ⇔ consistent; OASIS "fix code" only on M1021/M1023)
//      and evidence quotes found on one line of the cited page; a clinician
//      flag's nextStep asks "Please review" and is not leading. 4-6 seeded
//      findings. Key rules: M1021 = coding primary, never V/W/X/Y; M1023 =
//      required secondaries; M1028 agrees with the codes; M1033 10 is
//      exclusive; M1311 never counts Stage 1; O0110 oxygen/dialysis ⇔
//      Z99.81/Z99.2. SDOH: billable, mapped B1300→Z55.6, D0700→Z60.4,
//      M1100→Z60.2, A1255→Z59.82; the OASIS answer is a SCREEN (2/3/4,
//      "alone", "Yes") and the screen line is on the excerpt; never primary.
//      The CODE follows the documentation (lib/emr-practice/sdohRules.ts):
//      every key code cites a documented problem/risk line (not the OASIS
//      answer row) that describes its problem, plus guideline I.C.21.c.17
//      and its FY 2027 ICD-10-CM Index entry. A screen-positive answer with
//      no documented problem is "not coded", and its reason gives the rule
//      (I.C.21.c.17; for D0700 loneliness, R45.89 + provider + flag).
//      Review keys are locked in the snapshot's "reviewCases".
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
const { screenPositive, checkSdohKey, checkSdohNotCodedPositive } = loadModule(join(ROOT, "lib/emr-practice/sdohRules.ts"));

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

// ── EMR v3: OASIS review, Plan of Care review, SDOH (check 10) ─────────
// See the header of lib/data/emr/types.ts ("EMR v3"). A case without a
// `review` is counted and reported, not failed, while the cases are
// written one at a time.
const V3_SDOH_MAP = { B1300: "Z55.6", D0700: "Z60.4", M1100: "Z60.2", A1255: "Z59.82" };
const V3_OASIS_ITEMS = /^(M1021|M1023|M1028|M1033|M1311|GG0130[A-H]|GG0170[A-S]\d?|K0520|O0110|B1300|D0700|M1100|A1255)$/;
const V3_POC_LOCATORS = /^(1[0-7]|18A|18B|19|2[0-2])$/;
// Pages in the OASIS-E2 Guidance Manual (CMS, effective 2026-04-01; printed
// page numbers equal PDF page numbers). Every OASIS source must cite the
// first page of its item. Verified 2026-12-12 against the downloaded PDF.
const V3_MANUAL_PAGES = {
  M1021: 175, M1023: 175, M1028: 178, M1033: 181, M1311: 207, K0520: 198, O0110: 243,
  GG0130E: 151, GG0170D: 158, GG0170J: 163, B1300: 70, D0700: 113, M1100: 117, A1255: 50,
};
// 42 CFR 484.60(a)(2) sub-item for each CMS-485 locator (eCFR text, read
// 2026-12-12). Locator 17 (allergies) has no sub-item of its own: (xvi).
const V3_CFR_SUBITEM = {
  "10": "(x)", "11": "(i)", "12": "(i)", "13": "(i)", "14": "(iii)", "15": "(xi)", "16": "(ix)", "17": "(xvi)",
  "18A": "(vii)", "18B": "(viii)", "19": "(ii)", "20": "(v)", "21": "(iv)", "22": "(xiv)",
};
// SDOH interview answers exactly as the excerpt prints them ("2 – Sometimes").
const V3_SDOH_RESPONSE = {
  B1300: /^([0-4]) – (Never|Rarely|Sometimes|Often|Always)$|^7 – Patient declines to respond$|^8 – Patient unable to respond$/,
  D0700: /^([0-4]) – (Never|Rarely|Sometimes|Often|Always)$|^7 – Patient declines to respond$|^8 – Patient unable to respond$/,
  A1255: /^(0 – Yes|1 – No|7 – Patient declines to respond|8 – Patient unable to respond)$/,
  M1100: /^[ABC] – Patient (lives alone|lives with other person\(s\) in the home|lives in congregate situation)$/,
};
const SCALE = ["Never", "Rarely", "Sometimes", "Often", "Always"];
// Words that would give a review answer away if they were printed on the
// OASIS excerpt or the Plan of Care draft.
const V3_GIVEAWAY = /\b(inconsistent|consistent|flag(ged|s)?|errors?|incorrect|wrong|should|missing|measurable|quer(y|ies)|sdoh|fix(ed)?|z5[5-9]|z6[0-5])\b/i;
// Standard OASIS item labels that contain a DIAGNOSIS_TERMS word.
const V3_ALLOWED_LABELS = ["pressure ulcers/injuries"];
const V3_LEADING = /\b(should be|change it to|isn't it|don't you think|wouldn't you say|please (mark|code|check) )/i;
const SDOH_CATEGORY = /^Z(5[5-9]|6[0-5])/;
const v3Missing = [];
const v3ReviewKeys = {};
const v3Coverage = {};

function sentenceCount(text) {
  return text.trim().split(/(?<=[.!?]["”]?)\s+/).filter((s) => s.trim()).length;
}

function checkV3(c) {
  const label = `${c.id} review`;
  const r = c.review;
  if (!r) {
    v3Missing.push(c.id);
    return;
  }
  if (r.reviewedBy !== "pending") failures.push(`${label}: reviewedBy must stay "pending" until a working coder signs off`);
  if (!Array.isArray(r.learningPoints) || r.learningPoints.length !== 3) failures.push(`${label}: needs exactly 3 learningPoints`);

  const documentedLower = (c.documentedDiagnoses ?? []).join(" | ").toLowerCase();
  const pages = buildPacket(c, { includeReview: true });
  const reviewPages = pages.filter((p) => p.isReview);
  const oasisPages = reviewPages.filter((p) => p.docType === "oasis-excerpt");
  const pocPages = reviewPages.filter((p) => p.docType === "poc-485");
  if (oasisPages.length < 1) failures.push(`${label}: needs an "oasis-excerpt" document`);
  if (pocPages.length !== 1) failures.push(`${label}: needs exactly one "poc-485" document, found ${pocPages.length}`);
  const titles = pages.map((p) => p.pageTitle);
  for (const t of new Set(titles)) {
    if (titles.filter((x) => x === t).length > 1) failures.push(`${label}: two packet pages share the title "${t}"`);
  }
  const visitDate = (c.documents.socVisitNote.match(/Visit date (\d{4}-\d{2}-\d{2})/) ?? [])[1];
  const answerCodes = [c.answer.primary.code, ...c.answer.secondary.map((s) => s.code)].filter(Boolean);
  const sdohKeyCodes = new Set((r.sdohAnswer ?? []).map((a) => a.code));

  // Review pages: real codes only, no SDOH codes, no undocumented diagnosis
  // words, no answer giveaways, dates tied to the visit note.
  for (const p of reviewPages) {
    if (p.lines.length === 0) failures.push(`${label}: page "${p.pageTitle}" has no lines`);
    if (p.date !== visitDate) failures.push(`${label}: page "${p.pageTitle}" is dated ${p.date}, but the visit note is dated ${visitDate}`);
    for (const line of p.lines) {
      for (const m of line.matchAll(new RegExp(ICD_PATTERN.source, "g"))) {
        if (!billableCodes.has(m[0])) failures.push(`${label}: page "${p.pageTitle}" shows "${m[0]}", which is not a billable FY2027 code`);
        if (SDOH_CATEGORY.test(m[0])) failures.push(`${label}: page "${p.pageTitle}" shows SDOH code ${m[0]} — that gives Step 5 away`);
      }
      const g = line.match(V3_GIVEAWAY);
      if (g) failures.push(`${label}: page "${p.pageTitle}" contains "${g[0]}", which gives a review answer away`);
      let lower = line.toLowerCase();
      for (const ok of V3_ALLOWED_LABELS) lower = lower.split(ok).join(" ");
      for (const term of DIAGNOSIS_TERMS) {
        if (lower.includes(term) && !documentedLower.includes(term)) {
          failures.push(`${label}: page "${p.pageTitle}" uses diagnosis term "${term}", which is not in documentedDiagnoses`);
        }
      }
      for (const m of line.matchAll(/start of care:? (\d{4}-\d{2}-\d{2})/gi)) {
        if (c.episodeType !== "ROC" && m[1] !== visitDate) failures.push(`${label}: page "${p.pageTitle}" says start of care ${m[1]}, but the SOC visit note is dated ${visitDate}`);
      }
    }
  }

  // Items.
  const checkItems = (items, kind) => {
    if (!Array.isArray(items) || items.length === 0) {
      failures.push(`${label}: ${kind} has no items`);
      return;
    }
    const ids = new Set();
    for (const it of items) {
      const where = `${label} ${kind} ${it.itemId}`;
      if (ids.has(it.itemId)) failures.push(`${where}: duplicate itemId`);
      ids.add(it.itemId);
      if (kind === "oasisReview" && !V3_OASIS_ITEMS.test(it.itemId)) failures.push(`${where}: not a known OASIS-E2 item id`);
      if (kind === "pocReview" && !V3_POC_LOCATORS.test(it.itemId)) failures.push(`${where}: not a CMS-485 locator 10-22 (18A/18B)`);
      if (!it.label?.trim() || !it.shownAnswer?.trim()) failures.push(`${where}: label and shownAnswer are required`);
      if (it.status !== "consistent" && it.status !== "inconsistent") failures.push(`${where}: status "${it.status}" is not valid`);
      if (!["no action", "flag to clinician", "fix code"].includes(it.correctAction)) failures.push(`${where}: correctAction "${it.correctAction}" is not valid`);
      if ((it.status === "consistent") !== (it.correctAction === "no action")) failures.push(`${where}: "no action" goes with "consistent", and only with it`);
      const n = sentenceCount(it.whyPlain ?? "");
      if (n < 1 || n > 3) failures.push(`${where}: whyPlain has ${n} sentences (1-3)`);
      checkWhySentences(`${where} whyPlain`, it.whyPlain ?? "");
      const src = it.source ?? "";
      if (kind === "oasisReview") {
        const pg = V3_MANUAL_PAGES[it.itemId];
        if (!pg) failures.push(`${where}: no verified manual page for this item — add it to V3_MANUAL_PAGES after checking the manual`);
        else if (!new RegExp(`OASIS-E2 Guidance Manual, ${it.itemId}, pp?\\. ${pg}\\b`).test(src)) failures.push(`${where}: source must cite "OASIS-E2 Guidance Manual, ${it.itemId}, p. ${pg}…"`);
      }
      if (kind === "pocReview") {
        const cfr = src.match(/42 CFR 484\.60\(a\)\(2\)(\([ivx]+\))?/);
        if (!cfr && !/Official Guidelines/.test(src)) failures.push(`${where}: source must cite 42 CFR 484.60 or an Official Guideline`);
        if (cfr && cfr[1] !== V3_CFR_SUBITEM[it.itemId]) failures.push(`${where}: cite 42 CFR 484.60(a)(2)${V3_CFR_SUBITEM[it.itemId]} for locator ${it.itemId}`);
      }
      if (!Array.isArray(it.evidence) || it.evidence.length === 0) failures.push(`${where}: needs at least one evidence quote`);
      for (const ev of it.evidence ?? []) {
        const page = pages.find((p) => p.pageTitle === ev.page);
        if (!page) failures.push(`${where}: evidence page "${ev.page}" is not in the packet`);
        else if (!ev.quote || ev.quote.length < 6 || !page.lines.some((l) => l.includes(ev.quote))) failures.push(`${where}: evidence quote is not on one line of "${ev.page}": "${ev.quote}"`);
      }
      if (!it.nextStep?.trim()) failures.push(`${where}: nextStep is required`);
      if (it.correctAction === "flag to clinician") {
        if (!/please review/i.test(it.nextStep ?? "")) failures.push(`${where}: a clinician flag must ask the clinician to review ("Please review …")`);
        const lead = (it.nextStep ?? "").match(V3_LEADING);
        if (lead) failures.push(`${where}: nextStep reads as leading ("${lead[0]}")`);
      }
    }
    return items;
  };
  checkItems(r.oasisReview, "oasisReview");
  checkItems(r.pocReview, "pocReview");
  const nO = r.oasisReview?.length ?? 0, nP = r.pocReview?.length ?? 0;
  if (nO < 6 || nO > 10) failures.push(`${label}: ${nO} OASIS items (needs 6-10)`);
  if (nP < 7 || nP > 10) failures.push(`${label}: ${nP} POC locators (needs 7-10)`);
  const findings = [...(r.oasisReview ?? []), ...(r.pocReview ?? [])].filter((i) => i.status === "inconsistent").length;
  if (findings < 2 || findings > 5) failures.push(`${label}: ${findings} seeded findings across OASIS and POC (needs 2-5)`);
  const item = (id) => (r.oasisReview ?? []).find((i) => i.itemId === id);
  const keyOf = (id) => item(id)?.keyResponses;
  v3Coverage[c.id] = {
    oasisFindings: (r.oasisReview ?? []).filter((i) => i.status === "inconsistent").length,
    pocFindings: (r.pocReview ?? []).filter((i) => i.status === "inconsistent").length,
  };

  // Printed codes on the drafts must agree with each item's status.
  const oasisLinesAll = oasisPages.flatMap((p) => p.lines);
  const rowCodes = (id) => oasisLinesAll.filter((l) => new RegExp(`^${id} [a-f] \\|`).test(l)).map((l) => l.split("|").map((x) => x.trim()));
  for (const id of ["M1021", "M1023"]) {
    for (const cols of rowCodes(id)) {
      const [, , code, rating] = cols;
      if (/^[V-Z]/.test(code ?? "") && rating !== "—") failures.push(`${label} ${id}: ${code} is a V-Z code — the manual says no symptom control rating (print "—")`);
      if (!/^[V-Z]/.test(code ?? "") && !/^[0-4]$/.test(rating ?? "")) failures.push(`${label} ${id}: ${code} needs a symptom control rating 0-4`);
    }
    const it = item(id);
    if (!it) continue;
    const printed = rowCodes(id).map((cols) => cols[2]);
    const same = JSON.stringify([...printed].sort()) === JSON.stringify([...(it.keyResponses ?? [])].sort());
    if (same !== (it.status === "consistent")) failures.push(`${label} ${id}: printed codes ${JSON.stringify(printed)} vs key ${JSON.stringify(it.keyResponses)} disagree with status "${it.status}"`);
  }
  if (c.answer.primary.code) {
    const pocLines = pocPages.flatMap((p) => p.lines);
    const codesOn = (prefix) => {
      const line = pocLines.find((l) => l.startsWith(prefix));
      return line ? [...line.matchAll(new RegExp(ICD_PATTERN.source, "g"))].map((m) => m[0]) : null;
    };
    const l11 = codesOn("11. "), l13 = codesOn("13. ");
    const it11 = (r.pocReview ?? []).find((i) => i.itemId === "11");
    const it13 = (r.pocReview ?? []).find((i) => i.itemId === "13");
    if (it11 && l11) {
      const ok = JSON.stringify(l11) === JSON.stringify([c.answer.primary.code]);
      if (ok !== (it11.status === "consistent")) failures.push(`${label} POC 11: shows ${JSON.stringify(l11)}, primary is ${c.answer.primary.code} — disagrees with status "${it11.status}"`);
    }
    if (it13 && l13) {
      const order = c.answer.secondary.map((x) => x.code);
      const required = c.answer.secondary.filter((x) => x.required).map((x) => x.code);
      const inOrder = l13.every((x, i) => order.includes(x) && (i === 0 || order.indexOf(l13[i - 1]) < order.indexOf(x)));
      const ok = inOrder && required.every((x) => l13.includes(x));
      if (ok !== (it13.status === "consistent")) failures.push(`${label} POC 13: shows ${JSON.stringify(l13)}, coding key secondaries ${JSON.stringify(order)} — disagrees with status "${it13.status}"`);
    }
  }
  for (const it of r.oasisReview ?? []) {
    if (it.correctAction === "fix code" && !["M1021", "M1023"].includes(it.itemId)) {
      failures.push(`${label} ${it.itemId}: the coder never changes an OASIS answer — only M1021/M1023 codes can be "fix code"`);
    }
  }


  const m1021 = keyOf("M1021");
  if (item("M1021")) {
    if (!m1021?.length) failures.push(`${label} M1021: keyResponses is required`);
    for (const code of m1021 ?? []) {
      if (/^[VWXY]/.test(code)) failures.push(`${label} M1021: ${code} — V, W, X and Y codes are not allowed in M1021`);
      if (!billableCodes.has(code)) failures.push(`${label} M1021: ${code} is not a billable FY2027 code`);
    }
    if (c.answer.primary.code && JSON.stringify(m1021) !== JSON.stringify([c.answer.primary.code])) failures.push(`${label} M1021: key ${JSON.stringify(m1021)} must equal the coding key's primary ${c.answer.primary.code}`);
  }
  if (item("M1023")) {
    const required = c.answer.secondary.filter((s) => s.required).map((s) => s.code).sort();
    const key = [...(keyOf("M1023") ?? [])].sort();
    for (const code of key) if (!billableCodes.has(code)) failures.push(`${label} M1023: ${code} is not a billable FY2027 code`);
    if (JSON.stringify(key) !== JSON.stringify(required)) failures.push(`${label} M1023: key ${JSON.stringify(key)} must equal the coding key's required secondaries ${JSON.stringify(required)}`);
  }
  if (item("M1028")) {
    // From the codes, or — when the key is a physician query and has no
    // codes — from the documented diagnoses (manual p. 179: code what the
    // physician documents as active).
    const pvd = answerCodes.some((x) => /^(E1[013]\.5[12]|I70\.2|I73\.9)/.test(x)) || /peripheral (vascular|arter)/.test(documentedLower);
    const dm = answerCodes.some((x) => /^E(0[89]|1[013])/.test(x)) || /diabetes mellitus/.test(documentedLower);
    const expected = [pvd ? "1" : null, dm ? "2" : null].filter(Boolean);
    if (expected.length === 0) expected.push("3");
    if (JSON.stringify([...(keyOf("M1028") ?? [])].sort()) !== JSON.stringify(expected)) failures.push(`${label} M1028: key ${JSON.stringify(keyOf("M1028"))} does not agree with the coded diagnoses (expected ${JSON.stringify(expected)})`);
  }
  if (item("M1033")) {
    // A flagged M1033 goes back to the clinician, who picks the responses
    // (like a GG code); a consistent one carries the key.
    const key = keyOf("M1033") ?? [];
    if (key.length === 0 && item("M1033").status === "consistent") failures.push(`${label} M1033: keyResponses is required`);
    if (key.some((k) => !/^([1-9]|10)$/.test(k))) failures.push(`${label} M1033: responses are 1-10`);
    if (key.includes("10") && key.length > 1) failures.push(`${label} M1033: response 10 (None) is exclusive`);
  }
  if (item("M1311")) {
    const key = keyOf("M1311");
    if (!Array.isArray(key)) failures.push(`${label} M1311: keyResponses is required (empty when no row has a count)`);
    for (const k of key ?? []) if (/stage 1\b/i.test(k)) failures.push(`${label} M1311: Stage 1 is never reported`);
  }
  if (item("O0110")) {
    const key = keyOf("O0110") ?? [];
    if (key.some((k) => !/^([A-JO]\d{1,2}|Z1)$/.test(k))) failures.push(`${label} O0110: key uses the instrument's row ids (C1 oxygen, J1 dialysis, Z1 none)`);
    if (answerCodes.includes("Z99.81") !== key.includes("C1")) failures.push(`${label} O0110: C1 oxygen in the key must go with Z99.81 in the coding key, and the other way round`);
    if (answerCodes.includes("Z99.2") !== key.includes("J1")) failures.push(`${label} O0110: J1 dialysis in the key must go with Z99.2 in the coding key, and the other way round`);
    if (key.includes("Z1") && key.length > 1) failures.push(`${label} O0110: Z1 (None of the above) is exclusive`);
  }
  if (item("K0520")) {
    const key = keyOf("K0520") ?? [];
    if (key.some((k) => !/^[ABCDZ]$/.test(k))) failures.push(`${label} K0520: responses are A, B, C, D or Z`);
    if (key.includes("Z") && key.length > 1) failures.push(`${label} K0520: Z (None of the above) is exclusive`);
  }

  // SDOH.
  if (SDOH_CATEGORY.test(c.answer.primary.code)) failures.push(`${label}: an SDOH code is never the primary diagnosis`);
  const oasisLines = oasisPages.flatMap((p) => p.lines);
  const lineFor = (fromItem) => oasisLines.find((l) => l.startsWith(fromItem + " "));
  // 0 = Yes in A1255 (change table p. 1; manual p. 51) — see sdohRules.screenPositive.
  const triggers = screenPositive;
  for (const [id, re] of Object.entries(V3_SDOH_RESPONSE)) {
    const line = lineFor(id);
    if (!line) continue;
    const resp = line.split("|").slice(1).join("|").replace(/^\s*Response:\s*/, "").replace(/;.*$/, "").trim();
    if (!re.test(resp)) failures.push(`${label} ${id}: printed answer "${resp}" is not an OASIS-E2 response`);
    const sm = resp.match(/^([0-4]) – (\w+)$/);
    if (sm && (id === "B1300" || id === "D0700") && SCALE[+sm[1]] !== sm[2]) failures.push(`${label} ${id}: ${sm[1]} is "${SCALE[+sm[1]]}", not "${sm[2]}"`);
  }
  const accounted = new Set();
  for (const a of r.sdohAnswer ?? []) {
    const where = `${label} SDOH ${a.code}`;
    accounted.add(a.fromItem);
    if (!billableCodes.has(a.code)) failures.push(`${where}: not a billable FY2027 code`);
    if (V3_SDOH_MAP[a.fromItem] !== a.code) failures.push(`${where}: ${a.fromItem} maps to ${V3_SDOH_MAP[a.fromItem] ?? "no SDOH code"} (the only code that item leads to)`);
    if (!triggers(a.fromItem, a.response)) failures.push(`${where}: response "${a.response}" does not trigger a code`);
    for (const e of checkSdohKey(a, pages)) failures.push(`${label} SDOH ${e}`);
    const line = lineFor(a.fromItem);
    if (!line || !line.includes(a.response)) failures.push(`${where}: the OASIS excerpt has no ${a.fromItem} line with "${a.response}"`);
    if (!a.why?.trim()) failures.push(`${where}: why is required`);
    if (!/I\.B\.14/.test(a.source ?? "")) failures.push(`${where}: source must cite guideline I.B.14`);
    if (!new RegExp(`OASIS-E2 Guidance Manual, ${a.fromItem}, pp?\\. ${V3_MANUAL_PAGES[a.fromItem]}\\b`).test(a.source ?? "")) failures.push(`${where}: source must cite "OASIS-E2 Guidance Manual, ${a.fromItem}, p. ${V3_MANUAL_PAGES[a.fromItem]}…"`);
  }
  for (const n of r.sdohNotCoded ?? []) {
    const where = `${label} SDOH not coded ${n.fromItem}`;
    accounted.add(n.fromItem);
    if (V3_SDOH_MAP[n.fromItem] !== n.wouldBeCode) failures.push(`${where}: wouldBeCode must be ${V3_SDOH_MAP[n.fromItem]}`);
    // A screen-positive answer may be "not coded" when the record documents no
    // problem; its reason must then give the documentation rule.
    for (const e of checkSdohNotCodedPositive(n)) failures.push(`${where}: ${e}`);
    const line = lineFor(n.fromItem);
    if (!line || !line.includes(n.response)) failures.push(`${where}: the OASIS excerpt has no ${n.fromItem} line with "${n.response}"`);
    if (!n.reason?.trim()) failures.push(`${where}: reason is required`);
    if (sdohKeyCodes.has(n.wouldBeCode)) failures.push(`${where}: ${n.wouldBeCode} is also in sdohAnswer`);
  }
  for (const id of Object.keys(V3_SDOH_MAP)) {
    if (lineFor(id) && !accounted.has(id)) failures.push(`${label}: the OASIS excerpt shows ${id} but neither sdohAnswer nor sdohNotCoded covers it`);
  }

  v3ReviewKeys[c.id] = {
    oasis: (r.oasisReview ?? []).map((i) => [i.itemId, i.status, i.correctAction, i.keyResponses ?? null]),
    poc: (r.pocReview ?? []).map((i) => [i.itemId, i.status, i.correctAction]),
    sdoh: [...sdohKeyCodes].sort(),
  };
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
  checkV3(c);
}

// Answer-key lock (check 6).
{
  const current = Object.fromEntries(emrCases.map((c) => [c.id, answerKeyOf(c)]));
  if (UPDATE_SNAPSHOT) {
    const prev = JSON.parse(readFileSync(SNAPSHOT_PATH, "utf8"));
    writeFileSync(SNAPSHOT_PATH, JSON.stringify({ ...prev, generatedFrom: "working tree, updated on purpose", cases: current, reviewCases: v3ReviewKeys }, null, 2) + "\n");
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
      // EMR v3: the review keys (OASIS/POC status + action + keyResponses,
      // SDOH codes) are locked the same way, in "reviewCases".
      const locked = snapshot.reviewCases ?? {};
      for (const id of new Set([...Object.keys(locked), ...Object.keys(v3ReviewKeys)])) {
        if (!locked[id]) failures.push(`${id}: review key is not in scripts/emr-answer-key-snapshot.json "reviewCases" — add it on purpose with --update-answer-key-snapshot`);
        else if (!v3ReviewKeys[id]) failures.push(`${id}: in the review-key snapshot but the case has no review`);
        else if (JSON.stringify(locked[id]) !== JSON.stringify(v3ReviewKeys[id])) failures.push(`${id}: review key differs from scripts/emr-answer-key-snapshot.json — review keys must not change`);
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

// EMR v3 coverage across the set (CC-TASK-EMR-v3-FIX Part B): once every
// case has a review, the set must still teach that "all consistent" is a
// valid answer, and must keep each SDOH pattern at least once.
if (v3Missing.length === 0) {
  const cov = Object.values(v3Coverage);
  if (!cov.some((x) => x.oasisFindings === 0)) failures.push("EMR v3 coverage: no case has zero OASIS findings");
  if (!cov.some((x) => x.pocFindings === 0)) failures.push("EMR v3 coverage: no case has zero Plan of Care findings");
  const answers = emrCases.flatMap((c) => c.review?.sdohAnswer ?? []);
  const notCoded = emrCases.flatMap((c) => c.review?.sdohNotCoded ?? []);
  const need = [
    ["Z60.2 from M1100 row A + a documented need for help", answers.some((a) => a.code === "Z60.2")],
    ["M1100 row A with no documented problem, not coded (I.C.21.c.17)", notCoded.some((n) => n.fromItem === "M1100" && n.response.startsWith("A "))],
    ["Z59.82 from A1255 = 0 (Yes)", answers.some((a) => a.code === "Z59.82" && a.response === "0 – Yes")],
    ["Z60.4 from D0700 = 3 + documented social isolation", answers.some((a) => a.code === "Z60.4" && a.response.startsWith("3 "))],
    ["D0700 positive for loneliness only, not coded (R45.89, flag)", notCoded.some((n) => n.fromItem === "D0700" && /^[234] /.test(n.response))],
    ["Z55.6 from B1300 = 4", answers.some((a) => a.code === "Z55.6" && a.response.startsWith("4 "))],
    ["A1255 = 7 (declined), not coded", notCoded.some((n) => n.fromItem === "A1255" && n.response.startsWith("7 "))],
  ];
  for (const [what, ok] of need) if (!ok) failures.push(`EMR v3 coverage: no case teaches ${what}`);
}

console.log(`validate:emr-cases — ${emrCases.length} case(s) checked.`);
console.log(`validate:emr-cases — EMR v3 review (OASIS/POC/SDOH): ${emrCases.length - v3Missing.length}/${emrCases.length} case(s) have it${v3Missing.length ? ` (not yet: ${v3Missing.join(", ")})` : ""}.`);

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
