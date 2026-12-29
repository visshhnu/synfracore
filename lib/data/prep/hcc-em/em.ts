// PREP17 (2026-12-29): office/outpatient E/M levelling — a TEACHING AID,
// not a coding tool. Pure functions, no DOM or network. The workbook's 15
// practice charts and scripts/test-prep-hcc-em.mjs both use them, so every
// chart's E/M answer is recomputed on every build.
//
// Sources (numbers and rules only; no AMA descriptor text is copied):
// - MDM "2 of 3": AMA, CPT E/M code and guideline changes effective
//   2023-01-01 (public PDF, read 2026-12-29): to qualify for a level of MDM,
//   two of the three elements for that level must be met or exceeded; the
//   data element's category counts per level are from its Table 1.
// - Office time minimums: CY 2027 PFS final rule (91 FR 70992, 2026-11-09)
//   quotes the current descriptors of 99203 (30), 99212 (10), 99213 (20)
//   and 99215 (40) "must be met or exceeded"; the minimums of 99202 (15),
//   99204 (45) (CY 2020 PFS proposed rule, FR doc 2019-16041, 2019-08-14),
//   99205 (60) and 99214 (30) (CY 2023 PFS final rule, FR doc 2022-23873) are the start of the
//   ranges those rules quote. Check the current CPT code book.
// - 99417 start points (75 / 55 minutes): AMA 2023 guideline PDF.
// - Medicare's G2212 counts from a different point (the descriptor quoted in
//   the CY 2027 PFS rule: "beyond the maximum required time"); its minute
//   thresholds were not found in a primary source here, so this module does
//   not compute G2212 (needs verification).

export const MDM_LEVELS = ["straightforward", "low", "moderate", "high"] as const;
export type MdmLevel = (typeof MDM_LEVELS)[number];
const rank = (l: MdmLevel) => MDM_LEVELS.indexOf(l);

/** The three MDM elements, each already judged at a level. */
export type MdmElements = { problems: MdmLevel; data: MdmLevel; risk: MdmLevel };

/** "2 of 3": the highest level that at least two elements meet or exceed —
 * the middle value when the three are put in order. */
export function mdmLevel(e: MdmElements): MdmLevel {
  const sorted = [e.problems, e.data, e.risk].map(rank).sort((a, b) => a - b);
  return MDM_LEVELS[sorted[1]];
}

/** The data element, from what the note documents. Category 1 counts each
 * unique test ordered, unique test result reviewed and unique external
 * source's notes reviewed; an independent historian also counts in
 * Category 1 at moderate and high, or is its own category at low.
 * Category 2: independent interpretation of a test (not separately
 * reported). Category 3: discussion of management with an external
 * physician/QHP/appropriate source (not separately reported). */
export type DataFacts = { tests: number; historian: boolean; interpretation: boolean; discussion: boolean };

export function dataLevel(d: DataFacts): MdmLevel {
  const cat1Strong = d.tests + (d.historian ? 1 : 0) >= 3; // moderate/high Category 1
  const strongCats = [cat1Strong, d.interpretation, d.discussion].filter(Boolean).length;
  if (strongCats >= 2) return "high"; // extensive: 2 of 3 categories
  if (strongCats >= 1) return "moderate"; // moderate: 1 of 3 categories
  if (d.tests >= 2 || d.historian) return "low"; // limited: 1 of 2 categories
  return "straightforward"; // minimal or none
}

export type Patient = "new" | "established";

export const OFFICE_CODE_BY_MDM: Record<Patient, Record<MdmLevel, string>> = {
  new: { straightforward: "99202", low: "99203", moderate: "99204", high: "99205" },
  established: { straightforward: "99212", low: "99213", moderate: "99214", high: "99215" },
};

/** Total time on the date of the encounter that must be met or exceeded. */
export const OFFICE_TIME_MIN: Record<string, number> = {
  "99202": 15, "99203": 30, "99204": 45, "99205": 60,
  "99212": 10, "99213": 20, "99214": 30, "99215": 40,
};

/** The office code supported by total time alone (null if under the lowest). */
export function codeByTime(patient: Patient, minutes: number): string | null {
  const codes = Object.values(OFFICE_CODE_BY_MDM[patient]);
  let best: string | null = null;
  for (const c of codes) if (minutes >= OFFICE_TIME_MIN[c]) best = c;
  return best;
}

/** The level is chosen by MDM OR by total time (whichever the note
 * supports better — the code book lets the practitioner use either). */
export function officeCode(patient: Patient, mdm: MdmLevel | null, minutes: number | null): { code: string; basis: "mdm" | "time" } | null {
  const byMdm = mdm ? OFFICE_CODE_BY_MDM[patient][mdm] : null;
  const byTime = minutes !== null ? codeByTime(patient, minutes) : null;
  if (!byMdm && !byTime) return null;
  if (!byTime) return { code: byMdm!, basis: "mdm" };
  if (!byMdm) return { code: byTime, basis: "time" };
  return Number(byTime) > Number(byMdm) ? { code: byTime, basis: "time" } : { code: byMdm, basis: "mdm" };
}

/** CPT 99417 units: only when the level was chosen by time and is the top
 * code (99205/99215); the first unit needs 15 full minutes past its
 * minimum (75 / 55 minutes), then one unit per further full 15 minutes. */
export function units99417(patient: Patient, minutes: number): number {
  const top = patient === "new" ? 60 : 40;
  return minutes >= top + 15 ? Math.floor((minutes - top) / 15) : 0;
}
