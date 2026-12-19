// Home Health — "10 practice charts" (C01–C10). Converted from
// docs/source-material/prep-workbooks/home-health/build/content_hh.py
// (CASES), 2026-12-19; this file is now the source. All patients are
// fictional. Code descriptions are NOT typed here: they come from
// lib/data/prep/codeDescriptions.ts, which check:prep keeps equal to the
// FY 2027 code list. Each chart links to the Practice EMR case for the same
// skill (linked, never copied). Changes from the source:
// - c02: "glargine 12 units HS" → "at bedtime" (HS is on the glossary's
//   error-prone list; the workbook doesn't write it).
// - c08: Z79.01 now cites guideline I.C.21.c.3 (Z79 includes a drug taken
//   for an extended period as prevention, e.g. DVT prevention) instead of
//   "some agencies omit it".
// - c10: title said "find 8 errors" but the key lists 10 → "find the 10
//   errors" (pass mark 8 kept).
// - c07: notes that the stage may come from the nurse's wound note (I.B.14).
// Phase 2 owner review, 2026-12-19: J1800 is a transfer/discharge item, not SOC:
// C03 drops "J1800: yes" (Z91.81 rests on the referral's two documented falls);
// C08 drops "J1800 falls: yes" and Z91.81 (never code from OASIS alone, r15);
// C04 reads "M1330 stasis ulcer: yes; M1332: 1 observable".
import type { ChartItem, PrepSection } from "../types";
import { CFR_424_22, CFR_484_55, codeListChecked, GUIDELINES_FY27, ICD_FILES_FY27, sourceChecked } from "./sources";

const CODES = codeListChecked("Every code and its description checked against the FY 2027 code files, and guideline references read in the FY 2027 Official Guidelines, by check:prep and on 2026-12-19. Not yet reviewed by a certified coder.");
const SRC = [GUIDELINES_FY27, ICD_FILES_FY27];

