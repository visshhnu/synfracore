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

  // Every truncation of every billable code, from just after the dot up
  // to the full code, e.g. for "E11.22": "E11.2", "E11.22". Lets the
  // sitewide scan (scripts/check-icd10-codes-sitewide.mjs) accept prose
  // that cites a code family without full specificity (e.g. "E11.2" for
  // "a diabetes-with-kidney-complication code, exact subtype aside") —
  // deliberately more lenient than checkIcd10Codes below, which stays
  // strict (billable codes only) for the two callers that assert a
  // specific, complete code is correct.
  const billablePrefixes = new Set();
  for (const code of billableCodes) {
    const dotIdx = code.indexOf(".");
    if (dotIdx === -1) continue;
    for (let len = dotIdx + 2; len <= code.length; len++) {
      billablePrefixes.add(code.slice(0, len));
    }
  }

  let instructionalNotes = null;
  try {
    instructionalNotes = JSON.parse(readFileSync(join(ICD10_DIR, "fy2027-instructional-notes.json"), "utf8"));
  } catch {
    instructionalNotes = null;
  }

  return { billableDescriptions, categoryDescriptions, billableCodes, icd10Categories, billablePrefixes, instructionalNotes };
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

// Real ICD-10-CM codes are always uppercase. A lowercase "x"/"xx"/"xxx"
// after the dot (L89.x, T81.31xD, E11._) is this content's own widespread,
// pre-existing informal convention for "this category, exact sub-digit
// varies" — a deliberate placeholder, not a code, and not something this
// sitewide scan should flag. Restricting the sitewide match to
// all-uppercase-or-digit characters after the dot skips that convention
// automatically, while still catching a genuinely malformed uppercase
// code like "T45.X1XA" (not real) or "T33.01XS" (also not real).
export const STRICT_DOTTED_CODE_RE = /\b[A-Z]\d{2}\.[A-Z0-9]{1,4}\b/g;

// Lenient sitewide variant for scripts/check-icd10-codes-sitewide.mjs:
// a dotted-code-looking token is accepted if it's a real billable code,
// or a valid prefix of one (a code family cited without full
// specificity). Unlike checkIcd10Codes, this does NOT accept it just
// for matching the bare-category regex shape — a dotted token is wrong
// either way if it's not a real code or a real prefix.
export function checkIcd10CodesLenient(text, label, { billableCodes, billablePrefixes }) {
  const violations = [];
  if (!text) return violations;
  for (const m of text.matchAll(STRICT_DOTTED_CODE_RE)) {
    if (!billableCodes.has(m[0]) && !billablePrefixes.has(m[0])) {
      violations.push(`${label} cites "${m[0]}" — not a valid FY2027 billable ICD-10-CM code, nor a valid prefix of one`);
    }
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
