// Home Health — "Coding rules you use every day" (15 rules + query format).
// Converted from docs/source-material/prep-workbooks/home-health/build/
// content_hh.py (RULES), 2026-12-19; this file is now the source. Every
// guideline reference was re-read in the FY 2027 Official Guidelines PDF
// (CDC/NCHS) on 2026-12-19. Changes from the source:
// - r06: the source said temporary insulin "is still Z79.4". FY 2027
//   I.C.4.a.3 says the opposite: Z79.4 is NOT assigned when insulin is given
//   temporarily to bring a type 2 patient's blood sugar under control.
// - r03: worded from the I.C.21.c.7 example (osteoarthritis → Z47.1;
//   fracture → injury code with 7th character D).
// - r12: home health is not one of the settings where "probable" is coded as
//   if it exists (II.H and III.C apply only to inpatient admissions to
//   short-term, acute, long-term care and psychiatric hospitals).
// - r14: SDOH self-report must be signed off by a clinician or provider, and
//   the OASIS answer is a screen (one rule with EMR v3, sdohRules.ts).
// - r08/r11: the "use additional code" / "code first" notes cited from the
//   FY 2027 tabular (data/icd10cm/fy2027-instructional-notes.json).
// - An example added where a rule had none (Phase 6 writing rule).
import type { PrepSection } from "../types";
import { authorReviewed, CMS_HH_PPS, CMS_OASIS, GUIDELINES_FY27, ICD_FILES_FY27, needsCms, sourceChecked } from "./sources";

const G = (refs: string) => sourceChecked(`Read against the FY 2027 ICD-10-CM Official Guidelines, ${refs}; codes checked against the FY 2027 code files by check:prep.`);

