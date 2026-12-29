// PREP17 — "V28 and PY2027" (12 items). Every payment-year fact here is
// VOLATILE and comes only from CMS primary sources: the CY 2027 Rate
// Announcement and the 2027 ICD-10-to-HCC mapping file. Neither could be
// fetched on 2026-12-29 (cms.gov blocks automated downloads), so the items
// that state them are needs-verification until the owner supplies the files.
import type { PrepSection } from "../types";
import { REVIEWED, TEAM, HCC_CHECKED, raChecked, sourceChecked } from "./common";
import { CODE_FILES, RATE_ANNOUNCEMENT, READ_ON, RA_MEMO, CMS_MAPPING_2027, CMS_MAPPING_2027_INITIAL, RA_2024 } from "./sources";

const V = { lastChecked: READ_ON };

export const v28Py2027: PrepSection = {
  slug: "v28-py2027",
  title: "V28 and PY2027",
  intro: "The 2024 CMS-HCC model (V28), what it changed, and what applies in **payment year 2027**. Payment-year facts are quoted only from CMS's CY 2027 Rate Announcement and mapping file — items marked \"needs verification\" are waiting for those files.",
  items: [
    {
      id: "v01", type: "qa", level: "Intermediate", tags: ["v28"],
      title: "V28 in one minute",
      answer: "V28 is the 2024 CMS-HCC model, rebuilt on newer cost data and ICD-10-CM. It **reorganised and renumbered** the categories, **removed many codes** that CMS judged discretionary or weakly tied to cost, and split some families by severity (for example CKD stage 3a vs 3b, heart failure by acuity). For a coder the message is simple: the mapping changed, so **check the current mapping file**, not memory.",
      sources: [RA_2024, RATE_ANNOUNCEMENT], volatile: V, verification: sourceChecked(`CY 2024 Rate Announcement: "developed using ICD-10 codes", "2018 diagnosis data and 2019 expenditure data", "less susceptible to discretionary coding"; CKD and heart-failure splits checked by test:prep-hcc-em. Read ${READ_ON}.`),
    },
    {
      id: "v02", type: "qa", level: "Advanced", tags: ["py2027", "blend"],
      title: "Which model applies in payment year 2027?",
      answer: "**CY 2027 Rate Announcement (CMS, 6 April 2026), word for word:**\n\n- **MA (non-PACE):** \"For CY 2027, CMS will continue to use the 2024 CMS-HCC risk adjustment model to calculate risk scores.\" CMS's report tables label the 2024 CMS-HCC model **V28**; no V24 blend remains.\n- **PACE:** \"For CY 2027, CMS will calculate risk scores as a blend of 50 percent of the risk score calculated using the 2024 CMS-HCC risk adjustment model and 50 percent of the risk score calculated using the 2017 CMS-HCC risk adjustment model.\"\n- **ESRD (non-PACE):** \"For CY 2027, CMS will continue to use the 2023 ESRD CMS-HCC risk adjustment models to calculate risk scores for beneficiaries in dialysis, transplant, and functioning graft status.\"\n- **ESRD (PACE):** \"a blend of 50 percent of the risk score calculated using the 2023 ESRD CMS-HCC risk adjustment models and 50 percent of the risk score calculated using the 2019 ESRD CMS-HCC risk adjustment models.\"\n\nThe implementation memo (9 July 2026) adds which data each PACE half uses: the 2024 model \"with diagnoses from encounter data and FFS claims only\" and the 2017 model \"with diagnoses from the risk adjustment processing system (RAPS), encounter data, and FFS claims.\"",
      sources: [RATE_ANNOUNCEMENT, RA_MEMO], volatile: V,
      verification: raChecked("key changes; PACE data sources and the V28 label from the HPMS memo of 2026-07-09"),
    },
    {
      id: "v03", type: "qa", level: "Intermediate", tags: ["v28", "removed codes"],
      title: "Codes that stopped counting under V28",
      answer: "Examples a coder meets often:\n\n- **F32.A** depression, unspecified, and **F33.0** recurrent MDD, mild → no V28 payment HCC (moderate/severe MDD such as F33.1 still maps, HCC 155);\n- **I20.9** angina, unspecified → no V28 payment HCC;\n- **I25.10** coronary disease without angina and **I25.2** old MI → no payment HCC.\n\nThe codes are still correct ICD-10-CM codes — they just do not move the score.",
      sources: [CODE_FILES, CMS_MAPPING_2027], volatile: V, verification: HCC_CHECKED,
    },
    {
      id: "v04", type: "qa", level: "Advanced", tags: ["v28", "diabetes"],
      title: "Diabetes in V28",
      answer: "V28's diabetes family is HCC 36 (severe acute complications), HCC 37 (chronic complications) and HCC 38 (glycemic, unspecified or no complications), with the hierarchy keeping the highest. CMS **constrained** these diabetes HCCs to the same payment weight, so in V28 the diabetes HCC itself pays the same whichever one applies — but the **complication codes** (CKD, neuropathy, foot ulcer) may map to their own categories, so complete coding still matters.",
      sources: [CMS_MAPPING_2027, RA_2024], volatile: V, verification: sourceChecked(`Hierarchy and equal relative factors for HCC 36, 37 and 38 read in the 2024 model table; complication mappings checked by test:prep-hcc-em. Read ${READ_ON}.`),
    },
    {
      id: "v05", type: "qa", level: "Intermediate", tags: ["v28", "ckd"],
      title: "CKD in V28",
      answer: "V28 separates CKD stage 3 into **HCC 329** (stage 3, except 3b — includes N18.31 and N18.30) and **HCC 328** (stage 3b, N18.32), with **HCC 327** for stage 4. The letter on stage 3 is now a payment difference, so \"CKD 3\" without a letter is a query opportunity — never a guess from the eGFR.",
      sources: [CMS_MAPPING_2027, RA_2024], volatile: V, verification: HCC_CHECKED,
    },
    {
      id: "v06", type: "qa", level: "Intermediate", tags: ["v28", "heart failure"],
      title: "Heart failure in V28",
      answer: "V28 splits heart failure into several categories by severity and acuity (end-stage, heart assist device, acute on chronic, acute, and \"heart failure, except end-stage and acute\", HCC 226). Chronic diastolic heart failure (I50.32), heart failure unspecified (I50.9) and hypertensive heart disease with heart failure (I11.0) map to HCC 226; acute on chronic diastolic (I50.33) maps to HCC 224, which drops HCC 226. Acuity words in the provider's note change the category — so they must come from the provider, never from inference.",
      sources: [CMS_MAPPING_2027, RA_2024], volatile: V, verification: HCC_CHECKED,
    },
    {
      id: "v07", type: "qa", level: "Basic", tags: ["v28", "accuracy"],
      title: "If a code no longer maps, do I still code it?",
      answer: "**Yes — if the record supports it.** ICD-10-CM coding follows the Guidelines, not the payment model. You code every documented, supported condition that affects care; whether it maps to an HCC is a reporting fact, not a coding rule. Leaving off non-paying codes distorts quality measures and the data the next model is built on.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "v08", type: "qa", level: "Intermediate", tags: ["mapping file"],
      title: "How to check a mapping yourself",
      answer: "1. Download the **2027 ICD-10-CM mappings** from CMS's risk adjustment page (a ZIP with an Excel and a CSV file, one row per code and HCC).\n2. Note the file name and its version (**initial** or **midyear/final**) — mappings are updated during the year.\n3. Find the code (written without the dot). Read the column **\"CMS-HCC Model Category V28\"**, and **\"CMS-HCC Model Category V28 for 2027 Payment Year\"** (Yes/No).\n4. Blank means no payment HCC in that model. A code can have **two rows** (E11.621 maps to HCC 37 and HCC 383).\n\nIn our team the file name and date go into every audit report.",
      sources: [CMS_MAPPING_2027], volatile: V, verification: sourceChecked(`Column headings and the two-row case read in the CMS 2027 Midyear/Final mapping CSV on ${READ_ON}.`),
    },
    {
      id: "v09", type: "qa", level: "Advanced", tags: ["esrd", "pace"],
      title: "ESRD and PACE",
      answer: "**ESRD** members (dialysis, transplant or functioning-graft status) are scored with the ESRD models. For CY 2027 the Rate Announcement says CMS \"will continue to use the 2023 ESRD CMS-HCC risk adjustment models\" for organisations other than PACE; for **PACE** it is \"a blend of 50 percent\" 2023 ESRD and \"50 percent\" 2019 ESRD models. PACE also blends the main model (50% 2024 CMS-HCC, 50% 2017 CMS-HCC — see v02), and PACE **frailty** scores use the same 50/50 blend. Never apply the non-PACE model to a PACE member's score.\n\n2027 normalisation factors (same document): 2024 CMS-HCC model, 1.079; 2017 CMS-HCC model, 1.202; 2023 ESRD dialysis model, 1.072; 2019 ESRD dialysis model, 1.145; 2023 ESRD functioning graft model, 1.119; 2019 ESRD functioning graft model, 1.209.",
      sources: [RATE_ANNOUNCEMENT], volatile: V, verification: raChecked("ESRD models, frailty adjustment and normalisation factors"),
    },
    {
      id: "v10", type: "qa", level: "Intermediate", tags: ["fy vs py"],
      title: "Fiscal year, calendar year, payment year",
      answer: "Three different clocks:\n\n- **ICD-10-CM fiscal year**: FY 2027 codes apply to dates of service 1 Oct 2026 – 30 Sep 2027 (FY 2028 files arrive for 1 Oct 2027 — check the new year's files).\n- **Data collection year**: the calendar year whose diagnoses are used.\n- **Payment year**: the year paid with those scores (PY2027 uses mainly 2026 dates of service).\n\nA December 2026 visit is coded with FY 2027 ICD-10-CM codes and counts towards PY2027 scores.",
      sources: [CODE_FILES, RA_MEMO], volatile: V, verification: sourceChecked(`Fiscal-year dates from the CDC FY 2027 files; data year from the HPMS memo of 2026-07-09 ("2026 dates of service"). Read ${READ_ON}.`),
    },
    {
      id: "v11", type: "qa", level: "Advanced", tags: ["mapping", "versions"],
      title: "Why the same code can map differently in two files",
      answer: "CMS posts an **initial** mapping before the payment year and a **midyear/final** one later. For 2027 the title rows say it: the 2027 Initial file \"Includes ICD-10 codes valid in FY2025 and FY2026\"; the 2027 Midyear/Final file \"Includes ICD-10 codes valid in CY2026 (FY2026 and FY2027)\". So a code that is new on 1 October 2026 is only in the later file. (The initial file's payment-year flag column is headed \"for 2026 Payment Year\" — another reason to cite the exact file.) For every code in this workbook the two 2027 files give the same V28 HCC. Always cite the file and date you used; if two people disagree, compare the file versions first.",
      sources: [CMS_MAPPING_2027, CMS_MAPPING_2027_INITIAL], volatile: V, verification: sourceChecked(`Title rows read in both CMS 2027 mapping CSVs; every code this workbook names compared on ${READ_ON}: no V28 difference.`),
    },
    {
      id: "v12", type: "qa", level: "Intermediate", tags: ["interview"],
      title: "\"Tell me what V28 changed for coders\"",
      answer: "\"In our team we treat V28 as a mapping change, not a coding change. The Guidelines are the same, so we still code every supported condition. What changed is which codes move the score: unspecified depression, mild MDD and unspecified angina no longer do; CKD 3a and 3b now differ. So our queries now focus on specificity the provider can genuinely give — the CKD stage letter, the depression severity, the heart failure acuity — and our audits check that we never coded a higher specificity than the note supports.\"",
      sources: [], verification: TEAM,
    },
  ],
};
