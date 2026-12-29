// PREP17 — "Your doubts answered" (8 items).
import type { PrepSection } from "../types";
import { guideline, REVIEWED, sourceChecked } from "./common";
import { AAPC_CPC, AAPC_CRC, AHIMA_CCS, CMS_RA, GUIDELINES, PFS_2027, READ_ON, RA_2024, RATE_ANNOUNCEMENT, CMS_MAPPING_2027 } from "./sources";

export const doubts: PrepSection = {
  slug: "doubts",
  title: "Your doubts answered",
  intro: "What people moving into risk adjustment or E/M coding ask first. Answer each aloud before you open it.",
  items: [
    {
      id: "w01", type: "qa", level: "Basic", tags: ["roles"],
      title: "Is risk adjustment coding the same as billing coding?",
      answer: "No. **Billing (fee-for-service) coding** turns one visit into a claim: the CPT/HCPCS codes for what was done and the ICD-10-CM codes for why. **Risk adjustment coding** reads the year's records to capture every chronic condition that is **documented and supported**, because those diagnoses predict next year's cost and set the plan's payment. Same ICD-10-CM rules; a different purpose, a different review (whole year, many encounters) and different audits.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "w02", type: "qa", level: "Basic", tags: ["roles", "credentials"],
      title: "Which credential do I need: CRC, CPC or CCS?",
      answer: "- **CRC** (AAPC, Certified Risk Adjustment Coder): the one most risk adjustment job posts ask for.\n- **CPC** (AAPC, Certified Professional Coder): professional (physician) coding, including E/M — common for E/M auditor roles.\n- **CCS** (AHIMA): mostly hospital/facility coding.\n\nWhat the pages said when we read them on " + READ_ON + ": AAPC says the CRC and CPC exams can be taken online with a live remote proctor or at a testing centre, prices \"starting at $425\", and the credential is kept by keeping an annual AAPC membership. AHIMA says the CCS has 107 questions (97 scored, 10 pretest), four hours, a passing score of 300, and that candidates bring their code books. Number of questions and time for CRC/CPC were not on the AAPC pages: check the current handbook.",
      sources: [AAPC_CRC, AAPC_CPC, AHIMA_CCS], volatile: { lastChecked: READ_ON },
      verification: sourceChecked(`Read against the AAPC CRC and CPC pages and the AHIMA CCS page on ${READ_ON}. Exam length for CRC/CPC was not stated on those pages.`),
    },
    {
      id: "w03", type: "qa", level: "Basic", tags: ["hcc"],
      title: "What is an HCC, in one breath?",
      answer: "A **Hierarchical Condition Category** is a group of ICD-10-CM codes for conditions with similar expected cost. The model maps each code to at most a few categories, keeps only the most severe category in a related family (the **hierarchy**), and adds up their weights with demographic factors into a **risk score** (RAF). Many ICD-10-CM codes map to no payment HCC at all.",
      sources: [CMS_RA], verification: REVIEWED,
    },
    {
      id: "w04", type: "qa", level: "Basic", tags: ["hcc", "v28"],
      title: "What do V24 and V28 mean?",
      answer: "They are **versions** of the CMS-HCC model used for Medicare Advantage. V24 was the older version; V28 is the 2024 CMS-HCC model, phased in over three years from CY 2024 (2024: 33% V28 + 67% the 2020 model). V28 **increased** the payment HCCs from 86 to 115 but removed many codes from the model (for example protein-calorie malnutrition, unspecified angina and mild depression codes). For **payment year 2027** non-PACE scores use V28 alone — see [V28 and PY2027](/prep/hcc-em/v28-py2027).",
      sources: [RA_2024, RATE_ANNOUNCEMENT, CMS_MAPPING_2027], volatile: { lastChecked: READ_ON },
      verification: sourceChecked(`Phase-in (33%/67% in CY 2024) and "increased from 86 to 115" read in the CY 2024 Rate Announcement; PY2027 model from the CY 2027 Rate Announcement; the example codes (E43, E44.0, E44.1, E46, I20.9, F33.0) have no V28 payment HCC in the CMS 2027 mapping. Read ${READ_ON}.`),
    },
    {
      id: "w05", type: "qa", level: "Basic", tags: ["documentation"],
      title: "Can I code a diagnosis from the problem list?",
      answer: "**No.** A problem list is a running list, often out of date. A condition counts only when the provider documents it **in that encounter** with support — monitoring, evaluation, assessment or treatment (MEAT). The FY 2027 Guidelines also tell you to code conditions that coexist **and** affect the care at the visit, and not to code conditions that no longer exist (Section IV.J).",
      sources: [GUIDELINES], verification: guideline("Section IV.J (code all documented conditions that coexist)"),
    },
    {
      id: "w06", type: "qa", level: "Basic", tags: ["documentation", "outpatient"],
      title: "\"Probable\" COPD — do I code it?",
      answer: "**Not in an outpatient or office setting.** For outpatient services, do not code diagnoses written as \"probable\", \"suspected\", \"questionable\", \"rule out\" or \"working diagnosis\"; code to the highest certainty known — the symptoms or findings (FY 2027 Guidelines, Section IV.H). The inpatient rule is different (Section II.H / III.C), which is why the setting matters.",
      sources: [GUIDELINES], verification: guideline("Section IV.H (uncertain diagnosis, outpatient) and Section II.H"),
    },
    {
      id: "w07", type: "qa", level: "Basic", tags: ["e/m"],
      title: "What is MDM, and why do people say \"2 of 3\"?",
      answer: "**Medical decision making** has three elements: the problems addressed, the data reviewed and analysed, and the risk of the management chosen. Each is judged at a level (straightforward, low, moderate, high). The visit's MDM is the highest level that **two of the three** elements reach. Office visits can also be levelled by **total time on the date** instead. Details in [E/M foundations](/prep/hcc-em/em-foundations).",
      sources: [], verification: REVIEWED,
    },
    {
      id: "w08", type: "qa", level: "Basic", tags: ["e/m", "2027"],
      title: "What changed for E/M on 1 January 2027?",
      answer: "The biggest Medicare change: the **G2211** add-on code (visit complexity for ongoing care) is **replaced by modifier B1**, paid as 16% of the E/M visit's total RVUs, and a new **modifier B2** (32%) applies to such care in an ACO. Both are only for office/outpatient and home or residence E/M visits. Medicare also cuts payment by 20% for the lower-valued services when an office visit and a 0-day global procedure are done the same day by the same practitioner. See [E/M in practice](/prep/hcc-em/em-practice).",
      sources: [PFS_2027], volatile: { lastChecked: READ_ON },
      verification: sourceChecked(`Read against the CY 2027 PFS final rule (91 FR 70992, FR doc 2026-22743) on ${READ_ON}: the MOD1/B1 and MOD2/B2 sections and the 0-day global same-day policy.`),
    },
  ],
};
