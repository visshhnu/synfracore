// PREP17 (2026-12-29): every ICD-10-CM → CMS-HCC (V28) claim the workbook
// makes, in one table. scripts/test-prep-hcc-em.mjs checks each row against
// the committed subset of the CMS 2027 ICD-10-to-HCC mapping file (V28
// column) on every build, and fails if any "HCC n" in the workbook text is
// not a row here. `v28: null` means "does not map to a payment HCC in V28".
//
// STATUS: the CMS 2027 mapping file could not be fetched (cms.gov blocks
// automated downloads); until the owner supplies it and the subset is
// committed (data/hcc/), every row is UNCHECKED and every item that states
// an HCC number is "needs-verification". The guard reports the count.

export type HccClaim = { code: string; v28: number | null };

export const HCC_CLAIMS: HccClaim[] = [
  { code: "E11.22", v28: 37 },
  { code: "E11.9", v28: 38 },
  { code: "E11.65", v28: 38 },
  { code: "E11.42", v28: 37 },
  { code: "E11.621", v28: 37 },
  { code: "N18.31", v28: 329 },
  { code: "N18.32", v28: 328 },
  { code: "N18.4", v28: 327 },
  { code: "I50.32", v28: 226 },
  { code: "I11.0", v28: 226 },
  { code: "I48.91", v28: 238 },
  { code: "F33.1", v28: 155 },
  { code: "F33.0", v28: null },
  { code: "F32.A", v28: null },
  { code: "J44.9", v28: 280 },
  { code: "E66.01", v28: 48 },
  { code: "Z68.41", v28: 48 },
  { code: "I20.9", v28: null },
  { code: "I25.10", v28: null },
  { code: "I25.2", v28: null },
  { code: "Z89.511", v28: 409 },
  { code: "F10.20", v28: 139 },
  { code: "M06.9", v28: 93 },
  { code: "F03.90", v28: 127 },
  { code: "C61", v28: 23 },
  { code: "Z85.46", v28: null },
  { code: "I69.351", v28: 253 },
  { code: "Z86.73", v28: null },
  { code: "L97.512", v28: 383 },
  { code: "J96.11", v28: 213 },
  { code: "I10", v28: null },
  { code: "E78.5", v28: null },
  { code: "Z79.4", v28: null },
  { code: "Z87.891", v28: null },
  { code: "Z79.84", v28: null },
  { code: "Z79.01", v28: null },
  { code: "Z79.631", v28: null },
  { code: "J44.1", v28: 280 },
  { code: "Z99.81", v28: null },
];

/** V28 payment HCC labels the workbook names (checked with the claims). */
export const V28_LABELS: Record<number, string> = {
  23: "Prostate, Breast, and Other Cancers and Tumors",
  36: "Diabetes with Severe Acute Complications",
  37: "Diabetes with Chronic Complications",
  38: "Diabetes with Glycemic, Unspecified, or No Complications",
  48: "Morbid Obesity",
  93: "Rheumatoid Arthritis and Other Specified Inflammatory Rheumatic Disorders",
  127: "Dementia, Mild or Unspecified",
  139: "Alcohol Use Disorder, Moderate/Severe, or Alcohol Use with Specified Nonpsychotic Complications",
  155: "Major Depression, Moderate or Severe, without Psychosis",
  213: "Cardio-Respiratory Failure and Shock",
  226: "Heart Failure, Except End-Stage and Acute",
  238: "Specified Heart Arrhythmias",
  253: "Hemiplegia/Hemiparesis",
  280: "Chronic Obstructive Pulmonary Disease, Interstitial Lung Disorders, and Other Chronic Lung Disorders",
  327: "Chronic Kidney Disease, Severe (Stage 4)",
  328: "Chronic Kidney Disease, Moderate (Stage 3B)",
  329: "Chronic Kidney Disease, Moderate (Stage 3, Except 3B)",
  383: "Chronic Ulcer of Skin, Except Pressure, Not Specified as Through to Bone or Muscle",
  409: "Amputation Status, Lower Limb/Amputation Complications",
};

export function hccFor(code: string): HccClaim | undefined {
  return HCC_CLAIMS.find((c) => c.code === code);
}

/** "HCC 37 (Diabetes with Chronic Complications)" or "no V28 payment HCC". */
export function hccText(code: string): string {
  const c = hccFor(code);
  if (!c) throw new Error(`hcc.ts: no claim row for ${code}`);
  return c.v28 === null ? "no V28 payment HCC" : `HCC ${c.v28} (${V28_LABELS[c.v28]})`;
}
