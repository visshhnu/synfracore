// Shared FY2027 ICD-10-CM billable-code/category/description check.
//
// Extracted out of scripts/validate-interview-bank.mjs (which still uses
// it, now via this import) so scripts/check-facts-unchanged.mjs can run
// the exact same check against codes inside a `:::simple` box, without
// a second copy of the code-validity logic or a second parse of
// data/icd10cm/'s FY2027 TSVs (CMS's FY 2027 order file — see
// data/icd10cm/README.md). Never hand-typed data; a fabricated or
// mistyped code fails loudly instead of silently shipping, in either
// caller.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export function loadIcd10Data(root) {
  const ICD10_DIR = join(root, "data/icd10cm");

  function loadTsvMap(filename) {
    const map = new Map();
    for (const line of readFileSync(join(ICD10_DIR, filename), "utf8").trim().split("\n")) {
      const tabIdx = line.indexOf("\t");
      if (tabIdx === -1) continue;
      map.set(line.slice(0, tabIdx), line.slice(tabIdx + 1));
    }
    return map;
  }

  const billableDescriptions = loadTsvMap("fy2027-billable-codes.tsv");
  const categoryDescriptions = loadTsvMap("fy2027-categories.tsv");
  const billableCodes = new Set(billableDescriptions.keys());
  const icd10Categories = new Set(categoryDescriptions.keys());

  let instructionalNotes = null;
  try {
    instructionalNotes = JSON.parse(readFileSync(join(ICD10_DIR, "fy2027-instructional-notes.json"), "utf8"));
  } catch {
    instructionalNotes = null;
  }

  return { billableDescriptions, categoryDescriptions, billableCodes, icd10Categories, instructionalNotes };
}

export const DOTTED_CODE_RE = /\b[A-Z]\d{2}\.\w{1,4}\b/g;
export const BARE_CATEGORY_RE = /\b[A-Z]\d{2}\b/g;
// A line like "M1021: Z47.1 Aftercare following joint replacement
// surgery" — captures the code and everything after it on the line as
// the claimed description.
export const CODE_DESCRIPTION_LINE_RE = /^.+?:\s*([A-Z]\d{2}(?:\.\w{1,4})?)\s+(.+)$/;

export function normalizeDesc(s) {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

export function checkIcd10Codes(text, label, { billableCodes, icd10Categories }) {
  const violations = [];
  if (!text) return violations;
  for (const m of text.matchAll(DOTTED_CODE_RE)) {
    if (!billableCodes.has(m[0])) violations.push(`${label} cites "${m[0]}" — not a valid FY2027 billable ICD-10-CM code`);
  }
  for (const m of text.matchAll(BARE_CATEGORY_RE)) {
    if (!icd10Categories.has(m[0])) violations.push(`${label} cites "${m[0]}" — not a valid FY2027 ICD-10-CM category`);
  }
  return violations;
}

export function checkIcd10Descriptions(codeField, label, { billableDescriptions }) {
  const violations = [];
  if (!codeField) return violations;
  for (const rawLine of codeField.split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;
    const m = line.match(CODE_DESCRIPTION_LINE_RE);
    if (!m) continue;
    const [, code, claimedDesc] = m;
    const canonical = billableDescriptions.get(code);
    if (canonical === undefined) continue; // not a billable code — checkIcd10Codes already flags this
    if (normalizeDesc(claimedDesc) !== normalizeDesc(canonical)) {
      violations.push(`${label} line "${line}" — description for ${code} doesn't match the official FY2027 description ("${canonical}")`);
    }
  }
  return violations;
}
