// EMR v3 — case-04's OASIS review, Plan of Care review and SDOH key.
// Fictional patient. Response labels follow the CMS OASIS-E2 Guidance Manual
// (effective 2026-04-01; a US government work); everything else is original.
//
// This is the case with ZERO OASIS findings: every OASIS item is consistent
// on purpose. Seeded findings (2): Locator 10 (dose differs from the
// Medication Profile) and Locator 14 (compression system left off), both
// flag to clinician.
import type { CaseReview } from "../types";
import { oasisHead, pocFoot, pocHead } from "../reviewPages";

const OASIS_1 = "OASIS-E2 Excerpt (1 of 2)";
const OASIS_2 = "OASIS-E2 Excerpt (2 of 2)";
const POC = "Plan of Care (CMS-485 Style)";
const NO_ACTION = "No action. Move on to the next item.";
const head = { kind: "START OF CARE" as const, patient: "Gerald Thompson", mrn: "DEMO-0004", date: "2027-01-23", clinician: "T. Nguyen, RN" };

const review: CaseReview = {
  docs: [
    {
      pageTitle: OASIS_1,
      docType: "oasis-excerpt",
      date: "2027-01-23",
      lines: [
        ...oasisHead(head, 1),
        "## M1021 / M1023 Diagnoses and symptom control",
        "Row | Diagnosis as written by the clinician | ICD-10-CM | Symptom control rating",
        "M1021 a | Chronic venous insufficiency of the right lower extremity | I87.2 | 2",
        "M1023 b | Venous ulcer of the right calf, limited to skin breakdown | L97.211 | 2",
      ],
    },
    {
      pageTitle: OASIS_2,
      docType: "oasis-excerpt",
      date: "2027-01-23",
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
        "## GG0130 Self-care and GG0170 Mobility — SOC performance",
        "Item | Code",
        "GG0130E Shower/bathe self | 06",
        "GG0170J Walk 50 feet with two turns | 06",
        "## K0520 Nutritional approaches",
        "K0520 Nutritional approaches, column 1 On admission | Checked: Z – None of the above",
        "## O0110 Special treatments, procedures and programs",
        "O0110 Special treatments, column a On admission | Checked: Z1 – None of the above",
        "## Patient interview items",
        "B1300 Health literacy | Response: 0 – Never",
        "D0700 Social isolation | Response: 3 – Often",
        "Clinician comment (D0700): he says that since the leg wound opened he has stopped going to his weekly card group and often feels cut off from his friends.",
        "M1100 Patient living situation | B – Patient lives with other person(s) in the home; 06 – Around the clock (spouse)",
        "A1255 Transportation | Response: 1 – No",
      ],
    },
    {
      pageTitle: POC,
      docType: "poc-485",
      date: "2027-01-23",
      lines: [
        ...pocHead({ mbi: "DEMO-MBI-0004", soc: "2027-01-23", mrn: "DEMO-0004", patient: "Thompson, Gerald, 31 Sample Road, Demo City", dob: "1958-04-22", sex: "M" }),
        "10. Medications: Aspirin 81 mg by mouth once daily; Amlodipine 10 mg by mouth once daily; Acetaminophen 500 mg by mouth every 6 hours as needed for pain.",
        "11. Principal diagnosis: I87.2 Venous insufficiency (chronic) (peripheral).",
        "12. Surgical procedures: none.",
        "13. Other pertinent diagnoses: L97.211 Non-pressure chronic ulcer of right calf limited to breakdown of skin.",
        "14. DME and supplies: wound dressings per wound care protocol; single-point cane.",
        "15. Safety measures: avoid prolonged standing; non-skid footwear.",
        "16. Nutritional requirements: no diet order received.",
        "17. Allergies: NKDA.",
        "18A. Functional limitations: 7 Ambulation.",
        "18B. Activities permitted: up as tolerated with compression in place; elevate legs above heart level 30 minutes 3 times daily; ankle pump exercises.",
        "19. Mental status: oriented.",
        "20. Prognosis: good.",
        "21. Orders: SN 3 visits a week for 4 weeks for wound assessment and measurement, dressing changes per protocol and multi-layer compression wrap to the right lower extremity; teaching on leg elevation and wound warning signs to report.",
        "22. Goals, rehab potential, discharge plans: Wound shows a decrease in size within 4 weeks. Patient and caregiver demonstrate correct leg-elevation routine within 1 week. Rehab potential: good. Discharge when goals are met.",
        ...pocFoot({ nurse: "T. Nguyen, RN", date: "2027-01-23", physician: "Dr. Elaine Moss, MD" }),
      ],
    },
  ],

  oasisReview: [
    {
      itemId: "M1021",
      label: "Primary diagnosis and symptom control rating",
      shownAnswer: "I87.2, rating 2",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Row a lists I87.2, the principal code in the final coding, and the clinic diagnosis line supports it. The symptom control rating is the clinician's judgment; the coder flags it only when the chart clearly contradicts it.",
      source: "OASIS-E2 Guidance Manual, M1021, pp. 175–178",
      evidence: [
        { page: OASIS_1, quote: "M1021 a | Chronic venous insufficiency of the right lower extremity | I87.2 | 2" },
        { page: "Referral / Intake", quote: "chronic venous insufficiency of the right lower extremity with an open venous ulcer of the right calf, limited to skin breakdown" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["I87.2"],
    },
    {
      itemId: "M1023",
      label: "Other diagnoses and symptom control ratings",
      shownAnswer: "L97.211, rating 2",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Row b carries L97.211 for the right calf ulcer limited to skin breakdown, matching the final coding.",
      source: "OASIS-E2 Guidance Manual, M1023, pp. 175–178",
      evidence: [{ page: OASIS_1, quote: "M1023 b | Venous ulcer of the right calf, limited to skin breakdown | L97.211 | 2" }],
      nextStep: NO_ACTION,
      keyResponses: ["L97.211"],
    },
    {
      itemId: "M1311",
      label: "Unhealed pressure ulcers/injuries at each stage (Stage 2, 3, 4, unstageable rows)",
      shownAnswer: "0 in every row",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "His only wound is a venous ulcer, and M1311 counts pressure ulcers and injuries only. Every row stays 0.",
      source: "OASIS-E2 Guidance Manual, M1311, pp. 207–210",
      evidence: [
        { page: "History & Physical", quote: "Ulcer on right calf measures 3 cm by 2 cm" },
        { page: OASIS_2, quote: "A1 Stage 2 | 0" },
      ],
      nextStep: NO_ACTION,
      keyResponses: [],
    },
    {
      itemId: "GG0130E",
      label: "Shower/bathe self — SOC performance (06 independent … 01 dependent)",
      shownAnswer: "06 – Independent",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The SOC History & Physical says he is independent in ADLs, and no page records help with bathing. 06 fits.",
      source: "OASIS-E2 Guidance Manual, GG0130E, p. 151; coding scale pp. 146–147",
      evidence: [
        { page: "History & Physical", quote: "Functional status: ambulates independently with a cane for longer distances, independent in ADLs." },
        { page: OASIS_2, quote: "GG0130E Shower/bathe self | 06" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "GG0170J",
      label: "Walk 50 feet with two turns — SOC performance (06 independent … 01 dependent)",
      shownAnswer: "06 – Independent",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "He walks on his own and uses a cane only for longer distances. A device is not a helper, so 06 still fits.",
      source: "OASIS-E2 Guidance Manual, GG0170J, p. 163; coding scale pp. 146–147",
      evidence: [
        { page: "History & Physical", quote: "ambulates independently with a cane for longer distances" },
        { page: OASIS_2, quote: "GG0170J Walk 50 feet with two turns | 06" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "K0520",
      label: "Nutritional approaches on admission",
      shownAnswer: "Z – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The physician orders cover wound care, compression and activity, with no diet order. Z is right.",
      source: "OASIS-E2 Guidance Manual, K0520, pp. 198–201",
      evidence: [{ page: OASIS_2, quote: "K0520 Nutritional approaches, column 1 On admission | Checked: Z – None of the above" }],
      nextStep: NO_ACTION,
      keyResponses: ["Z"],
    },
    {
      itemId: "O0110",
      label: "Special treatments, procedures and programs on admission",
      shownAnswer: "Z1 – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Dressings and compression wraps are not on the O0110 list, and no page shows oxygen, IV therapy or dialysis. Z1 is right.",
      source: "OASIS-E2 Guidance Manual, O0110, pp. 243–246",
      evidence: [{ page: OASIS_2, quote: "O0110 Special treatments, column a On admission | Checked: Z1 – None of the above" }],
      nextStep: NO_ACTION,
      keyResponses: ["Z1"],
    },
  ],

  pocReview: [
    {
      itemId: "10",
      label: "Medications",
      shownAnswer: "Aspirin 81 mg; Amlodipine 10 mg; Acetaminophen 500 mg",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "Locator 10 lists amlodipine 10 mg once daily, but the Medication Profile says 5 mg once daily. The plan of care must match the reconciled medication list.",
      source: "42 CFR 484.60(a)(2)(x)",
      evidence: [
        { page: POC, quote: "Amlodipine 10 mg by mouth once daily" },
        { page: "Medication Profile", quote: "Amlodipine 5 mg by mouth once daily" },
      ],
      nextStep: "Send T. Nguyen, RN: \"Locator 10 lists amlodipine 10 mg once daily. The Medication Profile lists amlodipine 5 mg once daily. Please review the dose and confirm it with the physician if needed.\"",
    },
    {
      itemId: "11",
      label: "Principal diagnosis",
      shownAnswer: "I87.2",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 11 shows I87.2, the same principal code as the final coding and M1021.",
      source: "42 CFR 484.60(a)(2)(i)",
      evidence: [{ page: POC, quote: "11. Principal diagnosis: I87.2" }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "13",
      label: "Other pertinent diagnoses",
      shownAnswer: "L97.211",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 13 shows L97.211, the same secondary code as the final coding and M1023.",
      source: "42 CFR 484.60(a)(2)(i)",
      evidence: [{ page: POC, quote: "13. Other pertinent diagnoses: L97.211" }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "14",
      label: "DME and supplies",
      shownAnswer: "Wound dressings; single-point cane",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "The physician orders a multi-layer compression wrap system, restocked at each visit, and the face sheet says compression supplies are being shipped. Locator 14 lists only dressings and the cane.",
      source: "42 CFR 484.60(a)(2)(iii)",
      evidence: [
        { page: POC, quote: "14. DME and supplies: wound dressings per wound care protocol; single-point cane." },
        { page: "Physician Orders", quote: "Compression supplies: multi-layer compression wrap system, restocked at each nursing visit as needed." },
      ],
      nextStep: "Send T. Nguyen, RN: \"Locator 14 lists wound dressings and a cane. The physician orders a multi-layer compression wrap system restocked at each visit. Please review Locator 14 against the orders.\"",
    },
    {
      itemId: "18B",
      label: "Activities permitted",
      shownAnswer: "Up as tolerated with compression; leg elevation; ankle pumps",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 18B matches the activity orders: walking as tolerated with compression on, leg elevation three times a day and ankle pump exercises.",
      source: "42 CFR 484.60(a)(2)(viii)",
      evidence: [
        { page: "Physician Orders", quote: "Activity: encourage ambulation as tolerated with compression in place; avoid prolonged standing." },
        { page: POC, quote: "18B. Activities permitted: up as tolerated with compression in place" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "21",
      label: "Orders: disciplines, frequency, treatments",
      shownAnswer: "SN 3 a week × 4 weeks; wound care and compression",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 21 matches the physician orders: nursing three times a week for 4 weeks, with dressing changes and the compression wrap. The supply list is Locator 14's job.",
      source: "42 CFR 484.60(a)(2)(iv)",
      evidence: [
        { page: "Physician Orders", quote: "Skilled nursing: three times weekly for 4 weeks, then reassess." },
        { page: POC, quote: "21. Orders: SN 3 visits a week for 4 weeks" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "22",
      label: "Goals, rehab potential, discharge plans",
      shownAnswer: "Smaller wound in 4 weeks; leg-elevation routine in 1 week",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Both goals come from the physician orders, and each names a result and a time frame.",
      source: "42 CFR 484.60(a)(2)(xiv)",
      evidence: [
        { page: "Physician Orders", quote: "Patient and caregiver demonstrate correct leg-elevation routine within 1 week." },
        { page: POC, quote: "Patient and caregiver demonstrate correct leg-elevation routine within 1 week." },
      ],
      nextStep: NO_ACTION,
    },
  ],

  sdohAnswer: [
    {
      code: "Z60.4",
      fromItem: "D0700",
      response: "3 – Often",
      why: "D0700 is 3 (Often), a positive screen. The clinician's comment documents social isolation: since the wound opened he has stopped going to his weekly card group and feels cut off from his friends. The FY 2027 Index sends 'Isolation, social' to Z60.4, whose Tabular inclusion terms list 'Social isolation'.",
      source: "ICD-10-CM Official Guidelines I.B.14, I.C.21.c.17; FY 2027 ICD-10-CM Index: Isolation, social; OASIS-E2 Guidance Manual, D0700, pp. 113–114",
      evidence: { page: "OASIS-E2 Excerpt (2 of 2)", quote: "stopped going to his weekly card group and often feels cut off from his friends" },
    },
  ],
  sdohNotCoded: [
    {
      fromItem: "B1300",
      response: "0 – Never",
      wouldBeCode: "Z55.6",
      reason: "B1300 is 0 (Never): he does not need help with written health information, so no code.",
    },
    {
      fromItem: "M1100",
      response: "B – Patient lives with other person(s) in the home",
      wouldBeCode: "Z60.2",
      reason: "M1100 is row B: he lives with his spouse. Feeling isolated is coded from D0700, not as living alone.",
    },
    {
      fromItem: "A1255",
      response: "1 – No",
      wouldBeCode: "Z59.82",
      reason: "A1255 is 1 (No). The physician calls the clinic trips burdensome, but A1255 records the patient's own answer, and he said No. Careful: in A1255, 0 means Yes and 1 means No.",
    },
  ],

  learningPoints: [
    "\"All consistent\" is a real answer: every OASIS item here matches the chart, including M1311 = 0, because a venous ulcer is not a pressure ulcer.",
    "Check every dose on Locator 10 against the Medication Profile; one wrong number is a finding.",
    "A patient can live with a spouse and still be socially isolated: the D0700 comment documents isolation, so Z60.4 (Index: Isolation, social), while M1100 row B supports no code.",
  ],

  reviewedBy: "pending",
};

export default review;
