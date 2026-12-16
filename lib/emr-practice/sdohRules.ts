// SDOH key rules for EMR v3 Step 5 — shared by scripts/validate-emr-cases.mjs
// and scripts/test-emr-v3.mjs, so the tests exercise the same code that
// gates the case data.
//
// The rule (docs: FY 2027 ICD-10-CM, official CDC/NCHS files):
// - An OASIS answer is a SCREEN, not a code. B1300/D0700 screen positive at
//   2, 3 or 4; M1100 at row A; A1255 at 0 (Yes).
// - The CODE follows what the record documents (guideline I.C.21.c.17:
//   "SDOH codes … should be assigned when this information is documented").
//   So every key SDOH code needs a documented problem/risk line — a
//   clinician comment or a chart line, not the OASIS answer row itself.
// - Z60.4: the FY 2027 Index sends "Isolation, isolated — social" to Z60.4,
//   and the Tabular lists "Social isolation" as an inclusion term under
//   "Social exclusion and rejection".
// - Loneliness alone is not Z60.4: the Index sends "Loneliness" to R45.89, a
//   Chapter 18 symptom code. The I.B.14 exception (non-provider clinician
//   documentation, signed-off self-report) covers Chapter 21 SDOH codes only,
//   so R45.89 needs the patient's provider; the coder flags it to the
//   clinician and does not code it from the OASIS answer.
// - Z60.2: "merely living alone, without documentation of a risk or unmet
//   need for assistance at home, would not support assignment of code Z60.2"
//   (I.C.21.c.17).
import type { ReviewEvidence, SdohAnswer, SdohNotCoded } from "@/lib/data/emr/types";

/** The code each SDOH OASIS item can lead to. */
export const SDOH_ITEM_CODE: Record<string, string> = { B1300: "Z55.6", D0700: "Z60.4", M1100: "Z60.2", A1255: "Z59.82" };

/** FY 2027 ICD-10-CM Index entries that lead to each code (index-2027.xml). A key's
 * source must name one of them, as "FY 2027 ICD-10-CM Index: <entry>". */
export const SDOH_INDEX_ENTRIES: Record<string, string[]> = {
  "Z55.6": ["Problem, health literacy", "Illiteracy, health", "Difficulty, understanding, health related information", "Difficulty, understanding, medication instructions"],
  "Z60.4": ["Isolation, social"],
  "Z60.2": ["Living alone (problems with)", "Problem, living alone"],
  "Z59.82": ["Insecurity, transportation", "Unreliable transportation", "Lack of, transportation", "Inadequate, transportation", "Inaccessible, transportation"],
};

/** What a documented problem line must describe, per code. */
export const SDOH_PROBLEM_PATTERN: Record<string, RegExp> = {
  // Needs someone to read, explain or go over written health information.
  "Z55.6": /\b(explain|read|go over|understand)\w*\b/i,
  // Social isolation: cut off from people, lost contact, stopped going out.
  "Z60.4": /\b(cut off|isolat\w*|stopped (going|seeing|visiting)|no (one|contact|visitors)|lost touch|withdrawn)\b/i,
  // Living alone together with a documented need for hands-on help or a risk.
  "Z60.2": /\b(lives alone|alone|no one|nobody)\b[^.]*\b(assist\w*|help|unable|cannot|can't|transfers?|unsafe|risk)\b|\b(assist\w*|help|unable|cannot|can't|transfers?|unsafe|risk)\b[^.]*\b(lives alone|no one|nobody)\b/i,
  // A missed or unreachable trip because of transport.
  "Z59.82": /\b(ride|transport\w*|missed \w+ (\w+ )?(visits?|appointments?)|no way to get)\b/i,
};

/** An OASIS answer row ("D0700 Social isolation | Response: 3 – Often"). It
 * records the screen; it is not documentation of a problem. */
export const OASIS_ANSWER_ROW = /^([A-Z]\d{4}[A-Z]?\d?|M\d{4}) [^|]*\|/;

const LONELINESS = /\blonel(y|iness)\b/i;

/** True when the OASIS answer screens positive for the item's SDOH code. */
export function screenPositive(fromItem: string, response: string): boolean {
  if (fromItem === "B1300" || fromItem === "D0700") return /^[234] /.test(response);
  if (fromItem === "M1100") return /^A – Patient lives alone$/.test(response);
  if (fromItem === "A1255") return response === "0 – Yes"; // in A1255, 0 means Yes
  return false;
}

type Page = { pageTitle: string; lines: string[] };

/** Problems with one key SDOH code; [] when it is supported. */
export function checkSdohKey(a: Pick<SdohAnswer, "code" | "fromItem" | "response" | "source"> & { evidence?: ReviewEvidence }, pages: Page[]): string[] {
  const out: string[] = [];
  const ev = a.evidence;
  if (!ev || !ev.page || !ev.quote) return [`${a.code}: needs evidence — a documented problem/risk line (page + quote), not just the OASIS answer`];
  const page = pages.find((p) => p.pageTitle === ev.page);
  if (!page) return [`${a.code}: evidence page "${ev.page}" is not in the packet`];
  const line = page.lines.find((l) => l.includes(ev.quote));
  if (!line) return [`${a.code}: evidence quote is not on one line of "${ev.page}": "${ev.quote}"`];
  if (OASIS_ANSWER_ROW.test(line)) out.push(`${a.code}: evidence is the OASIS answer row itself — an answer is a screen; cite the documented problem/risk line`);
  const pattern = SDOH_PROBLEM_PATTERN[a.code];
  if (pattern && !pattern.test(line)) {
    if (a.code === "Z60.2") out.push(`Z60.2: the cited line shows living alone but no documented risk or unmet need for help (guideline I.C.21.c.17) — not coded`);
    else if (a.code === "Z60.4" && LONELINESS.test(line)) out.push(`Z60.4: the cited line documents loneliness, not social isolation — loneliness indexes to R45.89 (symptom; needs provider documentation), not Z60.4`);
    else out.push(`${a.code}: the cited line does not describe the problem this code needs`);
  }
  const src = a.source ?? "";
  if (!/I\.C\.21\.c\.17/.test(src)) out.push(`${a.code}: source must cite guideline I.C.21.c.17`);
  const entries = SDOH_INDEX_ENTRIES[a.code] ?? [];
  if (!entries.some((e) => src.includes(`FY 2027 ICD-10-CM Index: ${e}`))) out.push(`${a.code}: source must cite its FY 2027 Index entry ("FY 2027 ICD-10-CM Index: ${entries[0]}")`);
  return out;
}

/** Problems with one not-coded entry whose OASIS answer screened positive:
 * the reason must give the documentation rule that stops the code. */
export function checkSdohNotCodedPositive(n: Pick<SdohNotCoded, "fromItem" | "response" | "reason">): string[] {
  if (!screenPositive(n.fromItem, n.response)) return [];
  const r = n.reason ?? "";
  const out: string[] = [];
  if (n.fromItem === "D0700") {
    if (!/R45\.89/.test(r) || !/provider/i.test(r)) out.push(`D0700 ${n.response} not coded: reason must say loneliness indexes to R45.89 and needs the provider's documentation`);
    if (!/flag/i.test(r)) out.push(`D0700 ${n.response} not coded: reason must tell the coder to flag it to the clinician`);
  } else if (!/I\.C\.21\.c\.17/.test(r)) {
    out.push(`${n.fromItem} ${n.response} not coded: reason must cite guideline I.C.21.c.17 (a screen-positive answer is coded only when the record documents the problem)`);
  }
  return out;
}
