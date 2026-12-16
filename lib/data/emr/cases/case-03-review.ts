// EMR v3 — case-03's OASIS review, Plan of Care review and SDOH key.
// Fictional patient. Response labels follow the CMS OASIS-E2 Guidance Manual
// (effective 2026-04-01; a US government work); everything else is original.
//
// Seeded findings (2): M1021 (fix code: an external-cause code in row a);
// GG0170J (flag to clinician). This is the case with ZERO Plan of Care
// findings: every locator is consistent on purpose.
import type { CaseReview } from "../types";
import { oasisHead, pocFoot, pocHead } from "../reviewPages";

const OASIS_1 = "OASIS-E2 Excerpt (1 of 2)";
const OASIS_2 = "OASIS-E2 Excerpt (2 of 2)";
const POC = "Plan of Care (CMS-485 Style)";
const NO_ACTION = "No action. Move on to the next item.";
const head = { kind: "START OF CARE" as const, patient: "Dorothy Kessler", mrn: "DEMO-0003", date: "2027-03-11", clinician: "L. Marsh, RN" };

const review: CaseReview = {
  docs: [
    {
      pageTitle: OASIS_1,
      docType: "oasis-excerpt",
      date: "2027-03-11",
      lines: [
        ...oasisHead(head, 1),
        "## M1021 / M1023 Diagnoses and symptom control",
        "Row | Diagnosis as written by the clinician | ICD-10-CM | Symptom control rating",
        "M1021 a | Fall at home, subsequent encounter | W19.XXXD | —",
        "M1023 b | Closed fracture of the neck of the right femur, routine healing | S72.001D | 1",
        "## M1028 Active diagnoses",
        "M1028 Active diagnoses | Checked: 3 – None of the above",
        "## M1033 Risk for hospitalization",
        "M1033 Risk for hospitalization | Checked: 1 – History of falls (2 or more falls — or any fall with an injury — in the past 12 months)",
      ],
    },
    {
      pageTitle: OASIS_2,
      docType: "oasis-excerpt",
      date: "2027-03-11",
      lines: [
        ...oasisHead(head, 2),
        "## GG0170 Mobility — SOC performance",
        "Item | Code",
        "GG0170J Walk 50 feet with two turns | 06",
        "## K0520 Nutritional approaches",
        "K0520 Nutritional approaches, column 1 On admission | Checked: Z – None of the above",
        "## O0110 Special treatments, procedures and programs",
        "O0110 Special treatments, column a On admission | Checked: Z1 – None of the above",
        "## Patient interview items",
        "B1300 Health literacy | Response: 4 – Always",
        "Clinician comment (B1300): she says she always has her daughter read and explain the instructions from the doctor's office.",
        "D0700 Social isolation | Response: 1 – Rarely",
        "M1100 Patient living situation | A – Patient lives alone; 04 – Occasional/short-term assistance (daughter phones daily, visits twice weekly)",
        "A1255 Transportation | Response: 7 – Patient declines to respond",
      ],
    },
    {
      pageTitle: POC,
      docType: "poc-485",
      date: "2027-03-11",
      lines: [
        ...pocHead({ mbi: "DEMO-MBI-0003", soc: "2027-03-11", mrn: "DEMO-0003", patient: "Kessler, Dorothy, 8 Sample Court, Demo City", dob: "1943-11-05", sex: "F" }),
        "10. Medications: Acetaminophen 650 mg by mouth every 6 hours as needed for pain; Vitamin D3 2000 units by mouth once daily; Calcium carbonate 500 mg by mouth twice daily; Alendronate 70 mg by mouth once weekly.",
        "11. Principal diagnosis: S72.001D Fracture of unspecified part of neck of right femur, subsequent encounter for closed fracture with routine healing.",
        "12. Surgical procedures: internal fixation of the right hip with cannulated screws, about 6 weeks before start of care.",
        "13. Other pertinent diagnoses: none.",
        "14. DME and supplies: front-wheeled walker; raised toilet seat; shower chair.",
        "15. Safety measures: fall precautions; review of home environment for hazards; non-skid footwear.",
        "16. Nutritional requirements: no diet order received.",
        "17. Allergies: NKDA.",
        "18A. Functional limitations: 7 Ambulation.",
        "18B. Activities permitted: weight-bearing as tolerated with the front-wheeled walker.",
        "19. Mental status: oriented.",
        "20. Prognosis: good.",
        "21. Orders: SN 1 visit a week for 3 weeks for medication management, fall-risk reassessment and monitoring for fracture complications. PT 2-3 visits a week for 4 weeks for progressive weight-bearing, gait training with the walker, strengthening and balance.",
        "22. Goals, rehab potential, discharge plans: Patient ambulates 50 feet with front-wheeled walker and supervision within 2 weeks. Patient and caregiver verbalize signs and symptoms of fracture complication to report within 1 week. Rehab potential: good. Discharge when goals are met.",
        ...pocFoot({ nurse: "L. Marsh, RN", date: "2027-03-11", physician: "Dr. Samuel Okonjo, MD" }),
      ],
    },
  ],

  oasisReview: [
    {
      itemId: "M1021",
      label: "Primary diagnosis and symptom control rating",
      shownAnswer: "W19.XXXD (fall), no rating",
      status: "inconsistent",
      correctAction: "fix code",
      whyPlain: "Row a holds W19.XXXD, a fall code, and the manual does not allow V, W, X or Y codes in M1021. The healing fracture is the focus of care, and S72.001D is the principal code in the final coding.",
      source: "OASIS-E2 Guidance Manual, M1021, pp. 175–178; ICD-10-CM Official Guidelines I.C.19.a",
      evidence: [
        { page: OASIS_1, quote: "M1021 a | Fall at home, subsequent encounter | W19.XXXD | —" },
        { page: "History & Physical", quote: "Assessment: fracture of the neck of the right femur, subsequent encounter, routine healing" },
      ],
      nextStep: "Put S72.001D in M1021 row a so it matches the final coding, and take W19.XXXD off row a. A fall code can only go in M1023, and this case's final coding has none. Tell the clinician about the change in your coding note, because the clinician set the row order.",
      keyResponses: ["S72.001D"],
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
      itemId: "M1033",
      label: "Risk for hospitalization (responses 1–10; 10 \"None of the above\" stands alone)",
      shownAnswer: "1 – History of falls",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Response 1 counts any fall with an injury in the past 12 months, and the referral documents a fall 6 weeks ago that broke her hip. She takes four medicines, so response 7 does not apply.",
      source: "OASIS-E2 Guidance Manual, M1033, pp. 181–183",
      evidence: [
        { page: "Referral / Intake", quote: "patient fell at home 6 weeks ago, sustained a closed fracture of the neck of the right femur" },
        { page: OASIS_1, quote: "M1033 Risk for hospitalization | Checked: 1 – History of falls" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["1"],
    },
    {
      itemId: "GG0170J",
      label: "Walk 50 feet with two turns — SOC performance (06 independent … 01 dependent)",
      shownAnswer: "06 – Independent",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "06 means she walks with no help from anyone. The SOC History & Physical and the SOC visit note both say she walks only short distances with the walker and moderate assist.",
      source: "OASIS-E2 Guidance Manual, GG0170J, p. 163; coding scale pp. 146–147",
      evidence: [
        { page: OASIS_2, quote: "GG0170J Walk 50 feet with two turns | 06" },
        { page: "History & Physical", quote: "ambulates short distances with front-wheeled walker and moderate assist" },
        { page: "Physician Orders", quote: "Goals: patient ambulates 50 feet with front-wheeled walker and supervision within 2 weeks." },
      ],
      nextStep: "Send L. Marsh, RN: \"GG0170J is coded 06. The SOC History & Physical and the SOC visit note describe short-distance walking with the walker and moderate assist. Please review GG0170J and confirm the code that reflects her SOC performance.\"",
    },
    {
      itemId: "K0520",
      label: "Nutritional approaches on admission",
      shownAnswer: "Z – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "No page orders a special diet, a feeding tube or IV feeding. Calcium and vitamin D tablets are supplements, not a therapeutic diet, so Z is right.",
      source: "OASIS-E2 Guidance Manual, K0520, pp. 198–201",
      evidence: [
        { page: OASIS_2, quote: "K0520 Nutritional approaches, column 1 On admission | Checked: Z – None of the above" },
        { page: "Medication Profile", quote: "Calcium carbonate 500 mg by mouth twice daily" },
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
      shownAnswer: "Four medicines, same doses as the Medication Profile",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 10 lists the same four medicines, doses and schedules as the Medication Profile.",
      source: "42 CFR 484.60(a)(2)(x)",
      evidence: [
        { page: POC, quote: "Alendronate 70 mg by mouth once weekly." },
        { page: "Medication Profile", quote: "Alendronate 70 mg by mouth once weekly" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "11",
      label: "Principal diagnosis",
      shownAnswer: "S72.001D",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 11 shows S72.001D, the principal code in the final coding. The Plan of Care is right even though M1021 on the OASIS excerpt is not.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines I.C.19.a",
      evidence: [{ page: POC, quote: "11. Principal diagnosis: S72.001D" }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "13",
      label: "Other pertinent diagnoses",
      shownAnswer: "None",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The final coding has no secondary codes, so \"none\" is right. Leaving the fall code off agrees with the final coding.",
      source: "42 CFR 484.60(a)(2)(i)",
      evidence: [{ page: POC, quote: "13. Other pertinent diagnoses: none." }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "14",
      label: "DME and supplies",
      shownAnswer: "Front-wheeled walker; raised toilet seat; shower chair",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The face sheet lists the same three pieces of equipment at home.",
      source: "42 CFR 484.60(a)(2)(iii)",
      evidence: [
        { page: "Patient Face Sheet", quote: "Equipment at home: front-wheeled walker, raised toilet seat, shower chair." },
        { page: POC, quote: "14. DME and supplies: front-wheeled walker; raised toilet seat; shower chair." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "15",
      label: "Safety measures",
      shownAnswer: "Fall precautions; home hazard review; non-skid footwear",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 15 lists the same three safety measures as the physician orders.",
      source: "42 CFR 484.60(a)(2)(xi)",
      evidence: [
        { page: "Physician Orders", quote: "Home safety: fall precautions, review of home environment for hazards, non-skid footwear." },
        { page: POC, quote: "15. Safety measures: fall precautions; review of home environment for hazards; non-skid footwear." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "18A",
      label: "Functional limitations",
      shownAnswer: "7 Ambulation",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "She walks only short distances with a walker and help, so ambulation is the limitation the chart supports.",
      source: "42 CFR 484.60(a)(2)(vii)",
      evidence: [
        { page: "History & Physical", quote: "ambulates short distances with front-wheeled walker and moderate assist" },
        { page: POC, quote: "18A. Functional limitations: 7 Ambulation." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "18B",
      label: "Activities permitted",
      shownAnswer: "Weight-bearing as tolerated with the walker",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The surgeon cleared her to bear weight as tolerated with the front-wheeled walker, and Locator 18B says the same.",
      source: "42 CFR 484.60(a)(2)(viii)",
      evidence: [
        { page: "Face-to-Face Encounter", quote: "Patient cleared to progress to weight-bearing as tolerated with the front-wheeled walker" },
        { page: POC, quote: "18B. Activities permitted: weight-bearing as tolerated with the front-wheeled walker." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "21",
      label: "Orders: disciplines, frequency, treatments",
      shownAnswer: "SN 1 a week × 3 weeks; PT 2-3 a week × 4 weeks",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 21 matches the physician orders and the visit schedule: nursing once a week for 3 weeks and therapy 2-3 times a week for 4 weeks.",
      source: "42 CFR 484.60(a)(2)(iv)",
      evidence: [
        { page: "Physician Orders", quote: "Physical therapy: 2-3 times weekly for 4 weeks." },
        { page: POC, quote: "21. Orders: SN 1 visit a week for 3 weeks" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "22",
      label: "Goals, rehab potential, discharge plans",
      shownAnswer: "Walk 50 feet with walker and supervision in 2 weeks; teach-back in 1 week",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Both goals come straight from the physician orders, and each names a result and a time frame.",
      source: "42 CFR 484.60(a)(2)(xiv)",
      evidence: [
        { page: "Physician Orders", quote: "Goals: patient ambulates 50 feet with front-wheeled walker and supervision within 2 weeks." },
        { page: POC, quote: "22. Goals, rehab potential, discharge plans: Patient ambulates 50 feet with front-wheeled walker and supervision within 2 weeks." },
      ],
      nextStep: NO_ACTION,
    },
  ],

  sdohAnswer: [
    {
      code: "Z55.6",
      fromItem: "B1300",
      response: "4 – Always",
      why: "B1300 is 4 (Always), a positive screen. The clinician's comment documents the problem: she always has her daughter read and explain the instructions from the doctor's office.",
      source: "ICD-10-CM Official Guidelines I.B.14, I.C.21.c.17; FY 2027 ICD-10-CM Index: Problem, health literacy; OASIS-E2 Guidance Manual, B1300, pp. 70–71",
      evidence: { page: "OASIS-E2 Excerpt (2 of 2)", quote: "always has her daughter read and explain the instructions" },
    },
    {
      code: "Z60.2",
      fromItem: "M1100",
      response: "A – Patient lives alone",
      why: "M1100 is row A (lives alone), a positive screen. The History & Physical documents the problem: after the hip fracture she needs moderate assist and uses the walker for all transfers, and she lives alone with only daily phone check-ins. That unmet need for help at home supports Z60.2 (I.C.21.c.17).",
      source: "ICD-10-CM Official Guidelines I.B.14, I.C.21.c.17; FY 2027 ICD-10-CM Index: Living alone (problems with); OASIS-E2 Guidance Manual, M1100, pp. 117–118",
      evidence: { page: "History & Physical", quote: "moderate assist, uses walker for all transfers, lives alone" },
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
      fromItem: "A1255",
      response: "7 – Patient declines to respond",
      wouldBeCode: "Z59.82",
      reason: "She declined to answer A1255. When a patient declines, the manual says not to fill the answer in from other sources, so nothing supports Z59.82. Careful: in A1255, 0 means Yes and 1 means No.",
    },
  ],

  learningPoints: [
    "A V, W, X or Y code never goes in M1021. When the clinician lists the fall first, the injury code moves to row a and the clinician is told why.",
    "\"All consistent\" is a real answer: this Plan of Care matches the orders on every locator, even though the OASIS excerpt has two problems.",
    "An answer of 7 (declines to respond) is never coded, and it is never replaced by what the chart or the family says.",
  ],

  reviewedBy: "pending",
};

export default review;
