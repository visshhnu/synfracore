// EMR v3 — case-06's OASIS review, Plan of Care review and SDOH key.
// Fictional patient. Response labels follow the CMS OASIS-E2 Guidance Manual
// (effective 2026-04-01; a US government work); everything else is original.
//
// Seeded findings (4): GG0170D (flag to clinician); Locators 11 and 13 (fix
// code: principal and secondary swapped); Locator 18A (flag to clinician).
// SDOH: no code is supported — the empty answer is the right one.
import type { CaseReview } from "../types";
import { oasisHead, pocFoot, pocHead } from "../reviewPages";

const OASIS_1 = "OASIS-E2 Excerpt (1 of 2)";
const OASIS_2 = "OASIS-E2 Excerpt (2 of 2)";
const POC = "Plan of Care (CMS-485 Style)";
const NO_ACTION = "No action. Move on to the next item.";
const head = { kind: "START OF CARE" as const, patient: "Walter Nguyen", mrn: "DEMO-0006", date: "2027-02-21", clinician: "C. Alabi, RN" };

const review: CaseReview = {
  docs: [
    {
      pageTitle: OASIS_1,
      docType: "oasis-excerpt",
      date: "2027-02-21",
      lines: [
        ...oasisHead(head, 1),
        "## M1021 / M1023 Diagnoses and symptom control",
        "Row | Diagnosis as written by the clinician | ICD-10-CM | Symptom control rating",
        "M1021 a | Right dominant-side hemiplegia following cerebral infarction (stroke) | I69.351 | 2",
        "M1023 b | Expressive aphasia following cerebral infarction (stroke) | I69.320 | 2",
        "M1023 c | Hypertension | I10 | 1",
        "## M1028 Active diagnoses",
        "M1028 Active diagnoses | Checked: 3 – None of the above",
      ],
    },
    {
      pageTitle: OASIS_2,
      docType: "oasis-excerpt",
      date: "2027-02-21",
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
        "## GG0170 Mobility — SOC performance",
        "Item | Code",
        "GG0170D Sit to stand | 06",
        "## O0110 Special treatments, procedures and programs",
        "O0110 Special treatments, column a On admission | Checked: Z1 – None of the above",
        "## Patient interview items",
        "B1300 Health literacy | Response: 0 – Never",
        "Clinician comment (interview items): he answered for himself, pointing to the printed answer card; spouse present.",
        "D0700 Social isolation | Response: 1 – Rarely",
        "M1100 Patient living situation | B – Patient lives with other person(s) in the home; 06 – Around the clock (spouse)",
        "A1255 Transportation | Response: 1 – No",
      ],
    },
    {
      pageTitle: POC,
      docType: "poc-485",
      date: "2027-02-21",
      lines: [
        ...pocHead({ mbi: "DEMO-MBI-0006", soc: "2027-02-21", mrn: "DEMO-0006", patient: "Nguyen, Walter, 19 Sample Lane, Demo City", dob: "1957-07-30", sex: "M" }),
        "10. Medications: Aspirin 81 mg by mouth once daily; Atorvastatin 40 mg by mouth once daily at bedtime; Lisinopril 10 mg by mouth once daily.",
        "11. Principal diagnosis: I10 Essential (primary) hypertension.",
        "12. Surgical procedures: none.",
        "13. Other pertinent diagnoses: I69.351 Hemiplegia following cerebral infarction affecting right dominant side; I69.320 Aphasia following cerebral infarction.",
        "14. DME and supplies: wheelchair; quad cane; entry ramp; shower bench.",
        "15. Safety measures: fall precautions; safe transfer technique with spouse; skin checks with repositioning reminders.",
        "16. Nutritional requirements: no diet order received.",
        "17. Allergies: NKDA.",
        "18A. Functional limitations: 5 Paralysis; 7 Ambulation.",
        "18B. Activities permitted: wheelchair for longer distances; quad cane for short distances with assistance.",
        "19. Mental status: oriented; comprehension largely intact; word-finding difficulty.",
        "20. Prognosis: fair.",
        "21. Orders: SN 1 visit a week for 4 weeks for medication management, skin assessment and blood pressure monitoring. PT 2-3 visits a week for 6 weeks. OT 2 visits a week for 6 weeks. ST 2-3 visits a week for 6 weeks.",
        "22. Goals, rehab potential, discharge plans: Patient ambulates with quad cane and supervision within 4 weeks. Patient demonstrates improved functional communication for basic needs within 6 weeks. Rehab potential: fair. Discharge when goals are met.",
        ...pocFoot({ nurse: "C. Alabi, RN", date: "2027-02-21", physician: "Dr. Felicity Adeyemi, MD" }),
      ],
    },
  ],

  oasisReview: [
    {
      itemId: "M1021",
      label: "Primary diagnosis and symptom control rating",
      shownAnswer: "I69.351, rating 2",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Row a lists I69.351, the principal code in the final coding, and the rehab discharge diagnosis supports it. The symptom control rating is the clinician's judgment; the coder flags it only when the chart clearly contradicts it.",
      source: "OASIS-E2 Guidance Manual, M1021, pp. 175–178; ICD-10-CM Official Guidelines I.C.9.d",
      evidence: [
        { page: OASIS_1, quote: "M1021 a | Right dominant-side hemiplegia following cerebral infarction (stroke) | I69.351 | 2" },
        { page: "Hospital Discharge Summary", quote: "Discharge diagnosis: cerebral infarction, with residual right hemiplegia, right being this patient's dominant side, and residual expressive aphasia." },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["I69.351"],
    },
    {
      itemId: "M1023",
      label: "Other diagnoses and symptom control ratings",
      shownAnswer: "I69.320 (rating 2); I10 (rating 1)",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Rows b and c carry I69.320 and I10, the two secondary codes in the final coding, in the same order.",
      source: "OASIS-E2 Guidance Manual, M1023, pp. 175–178",
      evidence: [
        { page: OASIS_1, quote: "M1023 b | Expressive aphasia following cerebral infarction (stroke) | I69.320 | 2" },
        { page: OASIS_1, quote: "M1023 c | Hypertension | I10 | 1" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["I69.320", "I10"],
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
      shownAnswer: "0 in every row",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The SOC visit note records intact skin with no pressure areas, even on the weak side, so every row is 0.",
      source: "OASIS-E2 Guidance Manual, M1311, pp. 207–210",
      evidence: [
        { page: "SOC Visit Note", quote: "Skin assessment: intact throughout, no pressure areas noted on right side despite reduced mobility" },
        { page: OASIS_2, quote: "A1 Stage 2 | 0" },
      ],
      nextStep: NO_ACTION,
      keyResponses: [],
    },
    {
      itemId: "GG0170D",
      label: "Sit to stand — SOC performance (06 independent … 01 dependent)",
      shownAnswer: "06 – Independent",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "06 means he comes to standing with no help at all. The rehab discharge summary says he still needs moderate assistance for transfers, and the SOC History & Physical agrees.",
      source: "OASIS-E2 Guidance Manual, GG0170D, p. 158; coding scale pp. 146–147",
      evidence: [
        { page: OASIS_2, quote: "GG0170D Sit to stand | 06" },
        { page: "Hospital Discharge Summary", quote: "now requiring moderate assistance rather than maximal assistance for transfers" },
      ],
      nextStep: "Send C. Alabi, RN: \"GG0170D is coded 06. The rehab discharge summary and the SOC History & Physical describe moderate assistance for transfers. Please review GG0170D and confirm the code that reflects his SOC performance.\"",
    },
    {
      itemId: "O0110",
      label: "Special treatments, procedures and programs on admission",
      shownAnswer: "Z1 – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "No page shows oxygen, IV therapy, dialysis or any other treatment on the O0110 list. Z1 is right.",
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
      shownAnswer: "Three medicines, same doses as the Medication Profile",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 10 lists the same three medicines and doses as the Medication Profile.",
      source: "42 CFR 484.60(a)(2)(x)",
      evidence: [
        { page: POC, quote: "Lisinopril 10 mg by mouth once daily." },
        { page: "Medication Profile", quote: "Lisinopril 10 mg by mouth once daily" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "11",
      label: "Principal diagnosis",
      shownAnswer: "I10",
      status: "inconsistent",
      correctAction: "fix code",
      whyPlain: "The final coding and M1021 make I69.351, the stroke's residual hemiplegia, the principal diagnosis. Locator 11 shows I10 instead, so the draft's order does not match the final coding.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines I.C.9.d",
      evidence: [
        { page: POC, quote: "11. Principal diagnosis: I10 Essential (primary) hypertension." },
        { page: OASIS_1, quote: "M1021 a | Right dominant-side hemiplegia following cerebral infarction (stroke) | I69.351 | 2" },
      ],
      nextStep: "Put I69.351 in Locator 11 so the Plan of Care follows the final coding sequence. Diagnosis codes and their order are the coder's work, so no clinician note is needed.",
    },
    {
      itemId: "13",
      label: "Other pertinent diagnoses",
      shownAnswer: "I69.351; I69.320",
      status: "inconsistent",
      correctAction: "fix code",
      whyPlain: "Locator 13 starts with I69.351, which belongs in Locator 11, and leaves out I10. In the final coding the secondary codes are I69.320, then I10.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines I.C.9.d",
      evidence: [
        { page: POC, quote: "13. Other pertinent diagnoses: I69.351" },
        { page: OASIS_1, quote: "M1023 c | Hypertension | I10 | 1" },
      ],
      nextStep: "Make Locator 13 read I69.320, then I10, matching the final coding and M1023. No clinician note is needed.",
    },
    {
      itemId: "14",
      label: "DME and supplies",
      shownAnswer: "Wheelchair; quad cane; entry ramp; shower bench",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The face sheet lists the same equipment at home.",
      source: "42 CFR 484.60(a)(2)(iii)",
      evidence: [
        { page: "Patient Face Sheet", quote: "Equipment at home: wheelchair, quad cane, entry ramp, shower bench." },
        { page: POC, quote: "14. DME and supplies: wheelchair; quad cane; entry ramp; shower bench." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "18A",
      label: "Functional limitations",
      shownAnswer: "5 Paralysis; 7 Ambulation",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "Every page documents expressive aphasia, and speech therapy is ordered 2-3 times a week. Locator 18A lists paralysis and ambulation but not 8 Speech.",
      source: "42 CFR 484.60(a)(2)(vii)",
      evidence: [
        { page: POC, quote: "18A. Functional limitations: 5 Paralysis; 7 Ambulation." },
        { page: "Physician Orders", quote: "Speech therapy: 2-3 times weekly for 6 weeks." },
      ],
      nextStep: "Send C. Alabi, RN: \"Locator 18A lists 5 Paralysis and 7 Ambulation. The chart documents expressive aphasia, and speech therapy is ordered 2-3 times a week. Please review Locator 18A.\"",
    },
    {
      itemId: "19",
      label: "Mental status",
      shownAnswer: "Oriented; comprehension largely intact; word-finding difficulty",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The SOC History & Physical describes word-finding pauses with comprehension largely intact, and the SOC visit note says he is alert and oriented.",
      source: "42 CFR 484.60(a)(2)(ii)",
      evidence: [
        { page: "History & Physical", quote: "comprehension appears largely intact" },
        { page: POC, quote: "19. Mental status: oriented; comprehension largely intact; word-finding difficulty." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "21",
      label: "Orders: disciplines, frequency, treatments",
      shownAnswer: "SN 1 a week × 4; PT 2-3 × 6; OT 2 × 6; ST 2-3 × 6 weeks",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 21 matches every discipline and frequency in the physician orders.",
      source: "42 CFR 484.60(a)(2)(iv)",
      evidence: [
        { page: "Physician Orders", quote: "Occupational therapy: 2 times weekly for 6 weeks." },
        { page: POC, quote: "OT 2 visits a week for 6 weeks." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "22",
      label: "Goals, rehab potential, discharge plans",
      shownAnswer: "Cane with supervision in 4 weeks; basic-needs communication in 6 weeks",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Both goals come from the physician orders, and each names a result and a time frame.",
      source: "42 CFR 484.60(a)(2)(xiv)",
      evidence: [
        { page: "Physician Orders", quote: "Goals: patient ambulates with quad cane and supervision within 4 weeks." },
        { page: POC, quote: "Patient ambulates with quad cane and supervision within 4 weeks." },
      ],
      nextStep: NO_ACTION,
    },
  ],

  sdohAnswer: [],
  sdohNotCoded: [
    {
      fromItem: "B1300",
      response: "0 – Never",
      wouldBeCode: "Z55.6",
      reason: "B1300 is 0 (Never). Aphasia makes speaking hard, but he answered for himself, and his answer supports no code.",
    },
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
      reason: "M1100 is row B: he lives with his spouse, so Z60.2 does not apply.",
    },
    {
      fromItem: "A1255",
      response: "1 – No",
      wouldBeCode: "Z59.82",
      reason: "A1255 is 1 (No). Careful: in A1255, 0 means Yes and 1 means No.",
    },
  ],

  learningPoints: [
    "Locators 11 and 13 must follow the final coding sequence; when the draft swaps them, the coder fixes both.",
    "A GG code of 06 means no helper at all; \"moderate assistance\" in the chart conflicts with it, and the clinician decides the right code.",
    "Leaving Step 5 empty can be the right answer: none of the four interview answers here supports an SDOH code.",
  ],

  reviewedBy: "pending",
};

export default review;
