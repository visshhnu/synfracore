// EMR v3 — case-07's OASIS review, Plan of Care review and SDOH key.
// Fictional patient. Response labels follow the CMS OASIS-E2 Guidance Manual
// (effective 2026-04-01; a US government work); everything else is original.
//
// Seeded findings (2): M1311 (flag to clinician: the stage-3 wound counted in
// the Stage 2 row); Locator 13 (fix code: a resolved condition coded).
import type { CaseReview } from "../types";
import { oasisHead, pocFoot, pocHead } from "../reviewPages";

const OASIS_1 = "OASIS-E2 Excerpt (1 of 2)";
const OASIS_2 = "OASIS-E2 Excerpt (2 of 2)";
const POC = "Plan of Care (CMS-485 Style)";
const NO_ACTION = "No action. Move on to the next item.";
const head = { kind: "START OF CARE" as const, patient: "Irene Castellano", mrn: "DEMO-0007", date: "2027-03-03", clinician: "D. Holloway, RN" };

const review: CaseReview = {
  docs: [
    {
      pageTitle: OASIS_1,
      docType: "oasis-excerpt",
      date: "2027-03-03",
      lines: [
        ...oasisHead(head, 1),
        "## M1021 / M1023 Diagnoses and symptom control",
        "Row | Diagnosis as written by the clinician | ICD-10-CM | Symptom control rating",
        "M1021 a | Pressure ulcer of the sacral region, stage 3 | L89.153 | 2",
        "M1023 Other diagnoses | none listed",
        "## M1028 Active diagnoses",
        "M1028 Active diagnoses | Checked: 3 – None of the above",
      ],
    },
    {
      pageTitle: OASIS_2,
      docType: "oasis-excerpt",
      date: "2027-03-03",
      lines: [
        ...oasisHead(head, 2),
        "## M1311 Unhealed pressure ulcers/injuries, count at each stage",
        "Row | Count",
        "A1 Stage 2 | 1",
        "B1 Stage 3 | 0",
        "C1 Stage 4 | 0",
        "D1 Unstageable: non-removable dressing or device | 0",
        "E1 Unstageable: slough and/or eschar | 0",
        "F1 Unstageable: deep tissue injury | 0",
        "## K0520 Nutritional approaches",
        "K0520 Nutritional approaches, column 1 On admission | Checked: Z – None of the above",
        "## O0110 Special treatments, procedures and programs",
        "O0110 Special treatments, column a On admission | Checked: Z1 – None of the above",
        "## Patient interview items",
        "B1300 Health literacy | Response: 2 – Sometimes",
        "Clinician comment (B1300): she says she sometimes asks her husband to go over the printed wound-care sheet with her.",
        "D0700 Social isolation | Response: 1 – Rarely",
        "M1100 Patient living situation | B – Patient lives with other person(s) in the home; 06 – Around the clock (spouse)",
        "A1255 Transportation | Response: 1 – No",
      ],
    },
    {
      pageTitle: POC,
      docType: "poc-485",
      date: "2027-03-03",
      lines: [
        ...pocHead({ mbi: "DEMO-MBI-0007", soc: "2027-03-03", mrn: "DEMO-0007", patient: "Castellano, Irene, 42 Sample Drive, Demo City", dob: "1940-05-14", sex: "F" }),
        "10. Medications: Acetaminophen 650 mg by mouth every 6 hours as needed for pain; Vitamin C 500 mg by mouth once daily; Multivitamin with zinc, one tablet by mouth once daily; Docusate sodium 100 mg by mouth twice daily.",
        "11. Principal diagnosis: L89.153 Pressure ulcer of sacral region, stage 3.",
        "12. Surgical procedures: none.",
        "13. Other pertinent diagnoses: J18.9 Pneumonia, unspecified organism.",
        "14. DME and supplies: hospital bed; pressure-redistribution mattress; front-wheeled walker; wound dressings per protocol.",
        "15. Safety measures: turning and repositioning every 2 hours in bed and every hour in a chair; skin checks at each position change; fall precautions.",
        "16. Nutritional requirements: adequate protein intake for wound healing.",
        "17. Allergies: NKDA.",
        "18A. Functional limitations: 6 Endurance; 7 Ambulation.",
        "18B. Activities permitted: short walks with front-wheeled walker and assistance; limit time in one position.",
        "19. Mental status: oriented.",
        "20. Prognosis: fair.",
        "21. Orders: SN 3 visits a week for 4 weeks for wound assessment, staging and measurement, dressing changes per protocol and caregiver teaching. PT 2 visits a week for 4 weeks for mobility and transfer training.",
        "22. Goals, rehab potential, discharge plans: Wound shows decrease in size and no increase in stage within 4 weeks. Caregiver demonstrates correct turning schedule and skin-check routine within 1 week. Rehab potential: fair. Discharge when goals are met.",
        ...pocFoot({ nurse: "D. Holloway, RN", date: "2027-03-03", physician: "Dr. Benjamin Ortiz, MD" }),
      ],
    },
  ],

  oasisReview: [
    {
      itemId: "M1021",
      label: "Primary diagnosis and symptom control rating",
      shownAnswer: "L89.153, rating 2",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Row a lists L89.153, the principal code in the final coding, and the SOC History & Physical documents a stage 3 sacral pressure ulcer. The symptom control rating is the clinician's judgment; the coder flags it only when the chart clearly contradicts it.",
      source: "OASIS-E2 Guidance Manual, M1021, pp. 175–178; ICD-10-CM Official Guidelines I.C.12.a",
      evidence: [
        { page: OASIS_1, quote: "M1021 a | Pressure ulcer of the sacral region, stage 3 | L89.153 | 2" },
        { page: "History & Physical", quote: "Assessment: pressure ulcer of the sacral region, stage 3, improving" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["L89.153"],
    },
    {
      itemId: "M1023",
      label: "Other diagnoses and symptom control ratings",
      shownAnswer: "None listed",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The final coding has no secondary codes. The pneumonia is documented as resolved, so leaving it off M1023 is right.",
      source: "OASIS-E2 Guidance Manual, M1023, pp. 175–178; ICD-10-CM Official Guidelines IV.J",
      evidence: [
        { page: OASIS_1, quote: "M1023 Other diagnoses | none listed" },
        { page: "Hospital Discharge Summary", quote: "S/p hospitalization for pneumonia, resolved, continuing rehabilitation for deconditioning." },
      ],
      nextStep: NO_ACTION,
      keyResponses: [],
    },
    {
      itemId: "M1028",
      label: "Active diagnoses: 1 PVD or PAD, 2 Diabetes mellitus (DM), 3 None of the above",
      shownAnswer: "3 – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "No page documents diabetes or peripheral vascular disease, and the final coding has neither, so 3 is right.",
      source: "OASIS-E2 Guidance Manual, M1028, pp. 178–180",
      evidence: [{ page: OASIS_1, quote: "M1028 Active diagnoses | Checked: 3 – None of the above" }],
      nextStep: NO_ACTION,
      keyResponses: ["3"],
    },
    {
      itemId: "M1311",
      label: "Unhealed pressure ulcers/injuries at each stage (Stage 2, 3, 4, unstageable rows)",
      shownAnswer: "A1 Stage 2 = 1; every other row 0",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "The only wound is the sacral ulcer, and every page documents it as stage 3 with full-thickness skin loss. It is counted in the Stage 2 row while the Stage 3 row shows 0.",
      source: "OASIS-E2 Guidance Manual, M1311, pp. 207–210",
      evidence: [
        { page: OASIS_2, quote: "A1 Stage 2 | 1" },
        { page: "History & Physical", quote: "full-thickness skin loss with visible subcutaneous tissue" },
        { page: "SOC Visit Note", quote: "Skin checked at all bony prominences; no additional areas of breakdown noted." },
      ],
      nextStep: "Send D. Holloway, RN: \"M1311 shows 1 in the Stage 2 row and 0 in the Stage 3 row. The SOC History & Physical and the SOC visit note describe one sacral wound with full-thickness skin loss, documented as stage 3. Please review M1311.\"",
      keyResponses: ["B1 Stage 3: 1"],
    },
    {
      itemId: "K0520",
      label: "Nutritional approaches on admission",
      shownAnswer: "Z – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The orders teach adequate protein intake but prescribe no diet. The manual counts a supplement as a therapeutic diet only when it is part of one, so vitamin C and zinc alone do not make D. Vitamins and supplements alone are not a therapeutic diet.",
      source: "OASIS-E2 Guidance Manual, K0520, pp. 198–201; OASIS-E2 Guidance Manual p. 201",
      evidence: [
        { page: OASIS_2, quote: "K0520 Nutritional approaches, column 1 On admission | Checked: Z – None of the above" },
        { page: "Physician Orders", quote: "Nutrition support with adequate protein intake for wound healing." },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["Z"],
    },
    {
      itemId: "O0110",
      label: "Special treatments, procedures and programs on admission",
      shownAnswer: "Z1 – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Wound care is not on the O0110 list, and no page shows oxygen, IV therapy or dialysis. Z1 is right.",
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
      shownAnswer: "Four medicines, same doses as the Medication Profile",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 10 lists the same four medicines, doses and schedules as the Medication Profile.",
      source: "42 CFR 484.60(a)(2)(x)",
      evidence: [
        { page: POC, quote: "Docusate sodium 100 mg by mouth twice daily." },
        { page: "Medication Profile", quote: "Docusate sodium 100 mg by mouth twice daily" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "11",
      label: "Principal diagnosis",
      shownAnswer: "L89.153",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 11 shows L89.153, the same principal code as the final coding and M1021.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines I.C.12.a",
      evidence: [{ page: POC, quote: "11. Principal diagnosis: L89.153" }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "13",
      label: "Other pertinent diagnoses",
      shownAnswer: "J18.9",
      status: "inconsistent",
      correctAction: "fix code",
      whyPlain: "Locator 13 codes pneumonia, but the facility discharge summary documents it as resolved, and nothing in the plan treats it. The final coding has no secondary codes.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines IV.J",
      evidence: [
        { page: POC, quote: "13. Other pertinent diagnoses: J18.9 Pneumonia, unspecified organism." },
        { page: "Hospital Discharge Summary", quote: "S/p hospitalization for pneumonia, resolved, continuing rehabilitation for deconditioning." },
      ],
      nextStep: "Remove J18.9 from Locator 13 so the Plan of Care matches the final coding and M1023. A resolved condition is not coded, and codes are the coder's work, so no clinician note is needed.",
    },
    {
      itemId: "14",
      label: "DME and supplies",
      shownAnswer: "Hospital bed; pressure-redistribution mattress; walker; wound dressings",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The face sheet lists the same equipment at home, and the orders call for dressing changes.",
      source: "42 CFR 484.60(a)(2)(iii)",
      evidence: [
        { page: "Patient Face Sheet", quote: "Equipment at home: hospital bed, pressure-redistribution mattress, front-wheeled walker." },
        { page: POC, quote: "14. DME and supplies: hospital bed; pressure-redistribution mattress; front-wheeled walker" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "15",
      label: "Safety measures",
      shownAnswer: "Turning schedule; skin checks; fall precautions",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 15 carries the turning schedule and skin checks from the physician orders.",
      source: "42 CFR 484.60(a)(2)(xi)",
      evidence: [
        { page: "Physician Orders", quote: "Teaching: turning and repositioning schedule, every 2 hours while in bed, every hour while up in a chair." },
        { page: POC, quote: "15. Safety measures: turning and repositioning every 2 hours in bed and every hour in a chair" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "16",
      label: "Nutritional requirements",
      shownAnswer: "Adequate protein intake for wound healing",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 16 matches the nutrition line in the physician orders.",
      source: "42 CFR 484.60(a)(2)(ix)",
      evidence: [
        { page: "Physician Orders", quote: "Nutrition support with adequate protein intake for wound healing." },
        { page: POC, quote: "16. Nutritional requirements: adequate protein intake for wound healing." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "21",
      label: "Orders: disciplines, frequency, treatments",
      shownAnswer: "SN 3 a week × 4 weeks; PT 2 a week × 4 weeks",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 21 matches the physician orders: nursing three times a week and therapy twice a week, both for 4 weeks.",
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
      shownAnswer: "Smaller wound, no stage increase in 4 weeks; caregiver routine in 1 week",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Both goals come from the physician orders, and each names a result and a time frame.",
      source: "42 CFR 484.60(a)(2)(xiv)",
      evidence: [
        { page: "Physician Orders", quote: "Goals: wound shows decrease in size and no increase in stage within 4 weeks." },
        { page: POC, quote: "Wound shows decrease in size and no increase in stage within 4 weeks." },
      ],
      nextStep: NO_ACTION,
    },
  ],

  sdohAnswer: [
    {
      code: "Z55.6",
      fromItem: "B1300",
      response: "2 – Sometimes",
      why: "B1300 is 2 (Sometimes), a positive screen. The clinician's comment documents the problem: she sometimes needs her husband to go over the printed wound-care sheet with her.",
      source: "ICD-10-CM Official Guidelines I.B.14, I.C.21.c.17; FY 2027 ICD-10-CM Index: Problem, health literacy; OASIS-E2 Guidance Manual, B1300, pp. 70–71",
      evidence: { page: "OASIS-E2 Excerpt (2 of 2)", quote: "asks her husband to go over the printed wound-care sheet" },
    },
  ],
  sdohNotCoded: [
    {
      fromItem: "D0700",
      response: "1 – Rarely",
      wouldBeCode: "Z60.4",
      reason: "D0700 is 1 (Rarely), so no code. If a positive answer is documented as social isolation, the FY 2027 Index (Isolation, social) leads to Z60.4; loneliness alone indexes to R45.89, which needs the provider's documentation.",
    },
    {
      fromItem: "M1100",
      response: "B – Patient lives with other person(s) in the home",
      wouldBeCode: "Z60.2",
      reason: "M1100 is row B: she lives with her spouse, so Z60.2 does not apply.",
    },
    {
      fromItem: "A1255",
      response: "1 – No",
      wouldBeCode: "Z59.82",
      reason: "A1255 is 1 (No). Careful: in A1255, 0 means Yes and 1 means No.",
    },
  ],

  learningPoints: [
    "M1311 must count each wound in the row for its documented stage: a stage 3 ulcer belongs in B1, not A1. The clinician makes the change.",
    "A resolved condition is not coded on the Plan of Care, even when the referral mentions it.",
    "Supplements such as vitamin C and zinc do not make a therapeutic diet on their own, so K0520 stays Z.",
  ],

  reviewedBy: "pending",
};

export default review;
