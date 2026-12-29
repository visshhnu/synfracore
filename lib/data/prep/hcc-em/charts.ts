// PREP17 — "Chart scenarios" (15 synthetic office visits). Every patient is
// invented: no names, dates of birth, record numbers or addresses. Each
// chart's answer key is built from the structured data below:
// - ICD-10-CM codes: checked against the FY 2027 code list by check:prep
//   (billable, and the description comes from codeDescriptions.ts);
// - V28 HCCs: from hcc.ts (checked against the CMS 2027 Midyear/Final mapping
//   subset and the 2024 model hierarchies by test:prep-hcc-em);
// - E/M level: recomputed from `mdm` and `minutes` with em.ts on every build
//   (test:prep-hcc-em fails if the stored `em` differs).
import type { ChartItem, PrepSection } from "../types";
import { dataLevel, mdmLevel, officeCode, type DataFacts, type MdmLevel, type Patient } from "./em";
import { hccFor, hccText, V28_DROPS } from "./hcc";
import { AMA_EM_2023, CMS_MAPPING_2027, GUIDELINES, PFS_2027, RA_2024 } from "./sources";

export type ChartCase = {
  id: string;
  title: string;
  patient: Patient;
  chart: string[];
  codes: { code: string; why: string }[];
  mdm: { problems: MdmLevel; data: DataFacts; risk: MdmLevel; note: string };
  /** Total practitioner time on the date, when the note documents it. */
  minutes: number | null;
  /** The expected office code (the guard recomputes it). */
  em: string;
  trap: string;
  /** Extra answer-key line: a query or counting condition. */
  note?: string;
};

const none: DataFacts = { tests: 0, historian: false, interpretation: false, discussion: false };

