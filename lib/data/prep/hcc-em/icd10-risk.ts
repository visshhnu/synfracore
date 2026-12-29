// PREP17 — "ICD-10-CM for risk adjustment" (16 items). Shared conventions
// (sequencing, code first/use additional, Excludes) live in the Home Health
// workbook; these items cover what changes a risk score. All codes are FY
// 2027 (1 Oct 2026 – 30 Sep 2027) and checked by check:prep.
import type { PrepSection } from "../types";
import { guideline, HCC_CHECKED, sourceChecked } from "./common";
import { GUIDELINES, READ_ON, CMS_MAPPING_2027, RA_MEMO, RATE_ANNOUNCEMENT } from "./sources";

const G = [GUIDELINES];

export const icd10Risk: PrepSection = {
  slug: "icd10-risk",
  title: "ICD-10-CM for risk adjustment",
  intro: "The ICD-10-CM rules that change a risk score: combination codes, specificity, history versus current, status codes. Shared conventions are in the [Home Health coding rules](/prep/home-health/coding-rules).",
  items: [
    {
      id: "d01", type: "qa", level: "Basic", tags: ["specificity"],
      title: "Why does specificity matter more in risk adjustment?",
      answer: "Because the model groups codes, and the group decides the weight. \"Heart failure, unspecified\" (I50.9) and \"chronic diastolic heart failure\" (I50.32) land in the same V28 category, HCC 226, but \"depression, unspecified\" (F32.A) and \"major depressive disorder, recurrent, moderate\" (F33.1) do not: one maps to no payment HCC, the other to HCC 155. The coder never adds detail; the coder codes **all** the detail the provider wrote, and queries when it is missing.",
      sources: [...G, CMS_MAPPING_2027], verification: HCC_CHECKED,
    },
    {
      id: "d02", type: "qa", level: "Basic", tags: ["conventions", "with"],
      title: "The \"with\" convention",
      answer: "In the Index and Tabular, **\"with\" or \"in\" means \"associated with\" or \"due to\"**. The classification presumes a link between conditions listed under \"with\" even when the provider does not write one, unless the provider says they are unrelated or another guideline asks for the link to be documented (FY 2027 Guidelines, Section I.A.15). That is why diabetes plus CKD in the same note is coded E11.22 + N18.3-, not E11.9 + N18.3-.",
      sources: G, verification: guideline("Section I.A.15 (\"With\")"),
    },
    {
      id: "d03", type: "qa", level: "Intermediate", tags: ["diabetes"],
      title: "Diabetes with more than one complication",
      answer: "Diabetes codes are combination codes (type + body system + complication). **Use as many codes from the category as needed** to describe all the complications, sequenced by the reason for the visit (Section I.C.4.a). Example: type 2 diabetes with CKD and with polyneuropathy → E11.22 and E11.42 (plus the CKD stage code). Do not stop at the first one.",
      sources: G, verification: guideline("Section I.C.4.a (Diabetes mellitus)"),
    },
    {
      id: "d04", type: "qa", level: "Intermediate", tags: ["diabetes", "z-codes"],
      title: "Insulin, tablets, or both?",
      answer: "Add the drug status codes the record supports:\n\n- insulin → **Z79.4**;\n- oral hypoglycaemic → **Z79.84**;\n- injectable non-insulin drug (for example a GLP-1 agonist) → **Z79.85**.\n\nWhen the patient uses both oral drugs and insulin, the FY 2027 Guidelines say assign **both** Z79.4 and Z79.84 (Section I.C.4.a.3). Type 2 diabetes treated with insulin is still type 2.",
      sources: G, verification: guideline("Section I.C.4.a.3 (diabetes medication codes)"),
    },
    {
      id: "d05", type: "qa", level: "Intermediate", tags: ["hypertension"],
      title: "Hypertension with heart failure or CKD",
      answer: "The classification **presumes** a causal link between hypertension and heart involvement, and between hypertension and CKD (Section I.C.9.a). So:\n\n- hypertension + heart failure → I11.0 + the heart failure type (for example I50.32);\n- hypertension + CKD stage 1–4 → I12.9 + N18.-;\n- all three → I13.0 + the heart failure type + the CKD stage.\n\nOnly when the provider documents a different cause is the link broken.",
      sources: G, verification: guideline("Section I.C.9.a (Hypertension)"),
    },
    {
      id: "d06", type: "qa", level: "Intermediate", tags: ["ckd"],
      title: "CKD: always code the stage",
      answer: "CKD codes in N18 carry the stage, and stage 3 is split into **3a (N18.31)** and **3b (N18.32)**. Stages can sit in different payment categories, so \"CKD 3\" without a letter (N18.30) is a reason to check the eGFR **and query the provider** — never pick the letter yourself from a lab value. Combination codes such as E11.22 and I12.9 tell you to add the N18 code.",
      sources: G, verification: guideline("Section I.C.14.a (Chronic kidney disease)"),
    },
    {
      id: "d07", type: "qa", level: "Basic", tags: ["heart failure"],
      title: "Heart failure: type and acuity",
      answer: "I50 codes carry the type (systolic, diastolic, combined) and the acuity (acute, chronic, acute on chronic). \"CHF\" alone is I50.9. When the echo shows a reduced ejection fraction but the provider writes only \"CHF\", you may **query**; you may not code the type from the echo report.",
      sources: G, verification: guideline("Section I.B.14 (documentation by clinicians other than the provider) and the I50 category"),
    },
    {
      id: "d08", type: "qa", level: "Intermediate", tags: ["depression", "hcc"],
      title: "Depression: which words count?",
      answer: "**\"Depression\"** alone is **F32.A**. **\"Major depressive disorder\"** needs single vs recurrent and severity (mild, moderate, severe, with/without psychotic features, in remission). Under V28, F32.A and mild MDD (F33.0) map to no payment HCC; moderate or severe MDD such as F33.1 maps to HCC 155. A PHQ-9 score is a screen, not a diagnosis.",
      sources: [...G, CMS_MAPPING_2027], volatile: { lastChecked: READ_ON }, verification: HCC_CHECKED,
    },
    {
      id: "d09", type: "qa", level: "Intermediate", tags: ["cancer"],
      title: "Current cancer or history of cancer?",
      answer: "**Current** (C-code) while the cancer is present or still being treated — including active surveillance of a cancer that was never removed. **History** (Z85-) once the primary was excised or eradicated, no treatment is directed at it, and there is no evidence of it (FY 2027 Guidelines, Sections I.C.2.d and I.C.2.m). Adjuvant hormone therapy after surgery is still treatment: check the provider's words.",
      sources: G, verification: guideline("Sections I.C.2.d and I.C.2.m (malignancy previously excised; current versus history)"),
    },
    {
      id: "d10", type: "qa", level: "Intermediate", tags: ["stroke"],
      title: "Stroke in the office: I63, I69 or Z86.73?",
      answer: "In an office visit after discharge, the acute stroke (**I63.-**) is no longer coded. A **residual deficit** is coded as a sequela from category **I69** (for example I69.351, right dominant hemiparesis after cerebral infarction). A past stroke with **no residual deficit** is **Z86.73** (Section I.C.9.d). Dominance matters: the Home Health workbook has the dominance trap.",
      sources: G, verification: guideline("Section I.C.9.d (Sequelae of cerebrovascular disease)"),
    },
    {
      id: "d11", type: "qa", level: "Intermediate", tags: ["status codes"],
      title: "Status codes that matter",
      answer: "Some Z codes describe a status that changes care and cost: **amputation status** (for example Z89.511), **dialysis dependence** (Z99.2), **transplant status** (Z94.-), **oxygen dependence** (Z99.81). They are easy to miss because they do not change from visit to visit. Their risk adjustment effect differs, so check the file rather than assume: in the CMS 2027 mapping Z89.511 maps to HCC 409 and Z94.1 (heart transplant status) to a payment HCC, Z99.2 has no V28 payment HCC (it maps only in the ESRD model's V24 column) and Z99.81 is not in the file at all. Whatever the mapping, the provider must document the status in a face-to-face encounter in the year.",
      sources: [...G, CMS_MAPPING_2027], volatile: { lastChecked: READ_ON },
      verification: HCC_CHECKED,
    },
    {
      id: "d12", type: "qa", level: "Intermediate", tags: ["obesity", "bmi"],
      title: "BMI from the nurse, obesity from the provider",
      answer: "The BMI code may come from another clinician's note (a nurse or dietitian), but the **weight diagnosis** — overweight, obesity, morbid obesity — must be documented by the patient's provider (FY 2027 Guidelines, Section I.B.14). BMI codes are secondary only. A BMI of 42 with no provider diagnosis gives you nothing to code for obesity: query.",
      sources: G, verification: guideline("Section I.B.14 (documentation by clinicians other than the patient's provider)"),
    },
    {
      id: "d13", type: "qa", level: "Advanced", tags: ["obesity", "fy2027"],
      title: "Class 3 obesity and morbid obesity in the same note",
      answer: "The FY 2027 Guidelines add an obesity section: the **obesity class** codes (subcategory E66.81-, for example E66.813 class 3) need the class documented by the provider, and may be reported with other obesity codes to describe the condition fully. But **if both class 3 obesity and morbid obesity are documented, assign only the class 3 code**, because it is more specific (Section I.C.4.b.1).",
      sources: G, verification: guideline("Section I.C.4.b.1 (Obesity class), new layout in FY 2027"),
    },
    {
      id: "d14", type: "qa", level: "Intermediate", tags: ["substance use"],
      title: "Substance use disorder: mild, moderate, severe",
      answer: "The Index follows the DSM wording: a **mild** use disorder goes to **abuse** codes, **moderate or severe** to **dependence** codes (so \"alcohol use disorder, moderate\" → F10.20). The same split applies in remission, and \"in remission\" codes need the provider's documentation (FY 2027 Guidelines, Section I.C.5.b). When use, abuse and dependence of the same substance are all documented, report only one code, following the hierarchy.",
      sources: G, verification: guideline("Section I.C.5.b (psychoactive substance use)"),
    },
    {
      id: "d15", type: "qa", level: "Basic", tags: ["outpatient"],
      title: "Chronic diseases and coexisting conditions in the office",
      answer: "Chronic diseases treated on an ongoing basis may be coded and reported as many times as the patient receives care for them (FY 2027 Guidelines, Section IV.I). Code all documented conditions that coexist **at the time of the encounter and require or affect** patient care, treatment or management (Section IV.J). History codes (Z80–Z87) may be added when the history affects current care.",
      sources: G, verification: guideline("Sections IV.I (chronic diseases) and IV.J (coexisting conditions)"),
    },
    {
      id: "d16", type: "qa", level: "Intermediate", tags: ["recapture", "hcc"],
      title: "Why chronic conditions must be documented every year",
      answer: "The CMS-HCC model is **prospective**: diagnoses from one calendar year (the data collection year) set the risk score used for the next payment year. A condition documented last year but not this year drops out of next year's score — even if it is lifelong, such as an amputation. That is why plans review whole years of records, and why \"recapture\" means **the provider assesses the condition again this year**, never copying it forward.",
      sources: [RA_MEMO, RATE_ANNOUNCEMENT], volatile: { lastChecked: READ_ON },
      verification: sourceChecked(`Prospective timing: the CMS HPMS memo of 2026-07-09 applies the CY 2027 (payment) diagnosis rules to "2026 dates of service". Read ${READ_ON}.`),
    },
  ],
};