export const codingRules: PrepSection = {
  slug: "coding-rules",
  title: "Coding rules you use every day",
  intro: "The 15 coding rules that cause most QA errors in home health, each with an example and the guideline it comes from, plus the format of a compliant query.",
  countLabel: "15 rules + query format",
  items: [
    {
      id: "r01", type: "note", level: "Basic", tags: ["rules", "primary-diagnosis"],
      title: "Primary diagnosis = focus of care",
      body: [
        { md: "The primary diagnosis (M1021) is the condition **chiefly responsible for the home health services** in this plan of care. It is not automatically the hospital's principal diagnosis." },
        { md: "**Example:** admitted for pneumonia, now home for heart failure teaching and daily weights → the heart failure code is primary, not the pneumonia." },
      ],
      sources: [CMS_OASIS],
      verification: needsCms("The \"focus of care\" wording is from the OASIS-E2 Guidance Manual (M1021 guidance)."),
    },
    {
      id: "r02", type: "note", level: "Basic", tags: ["rules", "aftercare", "injury"],
      title: "Acute vs aftercare: injuries keep their injury code with 7th character D",
      body: [
        { md: "Aftercare of an injury uses the **injury code with 7th character D** (subsequent encounter), not an aftercare Z code (I.C.19.a, I.C.21.c.7)." },
        { md: "**Example:** healing displaced midcervical fracture of the right femoral neck after surgery → S72.031D, not Z47.89." },
      ],
      sources: [GUIDELINES_FY27],
      verification: G("I.C.19.a and I.C.21.c.7"),
    },
    {
      id: "r03", type: "note", level: "Intermediate", tags: ["rules", "aftercare", "joint-replacement"],
      title: "Joint replacement: arthritis vs fracture",
      body: [
        { md: "Elective replacement for arthritis → **Z47.1** first, plus the Z96.6- code for the joint. Replacement done because of a **fracture** → the fracture code with **D** first (plus Z96.6-), not Z47.1." },
        { md: "**Example (from guideline I.C.21.c.7):** hip replacement for osteoarthritis → Z47.1. Hip replacement for a right intertrochanteric fracture → S72.141D." },
      ],
      sources: [GUIDELINES_FY27],
      verification: G("I.C.21.c.7 (aftercare, with its hip examples)"),
    },
    {
      id: "r04", type: "note", level: "Intermediate", tags: ["rules", "hypertension"],
      title: "Hypertension: the presumed links",
      body: [
        { md: "Hypertension + heart failure → **I11.0**; hypertension + CKD → **I12.-**; all three → **I13.-**. Add the codes for the heart failure type (**I50.-**) and the CKD stage (**N18.-**). The link is presumed unless the provider documents another cause (I.C.9.a)." },
        { md: "**Example:** HTN, chronic diastolic HF and CKD 3a → I13.0, I50.32, N18.31." },
      ],
      sources: [GUIDELINES_FY27, ICD_FILES_FY27],
      verification: G("I.C.9.a (and a.3 for I13), plus the I13.0 \"use additional code\" notes"),
    },
    {
      id: "r05", type: "note", level: "Intermediate", tags: ["rules", "diabetes"],
      title: "Diabetes \"with\": presumed linked",
      body: [
        { md: "Conditions listed under **\"with\"** in the Index (e.g. CKD under diabetes) are presumed linked unless the documentation clearly says they are unrelated (I.A.15)." },
        { md: "**Example:** type 2 diabetes and CKD stage 3b → E11.22 + N18.32 (E11.22 says: use an additional code for the CKD stage)." },
      ],
      sources: [GUIDELINES_FY27, ICD_FILES_FY27],
      verification: G("I.A.15, plus the E11.22 \"use additional code\" note"),
    },
    {
      id: "r06", type: "note", level: "Intermediate", tags: ["rules", "diabetes", "z79"],
      title: "Insulin and oral drugs: Z79.4 and Z79.84",
      body: [
        { md: "Insulin → **Z79.4**; oral hypoglycemic → **Z79.84**. If the patient takes both, assign **both** (I.C.4.a.3)." },
        { md: "**But:** do **not** assign Z79.4 when insulin is given only **temporarily** to bring a type 2 patient's blood sugar under control during an encounter (I.C.4.a.3)." },
        { md: "**Example:** type 2 diabetes on glargine and metformin → Z79.4 + Z79.84." },
      ],
      sources: [GUIDELINES_FY27],
      verification: G("I.C.4.a.3"),
    },
    {
      id: "r07", type: "note", level: "Intermediate", tags: ["rules", "wounds", "pressure-ulcer"],
      title: "Pressure ulcers are not diabetic ulcers",
      body: [
        { md: "A pressure ulcer → **L89.-** by site and stage. Don't use E11.622 for a pressure ulcer: its \"use additional code\" note points to the L97/L98 ulcer codes, not L89. Code a **healing** ulcer at its documented stage (I.C.12.a.5). The stage may come from a nurse's or wound clinician's documentation (I.B.14)." },
        { md: "**Example:** stage 3 sacral pressure ulcer in a diabetic patient → L89.153 (+ E11.9 if no diabetic complication is documented)." },
      ],
      sources: [GUIDELINES_FY27, ICD_FILES_FY27],
      verification: G("I.C.12.a.5 and I.B.14, plus the E11.622 \"use additional code\" note"),
    },
    {
      id: "r08", type: "note", level: "Intermediate", tags: ["rules", "wounds", "ulcer"],
      title: "Chronic ulcers need an L97.- code for site and depth",
      body: [
        { md: "Venous and diabetic chronic leg ulcers need an **L97.-** code for site and depth. I87.31- says: use an additional code for the ulcer (L97.-); L97 says: code first the underlying condition. So the cause comes first." },
        { md: "**Example:** chronic venous hypertension with a right calf ulcer, fat layer exposed → I87.311, then L97.212." },
      ],
      sources: [ICD_FILES_FY27],
      verification: sourceChecked("Read against the FY 2027 tabular notes for I87.31-, I87.311 and L97 (data/icd10cm/fy2027-instructional-notes.json)."),
    },
    {
      id: "r09", type: "note", level: "Intermediate", tags: ["rules", "stroke"],
      title: "Stroke after discharge = sequela (I69.-)",
      body: [
        { md: "Deficits that remain after a stroke are **sequelae**: code **I69.-**, not the acute I63.- code (I.C.9.d.1). No neurologic deficit → don't use I69; use **Z86.73** (personal history of TIA and cerebral infarction without residual deficits) (I.C.9.d.3)." },
        { md: "**Example:** right hemiparesis 6 weeks after a left MCA infarct → I69.351 (or I69.353 when the right side is documented as non-dominant)." },
      ],
      sources: [GUIDELINES_FY27],
      verification: G("I.C.9.d.1 and I.C.9.d.3"),
    },
    {
      id: "r10", type: "note", level: "Intermediate", tags: ["rules", "stroke", "dominance"],
      title: "Dominant side: the default",
      body: [
        { md: "If the affected side is documented but dominance is not: **right side = dominant**, **left side = non-dominant**, **ambidextrous = dominant** (I.C.6.a). If dominance **is** documented, use it." },
        { md: "**Trap:** I69.352 is the **left dominant** side; right **non-dominant** is **I69.353**." },
      ],
      sources: [GUIDELINES_FY27],
      verification: G("I.C.6.a"),
    },
    {
      id: "r11", type: "note", level: "Advanced", tags: ["rules", "manifestation"],
      title: "Etiology / manifestation: the manifestation is never first",
      body: [
        { md: "\"In diseases classified elsewhere\" codes are **never** used as the first-listed or principal diagnosis. They follow the underlying condition (I.A.13)." },
        { md: "**Example:** dementia due to another disease → the underlying disease first, then F02.-." },
      ],
      sources: [GUIDELINES_FY27],
      verification: G("I.A.13"),
    },
    {
      id: "r12", type: "note", level: "Advanced", tags: ["rules", "uncertain-diagnosis"],
      title: "Uncertain diagnoses are not coded in home health",
      body: [
        { md: "\"Probable\", \"suspected\" and \"rule out\" are coded as if they exist **only** for inpatient admissions to short-term, acute, long-term care and psychiatric hospitals (II.H, III.C). Home health is not one of them: code the documented signs and symptoms, the same approach as the outpatient rule (IV.H), or query." },
        { md: "**Example:** \"probable pneumonia\" with cough and fever → code the cough and fever, or query; not J18.9." },
      ],
      sources: [GUIDELINES_FY27],
      verification: G("II.H, III.C and IV.H"),
    },
    {
      id: "r13", type: "note", level: "Basic", tags: ["rules", "status-codes"],
      title: "Status and dependency codes that affect care",
      body: [
        { md: "Oxygen **Z99.81**, anticoagulant **Z79.01**, dialysis **Z99.2**, history of falling **Z91.81**: code them when documented and relevant. Z79 also covers a drug taken for an extended period as prevention, such as DVT prevention (I.C.21.c.3). Z91.81 is for a patient who has fallen before and is at risk of falling again (I.C.18.d)." },
        { md: "**Example:** discharged on 2 L continuous oxygen → Z99.81." },
      ],
      sources: [GUIDELINES_FY27],
      verification: G("I.C.21.c.3 (Z79) and I.C.18.d (Z91.81)"),
    },
    {
      id: "r14", type: "note", level: "Intermediate", tags: ["rules", "sdoh"],
      title: "SDOH Z codes: who may document them",
      body: [
        { md: "SDOH codes (Z55–Z65) may be based on documentation by clinicians other than the provider (nurses, therapists, social workers), and on the patient's self-report **when a clinician or provider signs it off** into the record (I.B.14, I.C.21.c.17). An OASIS answer is a **screen**: the code follows what the record documents. In home health, use them as additional codes; they are not an acceptable PDGM primary diagnosis (needs verification — recheck against the current CMS PDGM diagnosis list)." },
        { md: "**Example:** B1300 = 3 (often needs help) and the RN notes \"daughter reads all his discharge papers to him\" → Z55.6." },
      ],
      sources: [GUIDELINES_FY27, CMS_HH_PPS],
      verification: needsCms("Who may document SDOH was read against I.B.14 and I.C.21.c.17 (FY 2027). That SDOH codes are not an acceptable PDGM primary diagnosis rests on the CMS PDGM diagnosis grouping."),
    },
    {
      id: "r15", type: "note", level: "Advanced", tags: ["rules", "documentation"],
      title: "Never code a diagnosis from OASIS alone, a lab value or an EF number",
      body: [
        { md: "A diagnosis must be documented by the patient's **provider** (doctor or allowed practitioner). The few exceptions (BMI, pressure ulcer stage, ulcer depth, SDOH, laterality and a few more) are listed in I.B.14; the diagnosis itself still needs the provider. If it isn't documented, query." },
        { md: "**Example:** EF 30% on an echo but no heart failure type documented → query; don't code systolic HF from the number." },
      ],
      sources: [GUIDELINES_FY27],
      verification: G("I.B.14"),
    },
    {
      id: "query-format", type: "note", level: "Intermediate", tags: ["rules", "query"],
      title: "Compliant query: the format",
      body: [
        {
          md: [
            "- **Non-leading**: show the facts; don't suggest the answer and don't mention payment.",
            "- **Quote** the conflicting documentation, with dates and authors.",
            "- **Multiple choice** is allowed when it includes the clinically reasonable options plus \"other\" and \"unable to determine\".",
          ].join("\n"),
        },
      ],
      sources: [],
      verification: authorReviewed("Query practice as taught in the source workbook (AHIMA/ACDIS query practice brief, not re-read here)."),
    },
  ],
};
