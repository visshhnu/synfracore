// Home Health — "OASIS review" (OASIS in one page, sections, OASIS-E2
// changes, PDGM in one page, golden rules). Converted from
// docs/source-material/prep-workbooks/home-health/build/content_hh.py
// (OASIS), 2026-12-19; this file is now the source. Changes from the source:
// - Time points: worded as 42 CFR 484.55 says (RN initial visit; ROC after a
//   hospital admission of 24 hours or more for any reason other than
//   diagnostic tests).
// - Sections table: SDOH items screen, the code follows the documentation
//   (one rule with EMR v3, lib/emr-practice/sdohRules.ts).
// - PDGM: the 30-day unit and the LUPA rule now cite 42 CFR 484.205 and
//   484.230; the case-mix factors stay needs-verification (CMS).
import type { PrepSection } from "../types";
import { authorReviewed, CFR_484_205, CFR_484_230, CFR_484_55, CHECKED, CMS_HAVEN, CMS_HH_PPS, CMS_OASIS, CMS_OASIS_E2_CHANGES, E2_CHECKED, needsCms, sourceChecked } from "./sources";

export const oasis: PrepSection = {
  slug: "oasis",
  title: "OASIS review",
  intro: "OASIS in one page: when it is collected, the sections a coder must know, what changed in OASIS-E2, PDGM in one page, and the golden rules of OASIS review.",
  items: [
    {
      id: "oasis-what", type: "note", level: "Basic", tags: ["oasis"],
      title: "What OASIS is, and which version",
      body: [
        { md: "**OASIS** (Outcome and Assessment Information Set) is the standard assessment that Medicare-certified home health agencies collect on adult skilled patients. The current version is **OASIS-E2, effective 1 April 2026**. Which version applies depends on **M0090**, the date the assessment was completed (needs verification)." },
      ],
      sources: [CMS_OASIS_E2_CHANGES, CMS_HAVEN, CMS_OASIS],
      volatile: { lastChecked: CHECKED },
      verification: sourceChecked(`${E2_CHECKED} The M0090 sentence is from the source workbook and not yet checked.`),
    },
    {
      id: "oasis-time-points", type: "note", level: "Basic", tags: ["oasis", "time-points"],
      title: "OASIS time points (M0100)",
      body: [
        {
          table: {
            columns: ["Time point (M0100)", "When (42 CFR 484.55)"],
            rows: [
              ["Start of Care (SOC)", "A registered nurse makes the initial assessment visit within 48 hours of referral or of the patient's return home, or on the start-of-care date the doctor or allowed practitioner ordered. The comprehensive assessment is finished no later than **5 calendar days** after SOC."],
              ["Resumption of Care (ROC)", "Within **48 hours** of the patient's return home from a hospital admission of **24 hours or more** (for any reason other than diagnostic tests), or on the ordered resumption date."],
              ["Recertification (follow-up)", "The **last 5 days of every 60 days**, counted from the SOC date (days 56–60)."],
              ["Other follow-up", "A major decline or improvement in the patient's condition."],
              ["Transfer / Death at home / Discharge", "At the event: transfer to an inpatient facility, death at home, or discharge."],
            ],
          },
        },
        { md: "When therapy is the only service ordered, a therapist may do the initial and comprehensive assessments (484.55(a)(2) and (b)(3))." },
      ],
      sources: [CFR_484_55],
      verification: sourceChecked("Read against 42 CFR 484.55(a), (b) and (d), 2024 CFR edition. The transfer and death-at-home time points are OASIS data-collection points from the CMS manual."),
    },
    {
      id: "oasis-sections", type: "note", level: "Intermediate", tags: ["oasis", "sections", "sdoh"],
      title: "Sections a coder must know",
      body: [
        {
          table: {
            columns: ["Section", "Examples", "Why the coder cares"],
            rows: [
              ["A – Administrative", "M0100 reason for assessment, A1110 language, A1255 transportation (new in E2)", "Right time point; SDOH items"],
              ["B – Hearing, speech, vision", "B0200, B1000, B1300 health literacy", "B1300 is a screen. Z55.6 only when the record documents the problem."],
              ["C – Cognitive patterns", "C0100–C0500 BIMS, C1310 delirium", "Must agree with dementia / cognitive diagnoses"],
              ["D – Mood", "D0150 PHQ, D0700 social isolation", "Depression codes need a provider diagnosis, not just a PHQ score"],
              ["GG – Functional abilities", "GG0130 self-care, GG0170 mobility", "Quality measures; must be consistent with M1800–M1860"],
              ["J – Health conditions", "J0510–J0530 pain, J1800/J1900 falls (J1800 is collected at transfer and discharge, not at SOC (needs verification — recheck against the OASIS-E2 Guidance Manual)), M1400 dyspnea", "Z91.81 history of falling only when the record documents the falls, never from an OASIS answer alone (r15)"],
              ["K – Swallowing / nutrition", "K0520 nutritional approaches (tube feeding, therapeutic diet)", "Must match dysphagia codes and the POC diet orders"],
              ["M – Diagnoses, skin, ADLs", "M1021 primary, M1023 other diagnoses, M1028 active diagnoses (PVD/PAD, diabetes), M1033 risk of hospitalization, M1311 pressure ulcers, M1800–M1860 ADLs", "The coder's main section; the PDGM functional score uses M1800–M1860 + M1033"],
              ["N – Medications", "N0415 high-risk drug classes", "Anticoagulant / insulin / hypoglycemic → the Z79.- codes must match"],
              ["O – Special treatments", "O0110 (oxygen, IV, dialysis, wound care…)", "Oxygen → Z99.81; dialysis → Z99.2; must agree with the POC orders"],
            ],
          },
        },
      ],
      sources: [CMS_OASIS],
      volatile: { lastChecked: CHECKED },
      verification: needsCms("Item numbers and names are from the source workbook (OASIS-E2 item set); every ICD-10-CM code here is checked against the FY 2027 code files by check:prep."),
    },
    {
      id: "oasis-e2-changes", type: "note", level: "Intermediate", tags: ["oasis", "oasis-e2"],
      title: "What changed in OASIS-E2 (1 April 2026)",
      body: [
        {
          md: [
            "- A1250 Transportation removed; **A1255 Transportation** added (SOC/ROC). (Source-checked 2026-12-19.)",
            "- B0200 Hearing, B1000 Vision and A1110 Language added at ROC.",
            "- M0069 Gender replaced by **A0810 Sex** at SOC.",
            "- O0350 COVID-19 vaccination removed.",
            "- J1900 Number of falls: response wording updated.",
          ].join("\n"),
        },
      ],
      sources: [CMS_OASIS_E2_CHANGES, CMS_OASIS],
      volatile: { lastChecked: CHECKED },
      verification: needsCms(`${E2_CHECKED} The other changes in this list are from the source workbook.`),
    },
    {
      id: "pdgm-one-page", type: "note", level: "Intermediate", tags: ["pdgm", "payment"],
      title: "PDGM in one page",
      body: [
        {
          md: [
            "- **Payment unit: a 30-day period** (42 CFR 484.205(b)(2), for periods from 1 January 2020). The certification period is still 60 days.",
            "- **Five factors**: admission source (community / institutional); timing (early = the first 30-day period, late = later ones); **clinical group** from the primary diagnosis (12 groups, such as MMTA, Neuro rehab, Wounds, Musculoskeletal rehab); **functional impairment level** (low / medium / high, from M1800–M1860 and M1033 points); and **comorbidity adjustment** (none / low / high, from secondary diagnoses).",
            "- Some codes are **not acceptable as primary** (most symptom R-codes, manifestation codes, many Z codes): the claim is returned. Points and thresholds change every year in the CMS final rule. Don't memorise numbers; know the logic.",
            "- **LUPA** (low-utilization payment adjustment): if a 30-day period has fewer visits than the threshold for its payment group, the agency is paid per visit instead. The threshold is the 10th percentile of visits for that group, with a minimum of 2 (42 CFR 484.230(b)).",
          ].join("\n"),
        },
      ],
      sources: [CFR_484_205, CFR_484_230, CMS_HH_PPS],
      volatile: { lastChecked: CHECKED },
      verification: needsCms("The 30-day unit (484.205(b)(2)) and the LUPA threshold rule (484.230(b)) were read on govinfo. The five case-mix factors, the 12 clinical groups and the not-acceptable-primary rule come from the CMS PDGM pages and final rules."),
    },
    {
      id: "oasis-golden-rules", type: "note", level: "Basic", tags: ["oasis", "review"],
      title: "Golden rules for OASIS review",
      body: [
        {
          md: [
            "1. The coder **never changes the clinician's assessment answers**. Send the finding; the assessing clinician decides and corrects.",
            "2. Check consistency, not just completeness: diagnosis ↔ meds ↔ M1028 ↔ N0415 ↔ O0110 ↔ wound items ↔ POC.",
            "3. ADL items (M1800–M1860) describe **ability** on the day of assessment, not willingness or what the patient actually did.",
            "4. Write the finding so a nurse can act on it in 30 seconds: the item, what it says, what the notes say, and your question.",
          ].join("\n"),
        },
      ],
      sources: [],
      verification: authorReviewed("Review practice; no changing facts."),
    },
  ],
};
