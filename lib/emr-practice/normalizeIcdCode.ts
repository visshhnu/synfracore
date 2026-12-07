// fix/emr-code-input: makes ICD-10-CM code entry forgiving. Learners type
// codes in all kinds of near-miss shapes (lowercase, no dot, a leading "1"
// where a keyboard/autocorrect swapped the letter I for the digit 1, a
// comma instead of a decimal point) — every one of these should still
// look up the right description and score correctly, without silently
// "fixing" what's shown in the input box.

function preprocess(raw: string): string {
  // Order matters: strip spaces before swapping commas for dots, so a
  // code like " 150, 32 " (stray space after the comma) still becomes
  // "150.32" rather than "150. 32".
  return raw.trim().toUpperCase().replace(/\s+/g, "").replace(/,/g, ".");
}

// The description lookup (useCodeLookup's JSON) and the answer-key
// comparison (scoring.ts) both key on this normalized form. The raw value
// typed into the box is never touched — see EmrCaseClient.tsx's
// CodeRowEditor, which keeps `row.code` exactly as typed.
export function normalizeIcdCode(raw: string): string {
  let code = preprocess(raw);

  // ICD-10-CM codes always start with a letter. A leading "1"/"0" is
  // almost always a mistyped/misread "I"/"O" (same glyph shape on most
  // keyboards and fonts), never a real code.
  if (code.startsWith("1")) {
    code = "I" + code.slice(1);
  } else if (code.startsWith("0")) {
    code = "O" + code.slice(1);
  }

  // ICD-10-CM's category (first 3 characters) is always followed by a
  // dot before any further specificity digits — "I130" and "I13.0" are
  // the same code, just missing the dot.
  if (!code.includes(".") && code.length >= 4) {
    code = `${code.slice(0, 3)}.${code.slice(3)}`;
  }

  return code;
}

// Did normalization have to correct a leading digit to a letter? Returns
// the corrected letter ("I" or "O") so the UI can explain what happened,
// or null if the raw text didn't start with "1"/"0" (after the same
// trim/uppercase/space-removal normalizeIcdCode itself does).
export function leadingDigitCorrection(raw: string): "I" | "O" | null {
  const code = preprocess(raw);
  if (code.startsWith("1")) return "I";
  if (code.startsWith("0")) return "O";
  return null;
}

// A single code box should only ever hold one code. This flags raw text
// that looks like it has two (or more) codes typed into the same box —
// split on whitespace, comma, or semicolon — so the UI can point the
// learner at "+ Add other pertinent diagnosis" instead of silently
// mangling both codes into one normalized mess.
//
// A lone comma used as a decimal separator (e.g. "150,32", meaning
// I50.32) must NOT trigger this: after splitting, "32" is too short
// (2 characters) to look like a real code fragment on its own, so only
// one of the two split parts counts as "code-like" and the check passes.
const CODE_LIKE_PART = /^[A-Z0-9][A-Z0-9.]{2,}$/;

export function looksLikeMultipleCodes(raw: string): boolean {
  const parts = raw
    .trim()
    .toUpperCase()
    .split(/[\s,;]+/)
    .filter((p) => p.length > 0);
  const codeLikeParts = parts.filter((p) => CODE_LIKE_PART.test(p));
  return codeLikeParts.length >= 2;
}
