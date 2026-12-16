// EMR v3 — case-10's OASIS review, Plan of Care review and SDOH key.
// Fictional patient. Response labels follow the CMS OASIS-E2 Guidance Manual
// (effective 2026-04-01; a US government work); everything else is original.
//
// Seeded findings (2): M1023 (fix code: a condition that is not part of this
// episode's care is listed); Locator 14 (flag to clinician: the ordered
// pressure-redistributing cushion is left off).
import type { CaseReview } from "../types";
import { oasisHead, pocFoot, pocHead } from "../reviewPages";

const OASIS_1 = "OASIS-E2 Excerpt (1 of 2)";
const OASIS_2 = "OASIS-E2 Excerpt (2 of 2)";
const POC = "Plan of Care (CMS-485 Style)";
const NO_ACTION = "No action. Move on to the next item.";
const head = { kind: "START OF CARE" as const, patient: "Leonard Furukawa", mrn: "DEMO-0010", date: "2027-03-16", clinician: "P. Delgado, RN" };

const review: CaseReview = {
  docs: [
    {
      pageTitle: OASIS_1,
      docType: "oasis-excerpt",
      date: "2027-03-16",
      lines: [
        ...oasisHead(head, 1),
        "## M1021 / M1023 Diagnoses and symptom control",
        "Row | Diagnosis as written by the clinician | ICD-10-CM | Symptom control rating",
        "M1021 a | Pressure ulcer of the right buttock, stage 2 | L89.312 | 2",
        "M1023 b | Gastro-esophageal reflux disease (GERD) | K21.9 | 0",
        "## M1028 Active diagnoses",
        "M1028 Active diagnoses | Checked: 3 – None of the above",
      ],
    },
    {
      pageTitle: OASIS_2,
      docType: "oasis-excerpt",
      date: "2027-03-16",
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
        "B1300 Health literacy | Response: 0 – Never",
        "D0700 Social isolation | Response: 1 – Rarely",
        "M1100 Patient living situation | A – Patient lives alone; 02 – Regular daytime (son visits daily)",
        "A1255 Transportation | Response: 1 – No",
      ],
    },
    {
      pageTitle: POC,
      docType: "poc-485",
      date: "2027-03-16",
      lines: [
        ...pocHead({ mbi: "DEMO-MBI-0010", soc: "2027-03-16", mrn: "DEMO-0010", patient: "Furukawa, Leonard, 3 Sample Close, Demo City", dob: "1949-08-08", sex: "M" }),
        "10. Medications: Calcium carbonate / antacid, over-the-counter, as needed for heartburn; Acetaminophen 500 mg by mouth every 6 hours as needed for pain; Multivitamin, one tablet by mouth once daily.",
        "11. Principal diagnosis: L89.312 Pressure ulcer of right buttock, stage 2.",
        "12. Surgical procedures: none.",
        "13. Other pertinent diagnoses: none.",
        "14. DME and supplies: single-point cane; wound dressings per protocol.",
        "15. Safety measures: fall precautions; trip-hazard review; adequate lighting in frequently used areas; non-skid footwear.",
        "16. Nutritional requirements: adequate protein and fluid intake to support wound healing.",
        "17. Allergies: NKDA.",
        "18A. Functional limitations: 7 Ambulation.",
        "18B. Activities permitted: up as tolerated with cane; change position often.",
        "19. Mental status: oriented.",
        "20. Prognosis: good.",
        "21. Orders: SN 2 visits a week for 3 weeks for wound assessment, size and stage documentation and dressing changes per protocol. PT 2 visits a week for 3 weeks for mobility, strengthening, fall-risk reduction and gait training with the cane.",
        "22. Goals, rehab potential, discharge plans: Wound shows decrease in size within 3 weeks. Patient demonstrates improved mobility and reduced time in a single position within 3 weeks. Rehab potential: good. Discharge when goals are met.",
        ...pocFoot({ nurse: "P. Delgado, RN", date: "2027-03-16", physician: "Dr. Natasha Bell, MD" }),
      ],
    },
  ],

  oasisReview: [
    {
      itemId: "M1021",
      label: "Primary diagnosis and symptom control rating",
      shownAnswer: "L89.312, rating 2",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Row a lists L89.312, the principal code in the final coding, and the SOC visit note documents a stage 2 right buttock wound. The symptom control rating is the clinician's judgment; the coder flags it only when the chart clearly contradicts it.",
      source: "OASIS-E2 Guidance Manual, M1021, pp. 175–178; ICD-10-CM Official Guidelines I.C.12.a",
      evidence: [
        { page: OASIS_1, quote: "M1021 a | Pressure ulcer of the right buttock, stage 2 | L89.312 | 2" },
        { page: "SOC Visit Note", quote: "partial-thickness skin loss, pink wound bed, no drainage, no odor, consistent with stage 2" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["L89.312"],
    },
    {
      itemId: "M1023",
      label: "Other diagnoses and symptom control ratings",
      shownAnswer: "K21.9, rating 0",
      status: "inconsistent",
      correctAction: "fix code",
      whyPlain: "M1023 lists the diagnoses home health is treating, and the clinic note says the reflux is not managed or monitored in this plan. The final coding has no secondary code, so K21.9 does not belong here.",
      source: "OASIS-E2 Guidance Manual, M1023, pp. 175–178; ICD-10-CM Official Guidelines IV.J",
      evidence: [
        { page: OASIS_1, quote: "M1023 b | Gastro-esophageal reflux disease (GERD) | K21.9 | 0" },
        { page: "Hospital Discharge Summary", quote: "GERD not actively managed or monitored as part of today's plan." },
      ],
      nextStep: "Remove K21.9 from M1023 so it matches the final coding and Locator 13. Say why in your coding summary: the clinician's own rating of 0 shows it needs no care this episode. Remove K21.9 from the coding and tell the clinician, so M1023 and the Plan of Care match.",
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
      status: "consistent",
      correctAction: "no action",
      whyPlain: "There is one pressure ulcer, documented as stage 2, so the Stage 2 row shows 1 and every other row shows 0.",
      source: "OASIS-E2 Guidance Manual, M1311, pp. 207–210",
      evidence: [
        { page: OASIS_2, quote: "A1 Stage 2 | 1" },
        { page: "SOC Visit Note", quote: "Wound assessment: right buttock wound measures 2 cm by 1.5 cm" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["A1 Stage 2: 1"],
    },
    {
      itemId: "K0520",
      label: "Nutritional approaches on admission",
      shownAnswer: "Z – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The orders encourage protein and fluids but prescribe no diet, and a multivitamin is not a therapeutic diet. Z is right.",
      source: "OASIS-E2 Guidance Manual, K0520, pp. 198–201",
      evidence: [
        { page: OASIS_2, quote: "K0520 Nutritional approaches, column 1 On admission | Checked: Z – None of the above" },
        { page: "Physician Orders", quote: "Nutrition: encourage adequate protein and fluid intake to support wound healing." },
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
      shownAnswer: "Three medicines, same as the Medication Profile",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 10 lists the same three medicines as the Medication Profile. A medicine can be listed without its condition being coded.",
      source: "42 CFR 484.60(a)(2)(x)",
      evidence: [
        { page: POC, quote: "Acetaminophen 500 mg by mouth every 6 hours as needed for pain" },
        { page: "Medication Profile", quote: "Acetaminophen 500 mg by mouth every 6 hours as needed for pain" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "11",
      label: "Principal diagnosis",
      shownAnswer: "L89.312",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 11 shows L89.312, the same principal code as the final coding and M1021.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines I.C.12.a",
      evidence: [{ page: POC, quote: "11. Principal diagnosis: L89.312" }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "13",
      label: "Other pertinent diagnoses",
      shownAnswer: "None",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The final coding has no secondary codes, so \"none\" is right. Here the Plan of Care is right and M1023 is not.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines IV.J",
      evidence: [{ page: POC, quote: "13. Other pertinent diagnoses: none." }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "14",
      label: "DME and supplies",
      shownAnswer: "Single-point cane; wound dressings",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "The physician orders a pressure-redistributing cushion for chair sitting, and the face sheet confirms a chair cushion at home. Locator 14 leaves it off.",
      source: "42 CFR 484.60(a)(2)(iii)",
      evidence: [
        { page: POC, quote: "14. DME and supplies: single-point cane; wound dressings per protocol." },
        { page: "Physician Orders", quote: "Equipment: confirm pressure-redistributing cushion in place for chair sitting" },
      ],
      nextStep: "Send P. Delgado, RN: \"Locator 14 lists a cane and wound dressings. The physician orders a pressure-redistributing cushion for chair sitting. Please review Locator 14 against the orders.\"",
    },
    {
      itemId: "15",
      label: "Safety measures",
      shownAnswer: "Fall precautions; trip hazards; lighting; non-skid footwear",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 15 carries every safety measure in the physician orders.",
      source: "42 CFR 484.60(a)(2)(xi)",
      evidence: [
        { page: "Physician Orders", quote: "Safety: fall precautions given the fall that led to this wound" },
        { page: POC, quote: "15. Safety measures: fall precautions; trip-hazard review" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "16",
      label: "Nutritional requirements",
      shownAnswer: "Adequate protein and fluid intake",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 16 matches the nutrition line in the physician orders.",
      source: "42 CFR 484.60(a)(2)(ix)",
      evidence: [
        { page: "Physician Orders", quote: "Nutrition: encourage adequate protein and fluid intake to support wound healing." },
        { page: POC, quote: "16. Nutritional requirements: adequate protein and fluid intake to support wound healing." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "21",
      label: "Orders: disciplines, frequency, treatments",
      shownAnswer: "SN 2 a week × 3 weeks; PT 2 a week × 3 weeks",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 21 matches the physician orders: nursing and therapy each twice a week for 3 weeks.",
      source: "42 CFR 484.60(a)(2)(iv)",
      evidence: [
        { page: "Physician Orders", quote: "Skilled nursing: two times weekly for 3 weeks, then reassess." },
        { page: POC, quote: "21. Orders: SN 2 visits a week for 3 weeks" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "22",
      label: "Goals, rehab potential, discharge plans",
      shownAnswer: "Smaller wound and better mobility within 3 weeks",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Both goals come from the physician orders, and each names a result and a time frame.",
      source: "42 CFR 484.60(a)(2)(xiv)",
      evidence: [
        { page: "Physician Orders", quote: "Goals: wound shows decrease in size within 3 weeks." },
        { page: POC, quote: "Wound shows decrease in size within 3 weeks." },
      ],
      nextStep: NO_ACTION,
    },
  ],

  sdohAnswer: [],
  sdohNotCoded: [
    {
      fromItem: "M1100",
      response: "A – Patient lives alone",
      wouldBeCode: "Z60.2",
      reason: "M1100 is row A (lives alone), a positive screen, but the record documents no risk or unmet need: he is independent in most ADLs with his cane and his son visits daily. Living alone by itself does not support Z60.2 (guideline I.C.21.c.17), so no code.",
    },
    {
      fromItem: "B1300",
      response: "0 – Never",
      wouldBeCode: "Z55.6",
      reason: "B1300 is 0 (Never), so no code.",
    },
    {
      fromItem: "D0700",
      response: "1 – Rarely",
      wouldBeCode: "Z60.4",
      reason: "D0700 is 1 (Rarely), so no code. If a positive answer is documented as social isolation, the FY 2027 Index (Isolation, social) leads to Z60.4; loneliness alone indexes to R45.89, which needs the provider's documentation.",
    },
    {
      fromItem: "A1255",
      response: "1 – No",
      wouldBeCode: "Z59.82",
      reason: "A1255 is 1 (No). Careful: in A1255, 0 means Yes and 1 means No.",
    },
  ],

  learningPoints: [
    "M1023 lists only diagnoses that home health is treating this episode. A stable condition with a 0 rating and no orders comes off, to match the final coding.",
    "Equipment the physician orders belongs in Locator 14, even when the patient already owns it.",
    "A stage 2 ulcer counted once in the Stage 2 row is right: not every M1311 needs a change.",
  ],

  reviewedBy: "pending",
};

export default review;
