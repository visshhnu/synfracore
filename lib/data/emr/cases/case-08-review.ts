// EMR v3 — case-08's OASIS review, Plan of Care review and SDOH key.
// Fictional patient. Response labels follow the CMS OASIS-E2 Guidance Manual
// (effective 2026-04-01; a US government work); everything else is original.
//
// This is the physician-query case: the coding key holds the codes until the
// heart failure type is clarified, so both drafts hold their diagnosis rows
// too and no diagnosis code is reviewed here.
// Seeded findings (3): M1033 and K0520 (OASIS, flag to clinician); Locator 21
// (flag to clinician).
import type { CaseReview } from "../types";
import { oasisHead, pocFoot, pocHead } from "../reviewPages";

const OASIS_1 = "OASIS-E2 Excerpt (1 of 2)";
const OASIS_2 = "OASIS-E2 Excerpt (2 of 2)";
const POC = "Plan of Care (CMS-485 Style)";
const NO_ACTION = "No action. Move on to the next item.";
const head = { kind: "START OF CARE" as const, patient: "Charles Dupree", mrn: "DEMO-0008", date: "2027-01-29", clinician: "S. Whitfield, RN" };

const review: CaseReview = {
  docs: [
    {
      pageTitle: OASIS_1,
      docType: "oasis-excerpt",
      date: "2027-01-29",
      lines: [
        ...oasisHead(head, 1),
        "## M1021 / M1023 Diagnoses and symptom control",
        "M1021/M1023 | Rows held until the physician clarifies the heart failure type and acuity (see the coding step).",
        "## M1028 Active diagnoses",
        "M1028 Active diagnoses | Checked: 2 – Diabetes mellitus (DM)",
        "## M1033 Risk for hospitalization",
        "M1033 Risk for hospitalization | Checked: 7 – Currently taking 5 or more medications",
      ],
    },
    {
      pageTitle: OASIS_2,
      docType: "oasis-excerpt",
      date: "2027-01-29",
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
        "GG0170J Walk 50 feet with two turns | 06",
        "## K0520 Nutritional approaches",
        "K0520 Nutritional approaches, column 1 On admission | Checked: Z – None of the above",
        "## O0110 Special treatments, procedures and programs",
        "O0110 Special treatments, column a On admission | Checked: Z1 – None of the above",
        "## Patient interview items",
        "B1300 Health literacy | Response: 3 – Often",
        "Clinician comment (B1300): he says he often has his son explain the papers he brings home from the doctor.",
        "D0700 Social isolation | Response: 0 – Never",
        "M1100 Patient living situation | B – Patient lives with other person(s) in the home; 08 – Regular nighttime (adult son works days)",
        "A1255 Transportation | Response: 1 – No",
      ],
    },
    {
      pageTitle: POC,
      docType: "poc-485",
      date: "2027-01-29",
      lines: [
        ...pocHead({ mbi: "DEMO-MBI-0008", soc: "2027-01-29", mrn: "DEMO-0008", patient: "Dupree, Charles, 63 Sample Boulevard, Demo City", dob: "1946-03-03", sex: "M" }),
        "10. Medications: Furosemide 40 mg by mouth once daily; Lisinopril 10 mg by mouth once daily; Metformin 500 mg by mouth twice daily with meals; Atorvastatin 20 mg by mouth once daily at bedtime.",
        "11. Principal diagnosis: held until the physician clarifies the heart failure type and acuity.",
        "12. Surgical procedures: none.",
        "13. Other pertinent diagnoses: held with Locator 11.",
        "14. DME and supplies: rolling walker.",
        "15. Safety measures: fall precautions; non-skid footwear; rolling walker fit and condition checked; trip hazards reviewed.",
        "16. Nutritional requirements: low-sodium diet, 2 gram sodium restriction; fluid intake reviewed with patient and son.",
        "17. Allergies: NKDA.",
        "18A. Functional limitations: 7 Ambulation; A Dyspnea with minimal exertion.",
        "18B. Activities permitted: up as tolerated with rolling walker.",
        "19. Mental status: oriented.",
        "20. Prognosis: fair.",
        "21. Orders: SN 3 visits a week for 4 weeks for cardiac disease management, medication teaching and daily weight-log review; notify physician if weight gain over 2 lbs in 1 day or 3 lbs in 3 days, SBP under 90 or over 180, HR under 50 or over 110.",
        "22. Goals, rehab potential, discharge plans: Patient and caregiver verbalize understanding of weight-monitoring parameters within 2 weeks. Patient demonstrates correct daily weight-log technique within 1 week. Rehab potential: fair. Discharge when goals are met.",
        ...pocFoot({ nurse: "S. Whitfield, RN", date: "2027-01-29", physician: "Dr. Yvonne Tran, MD" }),
      ],
    },
  ],

  oasisReview: [
    {
      itemId: "M1028",
      label: "Active diagnoses: 1 PVD or PAD, 2 Diabetes mellitus (DM), 3 None of the above",
      shownAnswer: "2 – Diabetes mellitus (DM)",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The discharge summary documents type 2 diabetes, and the orders continue metformin and glucose checks. M1028 does not wait for the heart failure answer, so 2 is right now.",
      source: "OASIS-E2 Guidance Manual, M1028, pp. 178–180",
      evidence: [
        { page: "Hospital Discharge Summary", quote: "Discharge diagnosis: CHF. Hypertension. Type 2 diabetes mellitus." },
        { page: OASIS_1, quote: "M1028 Active diagnoses | Checked: 2 – Diabetes mellitus (DM)" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["2"],
    },
    {
      itemId: "M1033",
      label: "Risk for hospitalization (responses 1–10; 10 \"None of the above\" stands alone)",
      shownAnswer: "7 – Currently taking 5 or more medications",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "Response 7 needs 5 or more medications on the reconciled profile. The Medication Profile and the SOC visit note's reconciliation both list four, so 7 conflicts with the chart.",
      source: "OASIS-E2 Guidance Manual, M1033, pp. 181–183",
      evidence: [
        { page: OASIS_1, quote: "M1033 Risk for hospitalization | Checked: 7 – Currently taking 5 or more medications" },
        { page: "SOC Visit Note", quote: "reviewed furosemide, lisinopril, metformin, and atorvastatin purposes and timing" },
      ],
      nextStep: "Send S. Whitfield, RN: \"M1033 has response 7 checked. The Medication Profile and the SOC medication reconciliation list four medicines. Please review M1033 against the reconciled profile.\"",
    },
    {
      itemId: "M1311",
      label: "Unhealed pressure ulcers/injuries at each stage (Stage 2, 3, 4, unstageable rows)",
      shownAnswer: "0 in every row",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The SOC visit note records intact skin with no pressure areas, so every row is 0.",
      source: "OASIS-E2 Guidance Manual, M1311, pp. 207–210",
      evidence: [
        { page: "SOC Visit Note", quote: "Skin: intact, no pressure areas, no breakdown noted." },
        { page: OASIS_2, quote: "A1 Stage 2 | 0" },
      ],
      nextStep: NO_ACTION,
      keyResponses: [],
    },
    {
      itemId: "GG0170J",
      label: "Walk 50 feet with two turns — SOC performance (06 independent … 01 dependent)",
      shownAnswer: "06 – Independent",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The SOC code comes from the agency's own assessment, not the hospital's. The SOC History & Physical records him walking with his rolling walker and independent, so 06 fits.",
      source: "OASIS-E2 Guidance Manual, GG0170J, p. 163; coding scale pp. 146–147",
      evidence: [
        { page: "History & Physical", quote: "Functional status: ambulates with rolling walker, independent in most ADLs." },
        { page: OASIS_2, quote: "GG0170J Walk 50 feet with two turns | 06" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "K0520",
      label: "Nutritional approaches on admission",
      shownAnswer: "Z – None of the above",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "The physician orders a low-sodium diet with a 2 gram sodium restriction, which is a prescribed therapeutic diet. K0520 marks none of the above.",
      source: "OASIS-E2 Guidance Manual, K0520, pp. 198–201",
      evidence: [
        { page: OASIS_2, quote: "K0520 Nutritional approaches, column 1 On admission | Checked: Z – None of the above" },
        { page: "Physician Orders", quote: "Diet: low-sodium diet, 2 gram sodium restriction, fluid intake reviewed with patient and son." },
      ],
      nextStep: "Send S. Whitfield, RN: \"K0520 is marked Z (None of the above). The physician orders a low-sodium diet with a 2 gram sodium restriction. Please review K0520 against the orders.\"",
      keyResponses: ["D"],
    },
    {
      itemId: "O0110",
      label: "Special treatments, procedures and programs on admission",
      shownAnswer: "Z1 – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The IV furosemide was given in the hospital and stopped before discharge, and he is on room air. No home treatment on the O0110 list applies, so Z1 is right.",
      source: "OASIS-E2 Guidance Manual, O0110, pp. 243–246",
      evidence: [
        { page: "History & Physical", quote: "O2 sat 97% room air" },
        { page: OASIS_2, quote: "O0110 Special treatments, column a On admission | Checked: Z1 – None of the above" },
      ],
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
      whyPlain: "Locator 10 lists the same four medicines, doses and times as the Medication Profile.",
      source: "42 CFR 484.60(a)(2)(x)",
      evidence: [
        { page: POC, quote: "Metformin 500 mg by mouth twice daily with meals" },
        { page: "Medication Profile", quote: "Metformin 500 mg by mouth twice daily with meals" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "14",
      label: "DME and supplies",
      shownAnswer: "Rolling walker",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The referral and the SOC History & Physical document a rolling walker, and no other equipment is ordered.",
      source: "42 CFR 484.60(a)(2)(iii)",
      evidence: [
        { page: "Referral / Intake", quote: "independent with a rolling walker" },
        { page: POC, quote: "14. DME and supplies: rolling walker." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "15",
      label: "Safety measures",
      shownAnswer: "Fall precautions; non-skid footwear; walker check; trip hazards",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 15 carries every safety measure in the physician orders.",
      source: "42 CFR 484.60(a)(2)(xi)",
      evidence: [
        { page: "Physician Orders", quote: "Safety: fall precautions, non-skid footwear, review of rolling walker fit and condition, home environment check for trip hazards." },
        { page: POC, quote: "15. Safety measures: fall precautions; non-skid footwear" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "16",
      label: "Nutritional requirements",
      shownAnswer: "Low-sodium diet, 2 gram sodium restriction",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 16 matches the diet order. It also shows that K0520 on the OASIS excerpt disagrees with the same orders.",
      source: "42 CFR 484.60(a)(2)(ix)",
      evidence: [
        { page: "Physician Orders", quote: "Diet: low-sodium diet, 2 gram sodium restriction" },
        { page: POC, quote: "16. Nutritional requirements: low-sodium diet, 2 gram sodium restriction" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "18A",
      label: "Functional limitations",
      shownAnswer: "7 Ambulation; A Dyspnea with minimal exertion",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "He walks with a rolling walker and reports breathlessness with activity, so both limitations fit.",
      source: "42 CFR 484.60(a)(2)(vii)",
      evidence: [
        { page: "History & Physical", quote: "mild DOE with activity" },
        { page: POC, quote: "18A. Functional limitations: 7 Ambulation; A Dyspnea with minimal exertion." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "21",
      label: "Orders: disciplines, frequency, treatments",
      shownAnswer: "SN 3 a week × 4 weeks; call parameters",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "The physician orders nursing twice a week for 4 weeks, and the agency's visit schedule books 2 visits a week. Locator 21 says 3 a week.",
      source: "42 CFR 484.60(a)(2)(iv)",
      evidence: [
        { page: POC, quote: "21. Orders: SN 3 visits a week for 4 weeks" },
        { page: "Physician Orders", quote: "Skilled nursing: twice weekly for 4 weeks, then reassess." },
        { page: "Visit Schedule", quote: "Skilled nursing (SN): 2 visits a week for 4 weeks, then reassess." },
      ],
      nextStep: "Send S. Whitfield, RN: \"Locator 21 says SN 3 visits a week for 4 weeks. The physician orders and the visit schedule say twice weekly for 4 weeks. Please review the frequency in Locator 21.\"",
    },
    {
      itemId: "22",
      label: "Goals, rehab potential, discharge plans",
      shownAnswer: "Weight parameters in 2 weeks; weight-log technique in 1 week",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Both goals come from the physician orders, and each names a result and a time frame.",
      source: "42 CFR 484.60(a)(2)(xiv)",
      evidence: [
        { page: "Physician Orders", quote: "Patient demonstrates correct daily weight-log technique within 1 week." },
        { page: POC, quote: "Patient demonstrates correct daily weight-log technique within 1 week." },
      ],
      nextStep: NO_ACTION,
    },
  ],

  sdohAnswer: [
    {
      code: "Z55.6",
      fromItem: "B1300",
      response: "3 – Often",
      why: "B1300 is 3 (Often), a positive screen. The clinician's comment documents the problem: he often has his son explain the papers he brings home from the doctor.",
      source: "ICD-10-CM Official Guidelines I.B.14, I.C.21.c.17; FY 2027 ICD-10-CM Index: Problem, health literacy; OASIS-E2 Guidance Manual, B1300, pp. 70–71",
      evidence: { page: "OASIS-E2 Excerpt (2 of 2)", quote: "often has his son explain the papers" },
    },
  ],
  sdohNotCoded: [
    {
      fromItem: "D0700",
      response: "0 – Never",
      wouldBeCode: "Z60.4",
      reason: "D0700 is 0 (Never), so no code. If a positive answer is documented as social isolation, the FY 2027 Index (Isolation, social) leads to Z60.4; loneliness alone indexes to R45.89, which needs the provider's documentation.",
    },
    {
      fromItem: "M1100",
      response: "B – Patient lives with other person(s) in the home",
      wouldBeCode: "Z60.2",
      reason: "M1100 is row B: he lives with his adult son. Being alone during the son's work hours is still living with others.",
    },
    {
      fromItem: "A1255",
      response: "1 – No",
      wouldBeCode: "Z59.82",
      reason: "A1255 is 1 (No). Careful: in A1255, 0 means Yes and 1 means No.",
    },
  ],

  learningPoints: [
    "A pending physician question holds the diagnosis rows, not the rest of the review: M1028, K0520 and the Plan of Care can still be checked.",
    "Count the reconciled Medication Profile before accepting M1033 response 7; four medicines do not meet it.",
    "A diet order with a sodium limit is a therapeutic diet, so K0520 must show D when Locator 16 shows that diet.",
  ],

  reviewedBy: "pending",
};

export default review;