const charts: ChartItem[] = [
  {
    id: "c01", type: "chart", level: "Basic", tags: ["chart", "hypertension", "heart-failure", "ckd"],
    title: "C01 · Heart failure teaching – hypertension, HF and CKD",
    chart: [
      "**Referral (Dr. A, 02 Mar):** 78-year-old woman. Skilled nursing for CHF management and teaching after a hospital stay. Diagnoses: hypertension, chronic diastolic heart failure, CKD stage 3a.",
      "**Discharge summary:** \"Chronic diastolic CHF, compensated. HTN. CKD 3a, baseline creatinine 1.4.\" Meds: furosemide 40 mg daily, amlodipine 5 mg daily, metoprolol succinate 25 mg daily.",
      "**OASIS (RN):** M1021: I11.0. M1023: N18.31, I50.32. M1033: 3 boxes. Weight teaching, daily weights.",
      "**POC 485:** Locator 11: I50.32. Locator 13: I10, N18.31. Locator 16: \"Regular diet\".",
    ],
    task: "Assign and sequence the codes. Then list the OASIS and POC findings.",
    codes: [
      { position: "Primary (M1021)", code: "I13.0", why: "Hypertension + heart failure + CKD are presumed related → combination code I13.0 (I.C.9.a.3). Heart failure is the focus of care, and I13.0 is sequenced first." },
      { position: "Other (M1023)", code: "I50.32", why: "Use an additional code for the type of heart failure." },
      { position: "Other (M1023)", code: "N18.31", why: "Use an additional code for the CKD stage (3a)." },
    ],
    findings: [
      "OASIS: I11.0 is wrong because CKD is also present → I13.0. Send it to the RN with the reason; the codes in M1021/M1023 must match the coding.",
      "POC locator 11: I50.32 as principal is out of order; the combination code I13.0 comes first.",
      "POC locator 13: I10 cannot be coded with I13.0 (the hypertension is already included).",
      "POC locator 16: \"Regular diet\". A heart failure / CKD patient usually has a sodium or fluid restriction ordered; ask the clinician to confirm the diet order (do not assume).",
    ],
    scoring: "Primary I13.0 = 40 points; I50.32 and N18.31 = 30 each. Coding I11.0 + I50.32 + N18.31 is a primary error.",
    emrCase: { id: "case-01", title: "Hypertensive Heart Disease with CKD" },
    sources: SRC, verification: CODES,
  },
  {
    id: "c02", type: "chart", level: "Basic", tags: ["chart", "diabetes", "ckd", "insulin"],
    title: "C02 · Diabetes with CKD on insulin and metformin",
    chart: [
      "**Referral:** 71-year-old man. SN for diabetic management, insulin teaching (new to insulin), CKD stage 3b.",
      "**Physician note:** \"Type 2 DM with diabetic nephropathy, CKD 3b. Start glargine 12 units at bedtime. Continue metformin 500 mg BID.\"",
      "**OASIS:** M1028 diabetes checked. N0415 hypoglycemic: taking. M1021: E11.9. M1023: N18.32, Z79.4.",
      "**POC:** The medication list shows glargine only.",
    ],
    task: "Code and sequence; list the OASIS and POC findings.",
    codes: [
      { position: "Primary", code: "E11.22", why: "Diabetes \"with\" CKD is presumed linked (I.A.15); here it is also documented as diabetic nephropathy. The focus is diabetic management and insulin teaching." },
      { position: "Other", code: "N18.32", why: "Use an additional code for the CKD stage (3b)." },
      { position: "Other", code: "Z79.4", why: "Long-term insulin (started for ongoing use, not a temporary dose)." },
      { position: "Other", code: "Z79.84", why: "An oral hypoglycemic (metformin) is also used → assign both Z79.4 and Z79.84 (I.C.4.a.3)." },
    ],
    findings: [
      "OASIS M1021 E11.9 (\"without complications\") conflicts with the documented diabetic CKD → E11.22.",
      "POC locator 10: metformin 500 mg BID is missing from the medication list.",
      "Check that POC locator 16 has a diabetic (and renal, if ordered) diet.",
    ],
    scoring: "Missing Z79.84 is a common QA error when the patient takes both.",
    emrCase: { id: "case-02", title: "Type 2 Diabetes with CKD and Long-Term Insulin" },
    sources: SRC, verification: CODES,
  },
  {
    id: "c03", type: "chart", level: "Intermediate", tags: ["chart", "fracture", "aftercare", "falls"],
    title: "C03 · Hip fracture with hemiarthroplasty – the aftercare trap",
    chart: [
      "**Discharge summary:** 82-year-old woman fell at home. \"Displaced fracture of right femoral neck, midcervical; right hip hemiarthroplasty 04 Feb.\"",
      "**Referral:** PT/OT and SN for aftercare of the right hip fracture, gait training, fall prevention. History of two falls in 6 months.",
      "**OASIS:** M1021: Z47.1. M1023: Z96.641. M1860: 2 (walker).",
      "**POC:** Locator 12: blank. Locator 14: walker. Locator 15: \"fall precautions\".",
    ],
    task: "Code and sequence; list the findings.",
    codes: [
      { position: "Primary", code: "S72.031D", why: "Aftercare of an injury uses the injury code with 7th character D (I.C.19.a, I.C.21.c.7). Z47.1 is for elective joint replacement, not a fracture." },
      { position: "Other", code: "Z96.641", why: "Presence of the right artificial hip joint." },
      { position: "Other", code: "Z91.81", why: "History of falling: the referral documents two falls in 6 months, and fall prevention is ordered (I.C.18.d)." },
      { position: "Optional external cause", code: "W19.XXXD", why: "External cause codes are optional in home health unless the agency requires them; if used, 7th character D." },
    ],
    findings: [
      "OASIS M1021 Z47.1 is a primary-diagnosis error → S72.031D.",
      "POC locator 12: the surgical procedure (right hip hemiarthroplasty, with its date) is missing.",
      "Consistent: walker in the OASIS and in locator 14; fall precautions present.",
    ],
    scoring: "A wrong primary is the biggest deduction. W19.XXXD is extra credit only if the agency codes external causes.",
    emrCase: { id: "case-03", title: "Aftercare for a Traumatic Hip Fracture, Routine Healing" },
    sources: SRC, verification: CODES,
  },
  {
    id: "c04", type: "chart", level: "Intermediate", tags: ["chart", "wounds", "venous-ulcer"],
    title: "C04 · Venous stasis ulcer of the right calf",
    chart: [
      "**Physician note:** \"Chronic venous hypertension, right leg, with venous stasis ulcer of right posterior calf; fat layer exposed. Compression wraps 2x/week.\"",
      "**OASIS:** M1021: L97.212. M1023: I87.311. M1330 stasis ulcer: yes; M1332: 1 observable.",
      "**POC:** Locator 21: \"SN 2x/wk for wound care\" (no duration, no product).",
    ],
    task: "Code and sequence; list the findings.",
    codes: [
      { position: "Primary", code: "I87.311", why: "Chronic venous hypertension with ulcer of the right lower extremity. The cause comes first: I87.31- says use an additional code for the ulcer, and L97 says code first the underlying condition." },
      { position: "Other", code: "L97.212", why: "Non-pressure chronic ulcer of the right calf with fat layer exposed (site + depth)." },
    ],
    findings: [
      "OASIS order reversed: I87.311 must be primary, L97.212 second.",
      "POC locator 21: frequency without duration (e.g. \"2x/wk x 4 wk\") and no wound-care products or steps.",
    ],
    scoring: "A reversed sequence is a sequencing error (half credit on the primary).",
    emrCase: { id: "case-04", title: "Venous Stasis Ulcer of the Lower Leg" },
    sources: SRC, verification: CODES,
  },
  {
    id: "c05", type: "chart", level: "Basic", tags: ["chart", "copd", "oxygen"],
    title: "C05 · COPD exacerbation on home oxygen",
    chart: [
      "**Discharge summary:** \"COPD with acute exacerbation, improving; discharged on 2 L oxygen continuous. Former smoker, quit 2015.\"",
      "**Referral:** SN for respiratory assessment, inhaler and oxygen teaching.",
      "**OASIS:** M1021: J44.1. O0110: oxygen – continuous. M1400 dyspnea: 3.",
      "**POC:** Locator 14: nebulizer. Locator 15: oxygen safety.",
    ],
    task: "Code and sequence; list the findings.",
    codes: [
      { position: "Primary", code: "J44.1", why: "COPD with (acute) exacerbation, as documented by the physician." },
      { position: "Other", code: "Z99.81", why: "Dependence on supplemental oxygen." },
      { position: "Other", code: "Z87.891", why: "Personal history of nicotine dependence (former smoker)." },
    ],
    findings: [
      "POC locator 14: the oxygen concentrator / tubing is missing while O0110 shows continuous oxygen.",
      "Check that locator 21 has an oxygen order with the flow rate (2 L) and route.",
    ],
    scoring: "Z99.81 (dependence on supplemental oxygen) is easy to miss on respiratory charts.",
    emrCase: { id: "case-05", title: "COPD with Acute Exacerbation, Respiratory Teaching Focus" },
    sources: SRC, verification: CODES,
  },
  {
    id: "c06", type: "chart", level: "Intermediate", tags: ["chart", "stroke", "dysphagia", "dominance"],
    title: "C06 · Stroke with right hemiparesis and dysphagia",
    chart: [
      "**Discharge summary (rehab facility):** \"Left MCA infarct 6 weeks ago. Residual right hemiparesis and oropharyngeal dysphagia. Patient is left-handed.\"",
      "**Referral:** PT/OT/SLP and SN.",
      "**OASIS:** M1021: I63.512. K0520: mechanically altered diet.",
      "**POC:** Locator 16: regular diet.",
    ],
    task: "Code and sequence; list the findings.",
    codes: [
      { position: "Primary", code: "I69.353", why: "The patient is left-handed, so the right side is NON-dominant. Dominance is documented, so no default is needed (I.C.6.a)." },
      { position: "Other", code: "I69.391", why: "Dysphagia following cerebral infarction." },
      { position: "Other", code: "R13.12", why: "I69.391 says: use an additional code for the type of dysphagia (oropharyngeal phase)." },
    ],
    findings: [
      "OASIS M1021 I63.512 is an acute stroke code. After discharge, the remaining deficits are sequelae (I69.-, I.C.9.d.1).",
      "POC locator 16 \"regular diet\" conflicts with K0520 mechanically altered diet; ask the clinician to correct one of them.",
      "If the patient were right-handed, or dominance were not stated, the right side → I69.351 (default dominant). I69.352 is the LEFT dominant side: a common trap.",
    ],
    scoring: "I63 in home health and wrong dominance are both frequent QA errors.",
    emrCase: { id: "case-06", title: "Stroke with Residual Hemiplegia" },
    sources: SRC, verification: CODES,
  },
  {
    id: "c07", type: "chart", level: "Intermediate", tags: ["chart", "wounds", "pressure-ulcer", "diabetes"],
    title: "C07 · Sacral pressure ulcer in a diabetic patient",
    chart: [
      "**Wound note (RN):** \"Sacral pressure injury, stage 3, 3 x 2 x 0.4 cm, healing, granulation 80%.\"",
      "**Physician:** \"Type 2 diabetes, diet controlled. Stage 3 sacral pressure ulcer.\"",
      "**OASIS:** M1311: stage 3 = 1. M1021: E11.622. M1023: L89.153.",
      "**POC:** Locator 21: wound care with product and frequency; locator 16: diabetic diet.",
    ],
    task: "Code and sequence; list the findings.",
    codes: [
      { position: "Primary", code: "L89.153", why: "Pressure ulcer of the sacral region, stage 3: wound care is the focus. A healing ulcer is coded at its documented stage (I.C.12.a.5); the stage may come from the nurse's wound note (I.B.14)." },
      { position: "Other", code: "E11.9", why: "Diabetes without a documented complication. A pressure ulcer is not a diabetic skin ulcer (E11.622's \"use additional code\" note points to L97/L98, not L89)." },
    ],
    findings: [
      "OASIS M1021 E11.622 wrongly links a pressure ulcer to diabetes → L89.153 primary, E11.9 secondary.",
      "Consistent: the M1311 stage 3 count matches the wound note and the code.",
    ],
    scoring: "E11.622 for a pressure ulcer is a classic interview question.",
    emrCase: { id: "case-07", title: "Pressure Ulcer with Documented Stage and Site" },
    sources: SRC, verification: CODES,
  },
  {
    id: "c08", type: "chart", level: "Advanced", tags: ["chart", "oasis-review", "joint-replacement", "anticoagulant"],
    title: "C08 · OASIS consistency review – diagnosis vs meds vs ADLs",
    chart: [
      "**OASIS (RN):** M1021: M17.11. M1023: I10. M1028: diabetes checked. N0415: anticoagulant – taking. M1860: 0 (walks independently, no device).",
      "**Referral:** Aftercare of a right total knee replacement (elective, osteoarthritis) 10 days ago. Meds: apixaban 2.5 mg BID (DVT prevention for 30 days), metformin 500 mg daily, lisinopril.",
      "**PT evaluation, same day:** \"Ambulates 50 ft with front-wheeled walker, contact guard assist.\"",
      "**Physician history:** Type 2 diabetes, hypertension.",
    ],
    task: "Code the chart, and write every OASIS finding you would send to the RN.",
    codes: [
      { position: "Primary", code: "Z47.1", why: "Aftercare following elective joint replacement (osteoarthritis, not a fracture) (I.C.21.c.7)." },
      { position: "Other", code: "Z96.651", why: "Presence of the right artificial knee joint." },
      { position: "Other", code: "E11.9", why: "Type 2 diabetes documented by the physician; on metformin." },
      { position: "Other", code: "Z79.84", why: "Long-term oral hypoglycemic." },
      { position: "Other", code: "I10", why: "Hypertension." },
      { position: "Other", code: "Z79.01", why: "Apixaban for 30 days to prevent DVT. Z79 includes a drug taken for an extended period as prevention, such as DVT prevention (I.C.21.c.3)." },
    ],
    findings: [
      "M1021 M17.11 (osteoarthritis of the knee) is wrong after a total knee replacement: the knee has been replaced → aftercare Z47.1 + Z96.651.",
      "M1028 diabetes is checked but there is no diabetes code in M1023 → add E11.9 / Z79.84.",
      "M1860 = 0 (independent, no device) conflicts with the PT note (walker, contact guard). Ask the RN to review; this item affects the PDGM functional score.",
      "The coder sends the findings; only the RN changes M1860.",
    ],
    scoring: "This is the type of review an \"extended OASIS review\" job tests.",
    emrCase: { id: "case-09", title: "Resumption of Care After Hospital Stay with a New Diagnosis", related: true },
    sources: SRC, verification: CODES,
  },
  {
    id: "c09", type: "chart", level: "Advanced", tags: ["chart", "query", "heart-failure"],
    title: "C09 · Query case – conflicting heart failure type",
    chart: [
      "**H&P (Dr. B, 10 Jan):** \"Heart failure with preserved EF.\"",
      "**Discharge summary (Dr. C, 14 Jan):** \"Acute on chronic systolic heart failure, EF 30%.\"",
      "**Referral (Dr. D, certifying):** \"CHF – SN for HF management.\"",
      "**OASIS:** M1021: I50.9.",
    ],
    task: "What do you do? Write the query.",
    codes: [
      { position: "Until answered", code: null, why: "Don't choose systolic or diastolic yourself, and don't code from the EF number (I.B.14). Hold the chart (or follow agency policy for a provisional code) and query the certifying physician." },
    ],
    findings: [
      "Sample query: \"The H&P dated 10 Jan (Dr. B) documents heart failure with preserved EF. The discharge summary dated 14 Jan (Dr. C) documents acute on chronic systolic heart failure, EF 30%. Please clarify the type and acuity of heart failure being treated in home health: ☐ chronic systolic ☐ acute on chronic systolic ☐ chronic diastolic ☐ other (please specify) ☐ unable to determine.\"",
      "Don't mention payment, don't lead, and include \"other\" and \"unable to determine\".",
    ],
    scoring: "Scored on the action (a query), the facts quoted and a non-leading format.",
    emrCase: { id: "case-08", title: "Query Case: Conflicting Heart Failure Documentation" },
    sources: [GUIDELINES_FY27],
    verification: sourceChecked("Query practice from the source workbook; \"don't code from the EF number\" read against guideline I.B.14 (FY 2027)."),
  },
  {
    id: "c10", type: "chart", level: "Advanced", tags: ["chart", "poc-audit", "f2f"],
    title: "C10 · Plan of Care audit – find the 10 errors",
    chart: [
      "**SOC:** 10 Jan 2027. **Certification period on the POC:** 10 Jan – 15 Mar 2027. **F2F encounter:** 02 Sep 2026.",
      "**OASIS:** M1021 I13.0, M1023 I50.32, N18.31; O0110 oxygen; C BIMS score 9 (moderately impaired); M1860 = 3 (walker); allergies on the referral: penicillin.",
      "**POC:** Loc 10: furosemide 40 mg (no route/frequency). Loc 11: I13.0. Loc 13: I50.32, N18.31, I10. Loc 14: walker. Loc 15: blank. Loc 17: NKDA. Loc 19: \"Oriented x3\". Loc 21: \"SN 1-2x/wk, PT eval\". Loc 22: \"Patient will feel better\".",
    ],
    task: "List every error and the fix.",
    codes: [],
    findings: [
      "The certification period should end 10 Mar 2027 (60 days counting the SOC date as day 1), not 15 Mar.",
      "The F2F on 02 Sep 2026 is more than 90 days before the SOC: not valid; a new F2F is needed (42 CFR 424.22).",
      "Loc 10: furosemide needs a route and a frequency.",
      "Loc 13: I10 with I13.0 is redundant.",
      "Loc 14: oxygen equipment is missing (O0110 oxygen).",
      "Loc 15: safety measures are blank. At least fall precautions (walker, M1860 = 3) and oxygen safety.",
      "Loc 17: NKDA conflicts with the penicillin allergy on the referral.",
      "Loc 19: \"Oriented x3\" conflicts with BIMS 9.",
      "Loc 21: \"SN 1-2x/wk\" is a frequency range without a duration; PT eval only, with no PT frequency after the evaluation.",
      "Loc 22: the goal is not measurable. E.g. \"Patient will report daily weights and weight gain >2 lb/day to RN within 3 weeks\".",
    ],
    scoring: "10 findings listed; 8 or more = pass.",
    emrCase: { id: "case-10", title: "Secondary Condition Documented but Not Addressed in the Plan of Care", related: true },
    sources: [CFR_424_22, CFR_484_55],
    verification: sourceChecked("Dates read against 42 CFR 424.22(a)(1)(v) (F2F 90 days before / 30 days after) and 484.55(d)(1) (60-day periods), 2024 CFR edition; codes checked by check:prep."),
  },
];

export const practiceCharts: PrepSection = {
  slug: "practice-charts",
  title: "10 practice charts",
  intro: "Fictional patients, with answer keys and reasons. Each chart gives the referral, the physician notes, and the OASIS and POC entries. Code it, sequence it, and write your OASIS and POC findings; then open the key. **Scoring guide:** primary diagnosis 40 points, the other codes share 60; deduct 10 for each unsupported extra code or sequencing error. Tick a chart when your answer matched the key.",
  items: charts,
};
