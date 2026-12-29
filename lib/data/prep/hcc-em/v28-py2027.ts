// PREP17 — "V28 and PY2027" (12 items). Every payment-year fact here is
// VOLATILE and comes only from CMS primary sources: the CY 2027 Rate
// Announcement and the 2027 ICD-10-to-HCC mapping file. Neither could be
// fetched on 2026-12-29 (cms.gov blocks automated downloads), so the items
// that state them are needs-verification until the owner supplies the files.
import type { PrepSection } from "../types";
import { cmsPending, HCC_PENDING, REVIEWED, TEAM } from "./common";
import { CMS_RA, CODE_FILES, RATE_ANNOUNCEMENT, READ_ON } from "./sources";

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
      sources: [CMS_RA], volatile: V, verification: cmsPending("The description of V28's design follows CMS's model announcements; not re-read on cms.gov."),
    },
    {
      id: "v02", type: "qa", level: "Advanced", tags: ["py2027", "blend"],
      title: "Which model applies in payment year 2027?",
      answer: "**Quote the CY 2027 Rate Announcement, word for word, for each segment:** Medicare Advantage (non-PACE), PACE and ESRD — the model version(s) and, if blended, the percentages. We have **not** quoted it here because the CMS PDF could not be read on " + READ_ON + ". In an interview, say: \"V28 is fully phased in for MA; I check the Rate Announcement for PACE and ESRD each year\" — and only say the first part once you have read it.",
      sources: [RATE_ANNOUNCEMENT], volatile: V,
      verification: cmsPending("The PY2027 model versions and blend for MA (non-PACE), PACE and ESRD must be quoted from the CY 2027 Rate Announcement (owner download pending)."),
    },
    {
      id: "v03", type: "qa", level: "Intermediate", tags: ["v28", "removed codes"],
      title: "Codes that stopped counting under V28",
      answer: "Examples a coder meets often:\n\n- **F32.A** depression, unspecified, and **F33.0** recurrent MDD, mild → no V28 payment HCC (moderate/severe MDD such as F33.1 still maps, HCC 155);\n- **I20.9** angina, unspecified → no V28 payment HCC;\n- **I25.10** coronary disease without angina and **I25.2** old MI → no payment HCC.\n\nThe codes are still correct ICD-10-CM codes — they just do not move the score.",
      sources: [CODE_FILES, CMS_RA], volatile: V, verification: HCC_PENDING,
    },
    {
      id: "v04", type: "qa", level: "Advanced", tags: ["v28", "diabetes"],
      title: "Diabetes in V28",
      answer: "V28's diabetes family is HCC 36 (severe acute complications), HCC 37 (chronic complications) and HCC 38 (glycemic, unspecified or no complications), with the hierarchy keeping the highest. CMS **constrained** these diabetes HCCs to the same payment weight, so in V28 the diabetes HCC itself pays the same whichever one applies — but the **complication codes** (CKD, neuropathy, foot ulcer) may map to their own categories, so complete coding still matters.",
      sources: [CMS_RA], volatile: V, verification: HCC_PENDING,
    },
    {
      id: "v05", type: "qa", level: "Intermediate", tags: ["v28", "ckd"],
      title: "CKD in V28",
      answer: "V28 separates CKD stage 3 into **HCC 329** (stage 3, except 3b — includes N18.31 and N18.30) and **HCC 328** (stage 3b, N18.32), with **HCC 327** for stage 4. The letter on stage 3 is now a payment difference, so \"CKD 3\" without a letter is a query opportunity — never a guess from the eGFR.",
      sources: [CMS_RA], volatile: V, verification: HCC_PENDING,
    },
    {
      id: "v06", type: "qa", level: "Intermediate", tags: ["v28", "heart failure"],
      title: "Heart failure in V28",
      answer: "V28 splits heart failure into several categories by severity and acuity (end-stage, heart assist device, acute on chronic, acute, and \"heart failure, except end-stage and acute\", HCC 226). Chronic diastolic heart failure (I50.32) and hypertensive heart disease with heart failure (I11.0) map to HCC 226. Acuity words in the provider's note now change the category.",
      sources: [CMS_RA], volatile: V, verification: HCC_PENDING,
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
      answer: "1. Download the **2027 ICD-10 mappings** from CMS's risk adjustment page (an Excel/CSV file with one row per ICD-10-CM code).\n2. Note the file name and its version (initial or midyear final) — mappings are updated during the year.\n3. Find the code; read the **V28** payment HCC column (and V24 if a blend still uses it).\n4. Blank means no payment HCC in that model.\n\nIn our team the file name and date go into every audit report.",
      sources: [CMS_RA], volatile: V, verification: cmsPending("The file's columns are described as CMS publishes them; the 2027 file was not opened here."),
    },
    {
      id: "v09", type: "qa", level: "Advanced", tags: ["esrd", "pace"],
      title: "ESRD and PACE",
      answer: "ESRD members (on dialysis, or with a recent transplant or functioning graft) are scored with a separate **ESRD model**, and **PACE** organisations have historically used a different CMS-HCC version from other MA plans. Which versions apply in 2027 is a Rate Announcement fact: see v02. Do not assume PACE follows the MA blend.",
      sources: [RATE_ANNOUNCEMENT], volatile: V, verification: cmsPending("PY2027 ESRD and PACE model versions must be quoted from the CY 2027 Rate Announcement."),
    },
    {
      id: "v10", type: "qa", level: "Intermediate", tags: ["fy vs py"],
      title: "Fiscal year, calendar year, payment year",
      answer: "Three different clocks:\n\n- **ICD-10-CM fiscal year**: FY 2027 codes apply to dates of service 1 Oct 2026 – 30 Sep 2027 (FY 2028 files arrive for 1 Oct 2027 — check the new year's files).\n- **Data collection year**: the calendar year whose diagnoses are used.\n- **Payment year**: the year paid with those scores (PY2027 uses mainly 2026 dates of service).\n\nA December 2026 visit is coded with FY 2027 ICD-10-CM codes and counts towards PY2027 scores.",
      sources: [CODE_FILES, CMS_RA], volatile: V, verification: cmsPending("The ICD-10-CM fiscal-year dates are from the CDC FY 2027 files; the data-year → payment-year link follows CMS's description, not re-read."),
    },
    {
      id: "v11", type: "qa", level: "Advanced", tags: ["mapping", "versions"],
      title: "Why the same code can map differently in two files",
      answer: "CMS publishes an **initial** mapping before the payment year and a **midyear final** one; new ICD-10-CM codes each October (and April) are added in between. A code new in FY 2027 may appear only in the later file. Always cite the file and date you used; if two people disagree, compare the file versions first.",
      sources: [CMS_RA], volatile: V, verification: cmsPending("Initial vs midyear mapping files as CMS publishes them; 2027 files not opened here."),
    },
    {
      id: "v12", type: "qa", level: "Intermediate", tags: ["interview"],
      title: "\"Tell me what V28 changed for coders\"",
      answer: "\"In our team we treat V28 as a mapping change, not a coding change. The Guidelines are the same, so we still code every supported condition. What changed is which codes move the score: unspecified depression, mild MDD and unspecified angina no longer do; CKD 3a and 3b now differ. So our queries now focus on specificity the provider can genuinely give — the CKD stage letter, the depression severity, the heart failure acuity — and our audits check that we never coded a higher specificity than the note supports.\"",
      sources: [], verification: TEAM,
    },
  ],
};
