// EMR v3 — case-09's OASIS review, Plan of Care review and SDOH key.
// Fictional patient. Response labels follow the CMS OASIS-E2 Guidance Manual
// (effective 2026-04-01; a US government work); everything else is original.
//
// Resumption of care. Seeded findings (3), all around the new anticoagulant:
// M1023 (fix code: Z79.01 left off); Locator 10 (flag: new medicine not
// marked N); Locator 15 (flag: no bleeding precautions).
import type { CaseReview } from "../types";
import { oasisHead, pocFoot, pocHead } from "../reviewPages";

const OASIS_1 = "OASIS-E2 Excerpt (1 of 2)";
const OASIS_2 = "OASIS-E2 Excerpt (2 of 2)";
const POC = "Plan of Care (CMS-485 Style)";
const NO_ACTION = "No action. Move on to the next item.";
const head = { kind: "RESUMPTION OF CARE" as const, patient: "Beatrice Olenik", mrn: "DEMO-0009", date: "2027-02-22", clinician: "M. Haddad, RN", soc: "2027-02-01" };

const review: CaseReview = {
  docs: [
    {
      pageTitle: OASIS_1,
      docType: "oasis-excerpt",
      date: "2027-02-22",
      lines: [
        ...oasisHead(head, 1),
        "## M1021 / M1023 Diagnoses and symptom control",
        "Row | Diagnosis as written by the clinician | ICD-10-CM | Symptom control rating",
        "M1021 a | Type 2 diabetes mellitus with diabetic foot ulcer of the left heel | E11.621 | 2",
        "M1023 b | Diabetic foot ulcer of the left heel, limited to skin breakdown | L97.421 | 2",
        "M1023 c | New-onset atrial fibrillation | I48.91 | 2",
        "M1023 d | Long-term (current) use of insulin | Z79.4 | —",
        "M1023 e | Long-term (current) use of oral antidiabetic drugs | Z79.84 | —",
        "## M1028 Active diagnoses",
        "M1028 Active diagnoses | Checked: 2 – Diabetes mellitus (DM)",
      ],
    },
    {
      pageTitle: OASIS_2,
      docType: "oasis-excerpt",
      date: "2027-02-22",
      lines: [
        ...oasisHead(head, 2),
        "## M1311 Unhealed pressure ulcers/injuries, count at each stage",
        "Row | Count",
        "A1 Stage 2 | 0",
        "B1 Stage 3 | 0",
        "C1 Stage 4 | 0",
        "D1 Unstageable: non-removable dressing or device | 0",
        "E1 Unstageable: slough and/or eschar | 0",
        "F1 Unstageable: deep tissue injury | 0",
        "## GG0170 Mobility — ROC performance",
        "Item | Code",
        "GG0170J Walk 50 feet with two turns | 06",
        "## O0110 Special treatments, procedures and programs",
        "O0110 Special treatments, column a On admission | Checked: Z1 – None of the above",
        "## Patient interview items",
        "B1300 Health literacy | Response: 1 – Rarely",
        "D0700 Social isolation | Response: 2 – Sometimes",
        "Clinician comment (D0700): she says she sometimes feels lonely during the long afternoons at home.",
        "A1255 Transportation | Response: 1 – No",
      ],
    },
    {
      pageTitle: POC,
      docType: "poc-485",
      date: "2027-02-22",
      lines: [
        ...pocHead({ mbi: "DEMO-MBI-0009", soc: "2027-02-01", mrn: "DEMO-0009", patient: "Olenik, Beatrice, 77 Sample Way, Demo City", dob: "1951-10-26", sex: "F" }),
        "Updated at resumption of care: 2027-02-22.",
        "10. Medications (N = new, C = changed): Insulin glargine 20 units subcutaneously once daily at bedtime; Apixaban 5 mg by mouth twice daily; Metformin 500 mg by mouth twice daily with meals.",
        "11. Principal diagnosis: E11.621 Type 2 diabetes mellitus with foot ulcer.",
        "12. Surgical procedures: none.",
        "13. Other pertinent diagnoses: L97.421 Non-pressure chronic ulcer of left heel and midfoot limited to breakdown of skin; I48.91 Unspecified atrial fibrillation; Z79.4 Long term (current) use of insulin; Z79.84 Long term (current) use of oral hypoglycemic drugs; Z79.01 Long term (current) use of anticoagulants.",
        "14. DME and supplies: wound dressings per protocol; glucose meter and test strips.",
        "15. Safety measures: fall precautions.",
        "16. Nutritional requirements: no diet order received.",
        "17. Allergies: NKDA.",
        "18A. Functional limitations: none.",
        "18B. Activities permitted: up as tolerated.",
        "19. Mental status: alert, oriented.",
        "20. Prognosis: fair.",
        "21. Orders: SN 3 visits a week for 3 weeks for left heel wound care, diabetes and insulin oversight, apixaban monitoring and heart rate and rhythm checks; notify physician of unusual bruising, blood in urine or stool, or HR over 110 or under 50.",
        "22. Goals, rehab potential, discharge plans: Patient and caregiver verbalize bleeding precautions and signs to report within 1 week. Wound shows continued healing progress within 3 weeks. Rehab potential: fair. Discharge when goals are met.",
        ...pocFoot({ nurse: "M. Haddad, RN", date: "2027-02-22", physician: "Dr. Omar Siddiqui, MD", roc: true }),
      ],
    },
  ],

  oasisReview: [
    {
      itemId: "M1021",
      label: "Primary diagnosis and symptom control rating",
      shownAnswer: "E11.621, rating 2",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Row a keeps E11.621, the principal code in the final coding: the foot ulcer is still the focus of care at ROC. The symptom control rating is the clinician's judgment; the coder flags it only when the chart clearly contradicts it.",
      source: "OASIS-E2 Guidance Manual, M1021, pp. 175–178; ICD-10-CM Official Guidelines I.A.15",
      evidence: [
        { page: OASIS_1, quote: "M1021 a | Type 2 diabetes mellitus with diabetic foot ulcer of the left heel | E11.621 | 2" },
        { page: "Hospital Discharge Summary", quote: "Type 2 diabetes mellitus with diabetic foot ulcer of the left heel, on long-term insulin, unchanged during this stay." },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["E11.621"],
    },
    {
      itemId: "M1023",
      label: "Other diagnoses and symptom control ratings",
      shownAnswer: "L97.421; I48.91; Z79.4; Z79.84",
      status: "inconsistent",
      correctAction: "fix code",
      whyPlain: "The final coding has five secondary codes, and M1023 shows four. Z79.01 is left off, although apixaban was started this stay and nursing now monitors it.",
      source: "OASIS-E2 Guidance Manual, M1023, pp. 175–178; ICD-10-CM Official Guidelines I.C.21.c.3",
      evidence: [
        { page: OASIS_1, quote: "M1023 e | Long-term (current) use of oral antidiabetic drugs | Z79.84 | —" },
        { page: "Medication Profile", quote: "Apixaban 5 mg by mouth twice daily (newly started this hospitalization)" },
      ],
      nextStep: "Add Z79.01 to M1023 row f, with no symptom control rating, so it matches the final coding and Locator 13. Codes are the coder's work, so no clinician note is needed.",
      keyResponses: ["L97.421", "I48.91", "Z79.4", "Z79.84", "Z79.01"],
    },
    {
      itemId: "M1028",
      label: "Active diagnoses: 1 PVD or PAD, 2 Diabetes mellitus (DM), 3 None of the above",
      shownAnswer: "2 – Diabetes mellitus (DM)",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Diabetes is documented and coded, and no page documents peripheral vascular or arterial disease. A diabetic foot ulcer alone does not make response 1, so 2 is right.",
      source: "OASIS-E2 Guidance Manual, M1028, pp. 178–180",
      evidence: [{ page: OASIS_1, quote: "M1028 Active diagnoses | Checked: 2 – Diabetes mellitus (DM)" }],
      nextStep: NO_ACTION,
      keyResponses: ["2"],
    },
    {
      itemId: "M1311",
      label: "Unhealed pressure ulcers/injuries at each stage (Stage 2, 3, 4, unstageable rows)",
      shownAnswer: "0 in every row",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Her heel wound is a diabetic ulcer, not a pressure ulcer, and M1311 counts pressure ulcers and injuries only. Every row stays 0.",
      source: "OASIS-E2 Guidance Manual, M1311, pp. 207–210",
      evidence: [
        { page: "History & Physical", quote: "Left heel wound reassessed: unchanged from pre-hospitalization description, limited to skin breakdown" },
        { page: OASIS_2, quote: "A1 Stage 2 | 0" },
      ],
      nextStep: NO_ACTION,
      keyResponses: [],
    },
    {
      itemId: "GG0170J",
      label: "Walk 50 feet with two turns — ROC performance (06 independent … 01 dependent)",
      shownAnswer: "06 – Independent",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The ROC History & Physical says she walks independently at baseline, with no new decline from the hospital stay. 06 fits.",
      source: "OASIS-E2 Guidance Manual, GG0170J, p. 163; coding scale pp. 146–147",
      evidence: [
        { page: "History & Physical", quote: "Functional status: ambulates independently at baseline, no new functional decline noted from this hospitalization." },
        { page: OASIS_2, quote: "GG0170J Walk 50 feet with two turns | 06" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "O0110",
      label: "Special treatments, procedures and programs on admission",
      shownAnswer: "Z1 – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Apixaban is a tablet. O0110 lists anticoagulation only under IV medications, so an oral anticoagulant does not count, and Z1 is right.",
      source: "OASIS-E2 Guidance Manual, O0110, pp. 243–246",
      evidence: [
        { page: "Medication Profile", quote: "Apixaban 5 mg by mouth twice daily" },
        { page: OASIS_2, quote: "O0110 Special treatments, column a On admission | Checked: Z1 – None of the above" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["Z1"],
    },
  ],

  pocReview: [
    {
      itemId: "10",
      label: "Medications (N = new, C = changed)",
      shownAnswer: "Three medicines; none marked N or C",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "The Medication Profile records apixaban as newly started this hospitalization. Locator 10 lists it without the N mark, so the updated plan does not show what changed at ROC.",
      source: "42 CFR 484.60(a)(2)(x)",
      evidence: [
        { page: POC, quote: "Apixaban 5 mg by mouth twice daily;" },
        { page: "Medication Profile", quote: "Apixaban 5 mg by mouth twice daily (newly started this hospitalization)" },
      ],
      nextStep: "Send M. Haddad, RN: \"Locator 10 lists apixaban 5 mg twice daily without a new or changed mark. The Medication Profile says it was newly started this hospitalization. Please review the marks on Locator 10.\"",
    },
    {
      itemId: "11",
      label: "Principal diagnosis",
      shownAnswer: "E11.621",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 11 shows E11.621, the same principal code as the final coding and M1021.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines I.A.15",
      evidence: [{ page: POC, quote: "11. Principal diagnosis: E11.621" }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "13",
      label: "Other pertinent diagnoses",
      shownAnswer: "L97.421; I48.91; Z79.4; Z79.84; Z79.01",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 13 lists all five secondary codes in the final coding order, including Z79.01. Here the Plan of Care is right and M1023 is not.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines I.C.21.c.3",
      evidence: [{ page: POC, quote: "Z79.01 Long term (current) use of anticoagulants." }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "15",
      label: "Safety measures",
      shownAnswer: "Fall precautions",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "The physician orders add bleeding precautions for the new apixaban. Locator 15 lists only fall precautions, so the anticoagulant safety measures are left off.",
      source: "42 CFR 484.60(a)(2)(xi)",
      evidence: [
        { page: POC, quote: "15. Safety measures: fall precautions." },
        { page: "Physician Orders", quote: "including teaching on bleeding precautions and signs of bleeding to report" },
      ],
      nextStep: "Send M. Haddad, RN: \"Locator 15 lists fall precautions. The ROC orders add bleeding precautions for the newly started apixaban. Please review Locator 15 against the orders.\"",
    },
    {
      itemId: "19",
      label: "Mental status",
      shownAnswer: "Alert, oriented",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The ROC visit note says she is alert and oriented.",
      source: "42 CFR 484.60(a)(2)(ii)",
      evidence: [
        { page: "SOC Visit Note", quote: "Patient alert, oriented, cooperative, son present during visit." },
        { page: POC, quote: "19. Mental status: alert, oriented." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "21",
      label: "Orders: disciplines, frequency, treatments",
      shownAnswer: "SN 3 a week × 3 weeks; wound, diabetes, apixaban and rhythm checks",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 21 matches the ROC orders: nursing three times a week for 3 weeks, with the same call parameters for bleeding and heart rate.",
      source: "42 CFR 484.60(a)(2)(iv)",
      evidence: [
        { page: "Physician Orders", quote: "Skilled nursing: three times weekly for 3 weeks, then reassess." },
        { page: POC, quote: "21. Orders: SN 3 visits a week for 3 weeks" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "22",
      label: "Goals, rehab potential, discharge plans",
      shownAnswer: "Bleeding precautions in 1 week; wound progress in 3 weeks",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Both goals come from the ROC physician orders, and each names a result and a time frame.",
      source: "42 CFR 484.60(a)(2)(xiv)",
      evidence: [
        { page: "Physician Orders", quote: "Goals: patient and caregiver verbalize bleeding precautions and signs to report within 1 week." },
        { page: POC, quote: "Patient and caregiver verbalize bleeding precautions and signs to report within 1 week." },
      ],
      nextStep: NO_ACTION,
    },
  ],

  sdohAnswer: [],
  sdohNotCoded: [
    {
      fromItem: "D0700",
      response: "2 – Sometimes",
      wouldBeCode: "Z60.4",
      reason: "D0700 is 2 (Sometimes), a positive screen, but the comment documents loneliness only ('sometimes feels lonely during the long afternoons'), not social isolation. The FY 2027 Index sends Loneliness to R45.89, a symptom code that needs the provider's documentation, so don't code it from OASIS: flag it to the clinician. Z60.4 is for documented social isolation.",
    },
    {
      fromItem: "B1300",
      response: "1 – Rarely",
      wouldBeCode: "Z55.6",
      reason: "B1300 is 1 (Rarely). Only answers 2, 3 or 4 screen positive, so no code.",
    },
    {
      fromItem: "A1255",
      response: "1 – No",
      wouldBeCode: "Z59.82",
      reason: "A1255 is 1 (No). Careful: in A1255, 0 means Yes and 1 means No.",
    },
  ],

  learningPoints: [
    "A new anticoagulant touches four places: Z79.01 in the coding and M1023, the N mark in Locator 10, and bleeding precautions in Locator 15.",
    "O0110 counts anticoagulation only as an IV medication; an oral anticoagulant leaves O0110 at Z1.",
    "At ROC the whole plan is checked again: an item that was right at SOC can be wrong once the hospital stay adds a medicine.",
  ],

  reviewedBy: "pending",
};

export default review;