export const CHART_CASES: ChartCase[] = [
  {
    id: "c01", title: "Diabetes with kidney disease, stage 3a", patient: "established",
    chart: [
      "**Office visit, established patient (74, male, Medicare Advantage).** Follow-up of diabetes and kidney function.",
      "**Results reviewed today:** HbA1c 7.4%; basic metabolic panel, eGFR 52. **Ordered:** urine albumin-to-creatinine ratio.",
      "**Assessment/plan:** 1) Type 2 diabetes with diabetic chronic kidney disease, CKD stage 3a, stable — reduce metformin dose because of eGFR, continue insulin glargine nightly. 2) Recheck kidney panel in 3 months.",
      "**Time:** 25 minutes total on the date.",
    ],
    codes: [
      { code: "E11.22", why: "Diabetes WITH CKD: the provider links them, and the classification presumes the link for \"with\" terms anyway (Guideline I.A.15)." },
      { code: "N18.31", why: "E11.22 says to use an additional code for the CKD stage; the note says stage 3a." },
      { code: "Z79.4", why: "Long-term insulin use is documented (glargine nightly)." },
      { code: "Z79.84", why: "Oral hypoglycaemic (metformin) is also current; FY 2027 guidance lets you add both when both are used." },
    ],
    mdm: { problems: "moderate", data: { tests: 3, historian: false, interpretation: false, discussion: false }, risk: "moderate", note: "two stable chronic illnesses (diabetes, CKD); three unique tests (two reviewed, one ordered); prescription drug management" },
    minutes: 25, em: "99214",
    trap: "Coding E11.9 plus N18.31 separately. The \"with\" convention links diabetes and CKD, so E11.22 is correct unless the provider says the CKD is NOT due to diabetes.",
    note: "**Z79.4 and the score:** in the CMS 2027 mapping Z79.4 (long-term insulin use) maps to HCC 38, but HCC 37 (from E11.22) drops HCC 38, so it adds nothing here. Code it because it is documented, not for the score.",
  },
  {
    id: "c02", title: "Heart failure with hypertension", patient: "established",
    chart: [
      "**Office visit, established patient (81, female, MA).** Weight up 2 kg in a week, ankles more swollen.",
      "**Results reviewed:** BNP and basic metabolic panel from last week. **Ordered:** echocardiogram.",
      "**Assessment/plan:** Chronic diastolic heart failure, worse; hypertension. Increase furosemide; daily weights; return in 1 week.",
    ],
    codes: [
      { code: "I11.0", why: "Hypertension with heart failure: the classification presumes the link (Guideline I.C.9.a.1), so the combination code goes first." },
      { code: "I50.32", why: "I11.0 says to use an additional code for the type of heart failure: chronic diastolic." },
    ],
    mdm: { problems: "moderate", data: { tests: 3, historian: false, interpretation: false, discussion: false }, risk: "moderate", note: "one chronic illness with progression; three unique tests; prescription drug management" },
    minutes: null, em: "99214",
    trap: "Coding I10 with I50.32. Hypertension plus heart failure is I11.0 unless the provider documents another cause of the heart failure.",
    note: "**Query:** \"worse\" is not a stated acuity. Code I50.33 (acute on chronic diastolic heart failure) only if the provider documents \"acute on chronic\"; never infer it from the weight gain or the furosemide change. It matters for the score: I50.33 maps to HCC 224 (Acute on Chronic Heart Failure), which drops HCC 226. If the record supports it but does not say it, send a non-leading query that offers the clinically supported options (acute on chronic, chronic only, other, unable to determine).",
  },
  {
    id: "c03", title: "Depression: the specificity is the code", patient: "established",
    chart: [
      "**Office visit, established patient (68, female, MA).** Mood follow-up; PHQ-9 today 14 (was 9).",
      "**Assessment/plan:** Major depressive disorder, recurrent episode, moderate severity. Not at goal: increase sertraline; therapy referral; follow up in 4 weeks.",
    ],
    codes: [
      { code: "F33.1", why: "The provider states recurrent and moderate; the code follows the words." },
    ],
    mdm: { problems: "moderate", data: none, risk: "moderate", note: "one chronic illness not at treatment goal (progression); no tests or outside notes; prescription drug management" },
    minutes: null, em: "99214",
    trap: "Coding from the PHQ-9 score. A score is a screen: the episode and severity must come from the provider's diagnostic statement. \"Depression\" alone is F32.A.",
  },
  {
    id: "c04", title: "Stable COPD and a refill", patient: "established",
    chart: [
      "**Office visit, established patient (77, male, MA).** COPD check. Breathing at baseline, no flare this year. Quit smoking 10 years ago.",
      "**Assessment/plan:** COPD, stable. Refill tiotropium. Former smoker.",
      "**Time:** 15 minutes total on the date.",
    ],
    codes: [
      { code: "J44.9", why: "COPD without a documented exacerbation or infection." },
      { code: "Z87.891", why: "Personal history of nicotine dependence: the provider documents a former smoker." },
    ],
    mdm: { problems: "low", data: none, risk: "moderate", note: "one stable chronic illness; no data; prescription drug management" },
    minutes: 15, em: "99213",
    trap: "Calling it 99214 because a prescription was managed. MDM needs 2 of 3 elements: moderate risk alone does not lift a low-problem, no-data visit.",
  },
  {
    id: "c05", title: "New patient: obesity, BMI and the provider's words", patient: "new",
    chart: [
      "**Office visit, new patient (70, female, MA).** Establishing care.",
      "**Vitals (medical assistant):** BMI 42.3.",
      "**Assessment/plan (physician):** 1) Morbid obesity due to excess calories, BMI 42.3 — diet referral. 2) Hypertension, controlled. 3) Hyperlipidaemia — start atorvastatin. **Ordered:** lipid panel, comprehensive metabolic panel, HbA1c.",
    ],
    codes: [
      { code: "E66.01", why: "The physician documents morbid obesity due to excess calories." },
      { code: "Z68.41", why: "BMI 40.0–44.9: the BMI may come from the MA's vitals, because the provider documented the related diagnosis (Guideline I.B.14)." },
      { code: "I10", why: "Hypertension with no documented heart or kidney involvement." },
      { code: "E78.5", why: "Hyperlipidaemia, not further specified." },
    ],
    mdm: { problems: "moderate", data: { tests: 3, historian: false, interpretation: false, discussion: false }, risk: "moderate", note: "three chronic illnesses; three unique tests ordered; prescription drug management (starts a statin)" },
    minutes: null, em: "99204",
    trap: "Coding the BMI without the provider's obesity diagnosis. A BMI code needs an associated, provider-documented weight diagnosis (Guideline I.B.14).",
  },
  {
    id: "c06", title: "Coronary disease and an old heart attack", patient: "established",
    chart: [
      "**Office visit, established patient (72, male, MA).** Six-month cardiac follow-up. No chest pain. Medication list includes nitroglycerin as needed (not used this year).",
      "**Result reviewed:** lipid panel.",
      "**Assessment/plan:** Coronary artery disease, stable, no angina. History of myocardial infarction 2019. Hyperlipidaemia: continue atorvastatin.",
    ],
    codes: [
      { code: "I25.10", why: "Atherosclerotic heart disease of native coronary artery, documented WITHOUT angina." },
      { code: "I25.2", why: "Old MI: a healed infarction with no current symptoms." },
      { code: "E78.5", why: "Hyperlipidaemia under treatment." },
    ],
    mdm: { problems: "moderate", data: { tests: 1, historian: false, interpretation: false, discussion: false }, risk: "moderate", note: "two stable chronic illnesses; one test reviewed; prescription drug management" },
    minutes: null, em: "99214",
    trap: "Coding angina (I20.9 or I25.119) from the as-needed nitroglycerin on the medication list. The provider says no angina; a medication list is not a diagnosis.",
  },
  {
    id: "c07", title: "Atrial fibrillation on a blood thinner", patient: "established",
    chart: [
      "**Office visit, established patient (79, female, MA).** Atrial fibrillation follow-up; rate controlled, no bleeding.",
      "**Results reviewed:** CBC and basic metabolic panel.",
      "**Assessment/plan:** Atrial fibrillation, type not specified, rate controlled. Continue apixaban and metoprolol.",
    ],
    codes: [
      { code: "I48.91", why: "Atrial fibrillation with no type (paroxysmal, persistent, permanent) documented." },
      { code: "Z79.01", why: "Long-term use of an anticoagulant." },
    ],
    mdm: { problems: "low", data: { tests: 2, historian: false, interpretation: false, discussion: false }, risk: "moderate", note: "one stable chronic illness; two unique tests reviewed; prescription drug management (not drug therapy needing intensive toxicity monitoring)" },
    minutes: null, em: "99213",
    trap: "Treating a direct oral anticoagulant as \"drug therapy requiring intensive monitoring for toxicity\" (high risk). Routine safety labs are not that.",
  },
  {
    id: "c08", title: "Alcohol use disorder: a time-based visit", patient: "established",
    chart: [
      "**Office visit, established patient (66, male, MA).** Follow-up of alcohol use disorder; still drinking most days, attending counselling.",
      "**Reviewed:** liver function tests; counselling service's progress note. **Ordered:** GGT.",
      "**Assessment/plan:** Alcohol use disorder, moderate. Start naltrexone; discussed risks and goals.",
      "**Time:** 45 minutes total on the date (counselling, review of outside note, documentation).",
    ],
    codes: [
      { code: "F10.20", why: "The Index sends alcohol use disorder, moderate, to alcohol dependence (F10.2-); uncomplicated because no complication is documented." },
    ],
    mdm: { problems: "moderate", data: { tests: 3, historian: false, interpretation: false, discussion: false }, risk: "moderate", note: "one chronic illness not at goal; two tests and one outside note; prescription drug management" },
    minutes: 45, em: "99215",
    trap: "Levelling by MDM only (moderate, 99214). Total time on the date is 45 minutes, which meets the 99215 minimum (40): the code may be chosen by time.",
  },
  {
    id: "c09", title: "New patient: prostate cancer on active surveillance", patient: "new",
    chart: [
      "**Office visit, new patient (75, male, MA).** Moved to the area. Prostate cancer diagnosed 2024, on active surveillance (no surgery or radiation).",
      "**Reviewed:** latest PSA; the previous urologist's note. **Ordered:** repeat PSA in 6 months.",
      "**Assessment/plan:** Prostate cancer, on active surveillance, stable. Continue surveillance with urology.",
    ],
    codes: [
      { code: "C61", why: "The cancer is still present and being monitored, so it is a current malignancy, not history (Guideline I.C.2.d and I.C.2.m)." },
    ],
    mdm: { problems: "low", data: { tests: 2, historian: false, interpretation: false, discussion: false }, risk: "low", note: "one stable chronic illness; the PSA reviewed and the repeat PSA ordered are one unique test, plus one outside note (two items: limited data); no prescription management" },
    minutes: null, em: "99203",
    trap: "Coding Z85.46 (history of prostate cancer). History codes are for a cancer that was removed or eradicated with no further treatment and no evidence of disease; surveillance of a present cancer is still C61.",
    note: "**Counting data:** each unique test counts once — reviewing last PSA and ordering the next PSA is one test, not two (the AMA guideline counts each unique test and treats ordering as including the review of its result).",
  },
  {
    id: "c10", title: "Dementia with a family historian", patient: "established",
    chart: [
      "**Office visit, established patient (80, female, MA).** Memory follow-up. History mainly from her daughter, who reports more confusion at night.",
      "**Reviewed:** neurology consultation note. **Ordered:** vitamin B-12 level.",
      "**Assessment/plan:** Dementia, progressing; severity not stated. Safety plan discussed with daughter.",
    ],
    codes: [
      { code: "F03.90", why: "Unspecified dementia; the provider gives no severity and no behavioural disturbance, so the \"unspecified severity\" code." },
    ],
    mdm: { problems: "moderate", data: { tests: 2, historian: true, interpretation: false, discussion: false }, risk: "low", note: "one chronic illness with progression; outside note + one test + independent historian (three in Category 1); low risk" },
    minutes: null, em: "99214",
    trap: "Picking a severity (mild F03.A0) from the story. Severity must be documented by the provider; if it matters, query.",
  },
  {
    id: "c11", title: "After a stroke: residual or history?", patient: "established",
    chart: [
      "**Office visit, established patient (70, male, MA, right-handed).** Stroke 2025. Ongoing right-sided weakness, walks with a cane.",
      "**Assessment/plan:** Right hemiparesis as a late effect of the cerebral infarction. Hypertension: continue lisinopril.",
    ],
    codes: [
      { code: "I69.351", why: "Hemiparesis after cerebral infarction, right side, and the patient is right-handed (right dominant)." },
      { code: "I10", why: "Hypertension, no heart or kidney involvement documented." },
    ],
    mdm: { problems: "moderate", data: none, risk: "moderate", note: "two stable chronic conditions; no data; prescription drug management" },
    minutes: null, em: "99214",
    trap: "Coding the acute stroke (I63.-) in the office months later. A residual deficit is I69.-; a past stroke with no deficit is Z86.73.",
  },
  {
    id: "c12", title: "Diabetic foot ulcer", patient: "established",
    chart: [
      "**Office visit, established patient (73, female, MA).** Ulcer on the right forefoot (other part of foot), fat layer exposed, mild redness.",
      "**Reviewed:** podiatry note. **Ordered:** foot X-ray, CBC.",
      "**Assessment/plan:** Diabetic foot ulcer, right foot, fat layer exposed, in type 2 diabetes. Start cephalexin; offloading; podiatry in 1 week. On metformin.",
    ],
    codes: [
      { code: "E11.621", why: "Type 2 diabetes with foot ulcer, linked by the provider." },
      { code: "L97.512", why: "E11.621 says to use an additional code for the ulcer site and depth: right foot, other part, fat layer exposed." },
      { code: "Z79.84", why: "Long-term oral hypoglycaemic (metformin)." },
    ],
    mdm: { problems: "moderate", data: { tests: 3, historian: false, interpretation: false, discussion: false }, risk: "moderate", note: "chronic illness with progression; two tests ordered + one outside note; prescription drug management" },
    minutes: null, em: "99214",
    trap: "Stopping at E11.621. The ulcer code carries the site and depth; both codes are needed.",
  },
  {
    id: "c13", title: "Amputation status and neuropathy, by time", patient: "established",
    chart: [
      "**Office visit, established patient (76, male, MA).** Prosthesis fit check; stump skin intact.",
      "**Reviewed:** HbA1c.",
      "**Assessment/plan:** Status post right below-knee amputation. Type 2 diabetes with diabetic polyneuropathy — foot care advice for the left foot.",
      "**Time:** 32 minutes total on the date.",
    ],
    codes: [
      { code: "E11.42", why: "Diabetes with polyneuropathy, linked by the provider." },
      { code: "Z89.511", why: "Acquired absence of right leg below knee: a status the provider documents and that affects care." },
    ],
    mdm: { problems: "moderate", data: { tests: 1, historian: false, interpretation: false, discussion: false }, risk: "low", note: "two stable chronic conditions; one test reviewed; low risk (advice only)" },
    minutes: 32, em: "99214",
    trap: "Leaving out the amputation status. Status codes are easy to miss and must be documented each year to count; also check laterality (right vs left).",
  },
  {
    id: "c14", title: "Methotrexate: high risk alone is not enough", patient: "established",
    chart: [
      "**Office visit, established patient (69, female, MA).** Rheumatoid arthritis, joints quiet.",
      "**Results reviewed:** CBC and liver panel for methotrexate monitoring (same tests ordered for next month).",
      "**Assessment/plan:** Rheumatoid arthritis, stable. Continue methotrexate with monthly toxicity labs.",
    ],
    codes: [
      { code: "M06.9", why: "Rheumatoid arthritis with no further detail documented." },
      { code: "Z79.631", why: "Long-term use of an antimetabolite (methotrexate)." },
    ],
    mdm: { problems: "low", data: { tests: 2, historian: false, interpretation: false, discussion: false }, risk: "high", note: "one stable chronic illness; two unique tests (a test ordered and later reviewed counts once); drug therapy requiring intensive monitoring for toxicity" },
    minutes: null, em: "99213",
    trap: "Calling it 99215 because the risk is high. With low problems and limited data, 2 of 3 gives low MDM.",
  },
  {
    id: "c15", title: "COPD flare with chronic respiratory failure", patient: "established",
    chart: [
      "**Office visit, established patient (78, male, MA).** On home oxygen 2 L for chronic respiratory failure. Three days of worse breathlessness; oxygen saturation 86% on his usual oxygen.",
      "**Data:** provider's own reading of today's chest X-ray (no infiltrate); CBC, basic metabolic panel and sputum culture ordered.",
      "**Assessment/plan:** COPD with acute exacerbation; chronic hypoxic respiratory failure. Sent to the emergency department for admission.",
    ],
    codes: [
      { code: "J44.1", why: "COPD with acute exacerbation, as documented." },
      { code: "J96.11", why: "Chronic respiratory failure with hypoxia, stated by the provider." },
      { code: "Z99.81", why: "Dependence on supplemental oxygen." },
    ],
    mdm: { problems: "high", data: { tests: 3, historian: false, interpretation: true, discussion: false }, risk: "high", note: "chronic illness with severe exacerbation; three tests + independent interpretation (two categories); decision regarding hospitalisation" },
    minutes: null, em: "99215",
    trap: "Coding respiratory failure from the home oxygen alone. J96.11 needs the provider's diagnosis; oxygen use by itself is Z99.81.",
    note: "**Counting data:** the provider's own X-ray reading counts as independent interpretation only if that interpretation is **not separately reported** (the same practitioner does not bill the X-ray reading as its own service). If it is billed, drop that category: data becomes moderate, and MDM is still high (problems and risk are high).",
  },
];

