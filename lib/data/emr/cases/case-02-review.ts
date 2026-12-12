// EMR v3 — case-02's OASIS review, Plan of Care review and SDOH key.
// Fictional patient. Response labels follow the CMS OASIS-E2 Guidance Manual
// (effective 2026-04-01; a US government work); everything else is original.
//
// Seeded findings (2): M1028 (OASIS, flag to clinician); Locator 15 (flag to
// clinician). Every other item is consistent on purpose.
import type { CaseReview } from "../types";
import { oasisHead, pocFoot, pocHead } from "../reviewPages";

const OASIS_1 = "OASIS-E2 Excerpt (1 of 2)";
const OASIS_2 = "OASIS-E2 Excerpt (2 of 2)";
const POC = "Plan of Care (CMS-485 Style)";
const NO_ACTION = "No action. Move on to the next item.";
const head = { kind: "START OF CARE" as const, patient: "Harold Benson", mrn: "DEMO-0002", date: "2027-02-04", clinician: "J. Okafor, RN" };

const review: CaseReview = {
  docs: [
    {
      pageTitle: OASIS_1,
      docType: "oasis-excerpt",
      date: "2027-02-04",
      lines: [
        ...oasisHead(head, 1),
        "## M1021 / M1023 Diagnoses and symptom control",
        "Row | Diagnosis as written by the clinician | ICD-10-CM | Symptom control rating",
        "M1021 a | Type 2 diabetes mellitus with diabetic chronic kidney disease | E11.22 | 3",
        "M1023 b | Chronic kidney disease, stage 3 | N18.30 | 1",
        "M1023 c | Long-term (current) use of insulin | Z79.4 | —",
        "## M1028 Active diagnoses",
        "M1028 Active diagnoses | Checked: 3 – None of the above",
        "## M1033 Risk for hospitalization",
        "M1033 Risk for hospitalization | Checked: 6 – Reported or observed history of difficulty complying with any medical instructions in the past 3 months; 7 – Currently taking 5 or more medications",
      ],
    },
    {
      pageTitle: OASIS_2,
      docType: "oasis-excerpt",
      date: "2027-02-04",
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
        "## K0520 Nutritional approaches",
        "K0520 Nutritional approaches, column 1 On admission | Checked: D – Therapeutic diet",
        "## O0110 Special treatments, procedures and programs",
        "O0110 Special treatments, column a On admission | Checked: Z1 – None of the above",
        "## Patient interview items",
        "B1300 Health literacy | Response: 1 – Rarely",
        "Clinician comment (B1300): he says he rarely needs help with written instructions; the trouble is seeing the small lines on the syringe.",
        "D0700 Social isolation | Response: 0 – Never",
        "M1100 Patient living situation | A – Patient lives alone; 04 – Occasional/short-term assistance (daughter visits twice weekly)",
        "A1255 Transportation | Response: 1 – No",
      ],
    },
    {
      pageTitle: POC,
      docType: "poc-485",
      date: "2027-02-04",
      lines: [
        ...pocHead({ mbi: "DEMO-MBI-0002", soc: "2027-02-04", mrn: "DEMO-0002", patient: "Benson, Harold, 27 Sample Avenue, Demo City", dob: "1955-09-17", sex: "M" }),
        "10. Medications: Insulin glargine 24 units subcutaneously once daily at bedtime; Insulin lispro sliding scale subcutaneously before meals per sliding scale; Lisinopril 20 mg by mouth once daily; Atorvastatin 40 mg by mouth once daily at bedtime; Sodium bicarbonate 650 mg by mouth twice daily.",
        "11. Principal diagnosis: E11.22 Type 2 diabetes mellitus with diabetic chronic kidney disease.",
        "12. Surgical procedures: none.",
        "13. Other pertinent diagnoses: N18.30 Chronic kidney disease, stage 3 unspecified; Z79.4 Long term (current) use of insulin.",
        "14. DME and supplies: glucose meter and test strips; magnifying insulin-dose device.",
        "15. Safety measures: fall precautions; non-skid footwear.",
        "16. Nutritional requirements: renal-appropriate diabetic diet; dietitian evaluation.",
        "17. Allergies: NKDA.",
        "18A. Functional limitations: B Other (vision changes).",
        "18B. Activities permitted: up as tolerated.",
        "19. Mental status: oriented.",
        "20. Prognosis: fair.",
        "21. Orders: SN 3 visits a week for 2 weeks for diabetes self-management education, insulin technique review and glucose monitoring teaching; notify physician if blood glucose under 70 or over 300 mg/dL. Dietitian 1 evaluation visit for renal-appropriate diabetic diet teaching.",
        "22. Goals, rehab potential, discharge plans: Patient demonstrates correct, independent insulin administration technique within 2 weeks. Rehab potential: good. Discharge when goals are met.",
        ...pocFoot({ nurse: "J. Okafor, RN", date: "2027-02-04", physician: "Dr. Priya Anand, MD" }),
      ],
    },
  ],

  oasisReview: [
    {
      itemId: "M1021",
      label: "Primary diagnosis and symptom control rating",
      shownAnswer: "E11.22, rating 3",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Row a lists E11.22, the same principal code as the final coding, and the clinic note's assessment line supports it. The symptom control rating is the clinician's judgment; the coder flags it only when the chart clearly contradicts it.",
      source: "OASIS-E2 Guidance Manual, M1021, pp. 175–178; ICD-10-CM Official Guidelines I.A.15",
      evidence: [
        { page: OASIS_1, quote: "M1021 a | Type 2 diabetes mellitus with diabetic chronic kidney disease | E11.22 | 3" },
        { page: "Hospital Discharge Summary", quote: "Assessment: type 2 diabetes mellitus with diabetic chronic kidney disease, stage 3, long-term insulin use." },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["E11.22"],
    },
    {
      itemId: "M1023",
      label: "Other diagnoses and symptom control ratings",
      shownAnswer: "N18.30 (rating 1); Z79.4 (no rating)",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Rows b and c match the final coding: N18.30 for the stage and Z79.4 for long-term insulin. Z79.4 correctly has no symptom control rating, because the manual gives no rating to a Z code.",
      source: "OASIS-E2 Guidance Manual, M1023, pp. 175–178; ICD-10-CM Official Guidelines I.C.4.a.3",
      evidence: [
        { page: OASIS_1, quote: "M1023 b | Chronic kidney disease, stage 3 | N18.30 | 1" },
        { page: OASIS_1, quote: "M1023 c | Long-term (current) use of insulin | Z79.4 | —" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["N18.30", "Z79.4"],
    },
    {
      itemId: "M1028",
      label: "Active diagnoses: 1 PVD or PAD, 2 Diabetes mellitus (DM), 3 None of the above",
      shownAnswer: "3 – None of the above",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "The referral and the clinic note document type 2 diabetes that is being actively treated, and E11.22 is the principal code. The manual says to select 2 when the record documents diabetes, so 3 conflicts with the chart.",
      source: "OASIS-E2 Guidance Manual, M1028, pp. 178–180",
      evidence: [
        { page: OASIS_1, quote: "M1028 Active diagnoses | Checked: 3 – None of the above" },
        { page: "Referral / Intake", quote: "type 2 diabetes mellitus with diabetic chronic kidney disease, stage 3, on insulin" },
      ],
      nextStep: "Send J. Okafor, RN: \"M1028 is marked 3 (None of the above). The referral and the clinic note document type 2 diabetes on insulin. Please review M1028 against these notes and update it if your assessment supports a change.\"",
      keyResponses: ["2"],
    },
    {
      itemId: "M1033",
      label: "Risk for hospitalization (responses 1–10; 10 \"None of the above\" stands alone)",
      shownAnswer: "6 and 7",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The clinic note documents that he adjusted his insulin by feel instead of following the sliding scale, which fits response 6. The Medication Profile lists five medicines, which fits response 7.",
      source: "OASIS-E2 Guidance Manual, M1033, pp. 181–183",
      evidence: [
        { page: "Hospital Discharge Summary", quote: "patient reports self-adjusting insulin doses without following the prescribed sliding scale" },
        { page: "Medication Profile", quote: "Sodium bicarbonate 650 mg by mouth twice daily" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["6", "7"],
    },
    {
      itemId: "M1311",
      label: "Unhealed pressure ulcers/injuries at each stage (Stage 2, 3, 4, unstageable rows)",
      shownAnswer: "0 in every row",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The SOC visit note records intact skin with no wounds, so every row is 0.",
      source: "OASIS-E2 Guidance Manual, M1311, pp. 207–210",
      evidence: [
        { page: "SOC Visit Note", quote: "Skin: intact, no wounds, no injection-site irritation noted." },
        { page: OASIS_2, quote: "A1 Stage 2 | 0" },
      ],
      nextStep: NO_ACTION,
      keyResponses: [],
    },
    {
      itemId: "K0520",
      label: "Nutritional approaches on admission",
      shownAnswer: "D – Therapeutic diet",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The physician orders a renal-appropriate diabetic diet with a dietitian visit, which is a prescribed therapeutic diet. K0520 D matches.",
      source: "OASIS-E2 Guidance Manual, K0520, pp. 198–201",
      evidence: [
        { page: OASIS_2, quote: "K0520 Nutritional approaches, column 1 On admission | Checked: D – Therapeutic diet" },
        { page: "Physician Orders", quote: "Dietitian: one evaluation visit for renal-appropriate diabetic diet teaching" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["D"],
    },
    {
      itemId: "O0110",
      label: "Special treatments, procedures and programs on admission",
      shownAnswer: "Z1 – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "His insulin is given under the skin, not by IV, and no page shows oxygen, dialysis or IV access. Z1 is right.",
      source: "OASIS-E2 Guidance Manual, O0110, pp. 243–246",
      evidence: [
        { page: "Medication Profile", quote: "Insulin glargine 24 units subcutaneously once daily at bedtime" },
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
      shownAnswer: "Five medicines, same doses as the Medication Profile",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 10 lists the same five medicines, doses and times as the Medication Profile.",
      source: "42 CFR 484.60(a)(2)(x)",
      evidence: [
        { page: POC, quote: "Insulin glargine 24 units subcutaneously once daily at bedtime; Insulin lispro sliding scale" },
        { page: "Medication Profile", quote: "Lisinopril 20 mg by mouth once daily" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "11",
      label: "Principal diagnosis",
      shownAnswer: "E11.22",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 11 shows E11.22, the same principal code as the final coding and M1021.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines I.A.15",
      evidence: [{ page: POC, quote: "11. Principal diagnosis: E11.22" }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "13",
      label: "Other pertinent diagnoses",
      shownAnswer: "N18.30; Z79.4",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 13 lists N18.30 and Z79.4 in the same order as the final coding and M1023.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines I.C.4.a.3",
      evidence: [{ page: POC, quote: "13. Other pertinent diagnoses: N18.30" }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "14",
      label: "DME and supplies",
      shownAnswer: "Glucose meter and test strips; magnifying insulin-dose device",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The clinic nurse note shows he has a glucose meter, and the SOC visit note records the magnifying device the nurse provided. Locator 14 lists both.",
      source: "42 CFR 484.60(a)(2)(iii)",
      evidence: [
        { page: "SOC Visit Note", quote: "Provided a magnifying insulin-dose device" },
        { page: "Clinic Nurse Note", quote: "Brought his glucose meter and a paper log." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "15",
      label: "Safety measures",
      shownAnswer: "Fall precautions; non-skid footwear",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "The physician orders add two safety measures for his poor vision: a lighting review where he prepares insulin, and a pill organizer. Locator 15 leaves both out.",
      source: "42 CFR 484.60(a)(2)(xi)",
      evidence: [
        { page: POC, quote: "15. Safety measures: fall precautions; non-skid footwear." },
        { page: "Physician Orders", quote: "Safety: review home for adequate lighting near the medication and insulin preparation area" },
      ],
      nextStep: "Send J. Okafor, RN: \"Locator 15 lists fall precautions and non-skid footwear. The physician orders also list a lighting review near the insulin preparation area and a pill organizer. Please review Locator 15 against the orders.\"",
    },
    {
      itemId: "16",
      label: "Nutritional requirements",
      shownAnswer: "Renal-appropriate diabetic diet; dietitian evaluation",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 16 matches the diet in the physician orders and agrees with K0520 D on the OASIS excerpt.",
      source: "42 CFR 484.60(a)(2)(ix)",
      evidence: [
        { page: POC, quote: "16. Nutritional requirements: renal-appropriate diabetic diet; dietitian evaluation." },
        { page: "Physician Orders", quote: "Dietitian: one evaluation visit for renal-appropriate diabetic diet teaching" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "21",
      label: "Orders: disciplines, frequency, treatments",
      shownAnswer: "SN 3 a week × 2 weeks; dietitian 1 visit; glucose call parameters",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 21 matches the physician orders: nursing three times a week for 2 weeks, one dietitian visit, and the same glucose call parameters.",
      source: "42 CFR 484.60(a)(2)(iv)",
      evidence: [
        { page: "Physician Orders", quote: "Skilled nursing: three times weekly for 2 weeks, then reassess and reduce as appropriate." },
        { page: POC, quote: "21. Orders: SN 3 visits a week for 2 weeks" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "22",
      label: "Goals, rehab potential, discharge plans",
      shownAnswer: "Independent insulin technique within 2 weeks",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 22 copies the physician's goal, which names what he must do and by when.",
      source: "42 CFR 484.60(a)(2)(xiv)",
      evidence: [
        { page: "Physician Orders", quote: "Goals: patient demonstrates correct, independent insulin administration technique within 2 weeks." },
        { page: POC, quote: "22. Goals, rehab potential, discharge plans: Patient demonstrates correct, independent insulin administration technique within 2 weeks." },
      ],
      nextStep: NO_ACTION,
    },
  ],

  sdohAnswer: [
    {
      code: "Z60.2",
      fromItem: "M1100",
      response: "A – Patient lives alone",
      why: "M1100 is row A: he lives alone, and his daughter visits twice a week. Common agency mapping: M1100 row A → Z60.2. Follow your agency's policy.",
      source: "ICD-10-CM Official Guidelines I.B.14; OASIS-E2 Guidance Manual, M1100, pp. 117–118",
    },
  ],
  sdohNotCoded: [
    {
      fromItem: "B1300",
      response: "1 – Rarely",
      wouldBeCode: "Z55.6",
      reason: "B1300 is 1 (Rarely). His trouble is seeing the syringe lines, which is vision, not health literacy. Only B1300 answers 2, 3 or 4 lead to Z55.6.",
    },
    {
      fromItem: "D0700",
      response: "0 – Never",
      wouldBeCode: "Z60.4",
      reason: "D0700 is 0 (Never). Living alone is coded from M1100, not from D0700. Z60.4's official title is 'Social exclusion and rejection'. This is a common agency mapping for loneliness/isolation; some agencies don't code it. Follow your agency's policy.",
    },
    {
      fromItem: "A1255",
      response: "1 – No",
      wouldBeCode: "Z59.82",
      reason: "A1255 is 1 (No). Taking a taxi to the clinic is not a lack of transportation. Careful: in A1255, 0 means Yes and 1 means No.",
    },
  ],

  learningPoints: [
    "When the record documents diabetes, M1028 must include 2. A diabetes code in the final coding and M1028 = 3 cannot both be right, so send the evidence to the clinician.",
    "Locator 15 must carry every safety measure the physician ordered, not only the standard fall precautions.",
    "Code SDOH from the item that asks about it: living alone is Z60.2 from M1100, and a vision problem is not a health-literacy answer.",
  ],

  reviewedBy: "pending",
};

export default review;