/** The code the teaching aid computes for a chart (the guard compares it with `em`). */
export function computedEm(c: ChartCase): string | undefined {
  const mdm = mdmLevel({ problems: c.mdm.problems, data: dataLevel(c.mdm.data), risk: c.mdm.risk });
  return officeCode(c.patient, mdm, c.minutes)?.code;
}

/** " HCC 38 is dropped: HCC 37 is present (hierarchy)." when the chart's own HCCs trigger a hierarchy. */
export function droppedText(c: ChartCase): string {
  const hccs = new Set(c.codes.flatMap((x) => hccFor(x.code)?.v28 ?? []));
  const out: string[] = [];
  for (const h of hccs) for (const low of V28_DROPS[h] ?? []) if (hccs.has(low)) out.push(`HCC ${low} is dropped because HCC ${h} is present (V28 hierarchy)`);
  return out.length ? ` ${out.join("; ")}.` : "";
}

export function toItem(c: ChartCase): ChartItem {
  const dl = dataLevel(c.mdm.data);
  const mdm = mdmLevel({ problems: c.mdm.problems, data: dl, risk: c.mdm.risk });
  const byMdm = officeCode(c.patient, mdm, null)!.code;
  const pick = officeCode(c.patient, mdm, c.minutes)!;
  return {
    id: c.id, type: "chart", level: "Scenario", tags: ["chart", "hcc", "e/m"],
    title: c.title,
    chart: c.chart,
    task: "Code the visit: the ICD-10-CM codes in order, the V28 payment HCCs they map to, the office E/M level, and the trap.",
    codes: c.codes.map((x, i) => ({ position: String(i + 1), code: x.code, why: x.why })),
    findingsLabel: "HCCs, MDM and E/M level",
    findings: [
      `**V28 HCCs** (CMS 2027 midyear/final mapping): ${c.codes.map((x) => `${x.code} → ${hccText(x.code)}`).join("; ")}.${droppedText(c)}`,
      `**MDM:** problems ${c.mdm.problems}, data ${dl}, risk ${c.mdm.risk} → **${mdm}** (2 of 3). ${c.mdm.note[0].toUpperCase()}${c.mdm.note.slice(1)}.`,
      pick.basis === "time"
        ? `**E/M:** MDM gives ${byMdm}; total time ${c.minutes} minutes supports **${pick.code}**, so code by time.`
        : `**E/M:** **${pick.code}** by MDM${c.minutes !== null ? ` (time, ${c.minutes} minutes, supports no higher level)` : ""}.`,
      `**Trap:** ${c.trap}`,
      ...(c.note ? [c.note] : []),
    ],
    scoring: "Codes in the right order and the right E/M level: full marks. A correct code without the reason: half. Any code from a problem list, a medication list or a screening score alone: zero for that code.",
    sources: [GUIDELINES, AMA_EM_2023, PFS_2027, CMS_MAPPING_2027, RA_2024],
    volatile: { lastChecked: "2026-12-29" },
    verification: {
      status: "source-checked",
      method: "ICD-10-CM codes checked against the FY 2027 code list (check:prep); V28 HCCs against the CMS 2027 Midyear/Final ICD-10-CM Mappings and labels and hierarchies against the 2024 CMS-HCC model tables (test:prep-hcc-em); E/M level recomputed from the MDM inputs on every build (test:prep-hcc-em, teaching aid).",
      checkedOn: "2026-12-29",
    },
  };
}

// Two pages (c01–c08 here, c09–c15 in charts-2.ts): one page of all 15
// was heavier than the homepage (check:page-weight).
export const CHARTS_INTRO_KEY = "For each: the ICD-10-CM codes in order, the V28 HCCs, the E/M level and one trap. The E/M logic is a **teaching aid** (2-of-3 MDM, or total time) — real levelling follows the CPT code book and your payer's rules.";
export const charts: PrepSection = {
  slug: "charts",
  title: "Chart scenarios 1–8",
  intro: `Invented office visits 1–8 of 15 (9–15 are on the next page). ${CHARTS_INTRO_KEY}`,
  items: CHART_CASES.slice(0, 8).map(toItem),
};
