// EMR v3 — case-05's OASIS review, Plan of Care review and SDOH key.
// Fictional patient. Response labels follow the CMS OASIS-E2 Guidance Manual
// (effective 2026-04-01; a US government work); everything else is original.
//
// Seeded findings (2): M1023 (fix code: Z99.81 left off); Locator 14 (flag
// to clinician: no oxygen equipment listed). O0110 C1 is consistent on
// purpose, so the learner sees the oxygen chain: O0110 C1 ↔ Z99.81 ↔ L14.
import type { CaseReview } from "../types";
import { oasisHead, pocFoot, pocHead } from "../reviewPages";

const OASIS_1 = "OASIS-E2 Excerpt (1 of 2)";
const OASIS_2 = "OASIS-E2 Excerpt (2 of 2)";
const POC = "Plan of Care (CMS-485 Style)";
const NO_ACTION = "No action. Move on to the next item.";
const head = { kind: "START OF CARE" as const, patient: "Ruth Alvarez", mrn: "DEMO-0005", date: "2027-04-06", clinician: "A. Ferreira, RN" };

const review: CaseReview = {
  docs: [
    {
      pageTitle: OASIS_1,
      docType: "oasis-excerpt",
      date: "2027-04-06",
      lines: [
        ...oasisHead(head, 1),
        "## M1021 / M1023 Diagnoses and symptom control",
        "Row | Diagnosis as written by the clinician | ICD-10-CM | Symptom control rating",
        "M1021 a | COPD with acute exacerbation | J44.1 | 3",
        "M1023 b | Former smoker | Z87.891 | —",
        "## M1028 Active diagnoses",
        "M1028 Active diagnoses | Checked: 3 – None of the above",
        "## M1033 Risk for hospitalization",
        "M1033 Risk for hospitalization | Checked: 7 – Currently taking 5 or more medications",
      ],
    },
    {
      pageTitle: OASIS_2,
      docType: "oasis-excerpt",
      date: "2027-04-06",
      lines: [
        ...oasisHead(head, 2),
        "## K0520 Nutritional approaches",
        "K0520 Nutritional approaches, column 1 On admission | Checked: Z – None of the above",
        "## O0110 Special treatments, procedures and programs",
        "O0110 Special treatments, column a On admission | Checked: C1 – Oxygen therapy; C2 – Continuous",
        "## Patient interview items",
        "B1300 Health literacy | Response: 1 – Rarely",
        "D0700 Social isolation | Response: 1 – Rarely",
        "M1100 Patient living situation | A – Patient lives alone; 04 – Occasional/short-term assistance (daughter visits several times weekly)",
        "A1255 Transportation | Response: 0 – Yes",
        "Clinician comment (A1255): she says that in the past year she missed two lung clinic visits because her ride fell through.",
      ],
    },
    {
      pageTitle: POC,
      docType: "poc-485",
      date: "2027-04-06",
      lines: [
        ...pocHead({ mbi: "DEMO-MBI-0005", soc: "2027-04-06", mrn: "DEMO-0005", patient: "Alvarez, Ruth, 5 Sample Terrace, Apartment 2, Demo City", dob: "1952-12-09", sex: "F" }),
        "10. Medications: Prednisone taper: 40 mg daily for 3 days, then 20 mg daily for 3 days, then 10 mg daily for 4 days, then stop; Tiotropium inhaler, one inhalation once daily; Albuterol inhaler, 2 puffs every 4-6 hours as needed for SOB; Azithromycin 250 mg by mouth once daily, 3 days remaining of a 5-day course; Oxygen 2 L/min continuously via nasal cannula.",
        "11. Principal diagnosis: J44.1 Chronic obstructive pulmonary disease with (acute) exacerbation.",
        "12. Surgical procedures: none.",
        "13. Other pertinent diagnoses: Z99.81 Dependence on supplemental oxygen; Z87.891 Personal history of nicotine dependence.",
        "14. DME and supplies: rolling walker.",
        "15. Safety measures: oxygen safety — no smoking or open flame near the equipment, concentrator kept away from heat, backup tank for power outages; tubing length set for safe walking.",
        "16. Nutritional requirements: no diet order received.",
        "17. Allergies: NKDA.",
        "18A. Functional limitations: 6 Endurance; A Dyspnea with minimal exertion.",
        "18B. Activities permitted: up as tolerated with portable oxygen; energy conservation.",
        "19. Mental status: oriented.",
        "20. Prognosis: fair.",
        "21. Orders: SN 3 visits a week for 2 weeks for respiratory assessment, steroid-taper monitoring, inhaler and oxygen-safety teaching; notify physician if O2 saturation under 88% on prescribed oxygen, RR over 28, or sputum change. PT 1-2 visits a week for 3 weeks for energy conservation, pursed-lip breathing and endurance with portable oxygen.",
        "22. Goals, rehab potential, discharge plans: Patient demonstrates correct inhaler technique within 1 week. Patient verbalizes 3 early warning signs of COPD exacerbation within 2 weeks. Rehab potential: fair. Discharge when goals are met.",
        ...pocFoot({ nurse: "A. Ferreira, RN", date: "2027-04-06", physician: "Dr. Marcus Webb, MD" }),
      ],
    },
  ],

  oasisReview: [
    {
      itemId: "M1021",
      label: "Primary diagnosis and symptom control rating",
      shownAnswer: "J44.1, rating 3",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Row a lists J44.1, the principal code in the final coding, and the discharge diagnosis supports it. The symptom control rating is the clinician's judgment; the coder flags it only when the chart clearly contradicts it.",
      source: "OASIS-E2 Guidance Manual, M1021, pp. 175–178",
      evidence: [
        { page: OASIS_1, quote: "M1021 a | COPD with acute exacerbation | J44.1 | 3" },
        { page: "Hospital Discharge Summary", quote: "Discharge diagnosis: chronic obstructive pulmonary disease with acute exacerbation, resolving." },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["J44.1"],
    },
    {
      itemId: "M1023",
      label: "Other diagnoses and symptom control ratings",
      shownAnswer: "Z87.891 only",
      status: "inconsistent",
      correctAction: "fix code",
      whyPlain: "The discharge summary documents long-term supplemental oxygen, and Z99.81 is a required code in the final coding. M1023 lists only Z87.891, so Z99.81 is left off.",
      source: "OASIS-E2 Guidance Manual, M1023, pp. 175–178; ICD-10-CM Official Guidelines I.C.21.c.3",
      evidence: [
        { page: OASIS_1, quote: "M1023 b | Former smoker | Z87.891 | —" },
        { page: "Hospital Discharge Summary", quote: "Long-term use of supplemental oxygen." },
      ],
      nextStep: "Add Z99.81 to M1023, with no symptom control rating, so it matches the final coding and O0110 C1. Z87.891 can stay. Codes are the coder's work, so no clinician note is needed.",
      keyResponses: ["Z99.81"],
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
      shownAnswer: "7 – Currently taking 5 or more medications",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The Medication Profile lists five items, and the manual counts oxygen as a medication for response 7. One hospital stay is not the 2 or more that response 3 needs.",
      source: "OASIS-E2 Guidance Manual, M1033, pp. 181–183",
      evidence: [
        { page: "Medication Profile", quote: "Oxygen 2 L/min continuously via nasal cannula" },
        { page: OASIS_1, quote: "M1033 Risk for hospitalization | Checked: 7 – Currently taking 5 or more medications" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["7"],
    },
    {
      itemId: "K0520",
      label: "Nutritional approaches on admission",
      shownAnswer: "Z – None of the above",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "No page orders a special diet, a feeding tube or IV feeding. Z is right.",
      source: "OASIS-E2 Guidance Manual, K0520, pp. 198–201",
      evidence: [{ page: OASIS_2, quote: "K0520 Nutritional approaches, column 1 On admission | Checked: Z – None of the above" }],
      nextStep: NO_ACTION,
      keyResponses: ["Z"],
    },
    {
      itemId: "O0110",
      label: "Special treatments, procedures and programs on admission",
      shownAnswer: "C1 – Oxygen therapy; C2 – Continuous",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "She uses oxygen at 2 L/min continuously, so C1 and C2 are right. This matches Z99.81 in the final coding.",
      source: "OASIS-E2 Guidance Manual, O0110, pp. 243–246",
      evidence: [
        { page: OASIS_2, quote: "O0110 Special treatments, column a On admission | Checked: C1 – Oxygen therapy; C2 – Continuous" },
        { page: "Medication Profile", quote: "Oxygen 2 L/min continuously via nasal cannula" },
      ],
      nextStep: NO_ACTION,
      keyResponses: ["C1", "C2"],
    },
  ],

  pocReview: [
    {
      itemId: "10",
      label: "Medications",
      shownAnswer: "Five items including oxygen, same as the Medication Profile",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 10 lists the same five items as the Medication Profile, including the taper schedule and the oxygen flow rate.",
      source: "42 CFR 484.60(a)(2)(x)",
      evidence: [
        { page: POC, quote: "Oxygen 2 L/min continuously via nasal cannula." },
        { page: "Medication Profile", quote: "Azithromycin 250 mg by mouth once daily, 3 days remaining of a 5-day course" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "11",
      label: "Principal diagnosis",
      shownAnswer: "J44.1",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 11 shows J44.1, the same principal code as the final coding and M1021.",
      source: "42 CFR 484.60(a)(2)(i)",
      evidence: [{ page: POC, quote: "11. Principal diagnosis: J44.1" }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "13",
      label: "Other pertinent diagnoses",
      shownAnswer: "Z99.81; Z87.891",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 13 lists Z99.81 and Z87.891 in the order of the final coding. The Plan of Care has the oxygen code even though M1023 does not.",
      source: "42 CFR 484.60(a)(2)(i); ICD-10-CM Official Guidelines I.C.21.c.3",
      evidence: [{ page: POC, quote: "13. Other pertinent diagnoses: Z99.81" }],
      nextStep: NO_ACTION,
    },
    {
      itemId: "14",
      label: "DME and supplies",
      shownAnswer: "Rolling walker",
      status: "inconsistent",
      correctAction: "flag to clinician",
      whyPlain: "She uses continuous home oxygen, and the physician orders name a concentrator and a backup tank. Locator 14 lists only the walker, so the oxygen equipment is left off.",
      source: "42 CFR 484.60(a)(2)(iii)",
      evidence: [
        { page: POC, quote: "14. DME and supplies: rolling walker." },
        { page: "Physician Orders", quote: "Confirm backup oxygen tank availability for any power outage." },
      ],
      nextStep: "Send A. Ferreira, RN: \"Locator 14 lists a rolling walker. The physician orders mention an oxygen concentrator and a backup tank, and she uses oxygen 2 L/min continuously. Please review Locator 14 against the orders.\"",
    },
    {
      itemId: "15",
      label: "Safety measures",
      shownAnswer: "Oxygen safety; tubing length for safe walking",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 15 carries the oxygen safety measures from the physician orders: no open flame or heat near the equipment, a backup tank and safe tubing length.",
      source: "42 CFR 484.60(a)(2)(xi)",
      evidence: [
        { page: "Physician Orders", quote: "Oxygen safety: review equipment setup, tubing length for safe ambulation, and keeping the concentrator away from open flame or heat sources." },
        { page: POC, quote: "15. Safety measures: oxygen safety" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "18A",
      label: "Functional limitations",
      shownAnswer: "6 Endurance; A Dyspnea with minimal exertion",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "The SOC History & Physical records breathlessness with activity, and PT is ordered for endurance. Both limitations fit.",
      source: "42 CFR 484.60(a)(2)(vii)",
      evidence: [
        { page: "History & Physical", quote: "reports mild DOE with activity" },
        { page: POC, quote: "18A. Functional limitations: 6 Endurance; A Dyspnea with minimal exertion." },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "21",
      label: "Orders: disciplines, frequency, treatments",
      shownAnswer: "SN 3 a week × 2 weeks; PT 1-2 a week × 3 weeks; call parameters",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Locator 21 matches the physician orders: nursing three times a week for 2 weeks, therapy 1-2 times a week for 3 weeks and the same call parameters.",
      source: "42 CFR 484.60(a)(2)(iv)",
      evidence: [
        { page: "Physician Orders", quote: "Physical therapy: 1-2 times weekly for 3 weeks." },
        { page: POC, quote: "21. Orders: SN 3 visits a week for 2 weeks" },
      ],
      nextStep: NO_ACTION,
    },
    {
      itemId: "22",
      label: "Goals, rehab potential, discharge plans",
      shownAnswer: "Inhaler technique in 1 week; 3 warning signs in 2 weeks",
      status: "consistent",
      correctAction: "no action",
      whyPlain: "Both goals come from the physician orders, and each names a result and a time frame.",
      source: "42 CFR 484.60(a)(2)(xiv)",
      evidence: [
        { page: "Physician Orders", quote: "Goals: patient demonstrates correct inhaler technique within 1 week." },
        { page: POC, quote: "Patient demonstrates correct inhaler technique within 1 week." },
      ],
      nextStep: NO_ACTION,
    },
  ],

  sdohAnswer: [
    {
      code: "Z59.82",
      fromItem: "A1255",
      response: "0 – Yes",
      why: "A1255 is 0 (Yes), a positive screen; in A1255, 0 means Yes. The clinician's comment documents the problem: she missed two lung clinic visits when her ride fell through. Follow your agency's policy.",
      source: "ICD-10-CM Official Guidelines I.B.14, I.C.21.c.17; FY 2027 ICD-10-CM Index: Unreliable transportation; OASIS-E2 Guidance Manual, A1255, pp. 50–51",
      evidence: { page: "OASIS-E2 Excerpt (2 of 2)", quote: "missed two lung clinic visits because her ride fell through" },
    },
    {
      code: "Z60.2",
      fromItem: "M1100",
      response: "A – Patient lives alone",
      why: "M1100 is row A (lives alone), a positive screen. The History & Physical documents the problem: she needs mild assist to walk with her walker and oxygen tank, and she lives alone with her daughter visiting several times a week. That need for help at home supports Z60.2 (I.C.21.c.17).",
      source: "ICD-10-CM Official Guidelines I.B.14, I.C.21.c.17; FY 2027 ICD-10-CM Index: Living alone (problems with); OASIS-E2 Guidance Manual, M1100, pp. 117–118",
      evidence: { page: "History & Physical", quote: "mild assist needed, lives alone" },
    },
  ],
  sdohNotCoded: [
    {
      fromItem: "B1300",
      response: "1 – Rarely",
      wouldBeCode: "Z55.6",
      reason: "B1300 is 1 (Rarely). Only answers 2, 3 or 4 screen positive, so no code.",
    },
    {
      fromItem: "D0700",
      response: "1 – Rarely",
      wouldBeCode: "Z60.4",
      reason: "D0700 is 1 (Rarely), so no code. If a positive answer is documented as social isolation, the FY 2027 Index (Isolation, social) leads to Z60.4; loneliness alone indexes to R45.89, which needs the provider's documentation.",
    },
  ],

  learningPoints: [
    "Follow oxygen through the whole chart: O0110 C1, Z99.81 in the coding and M1023, and the equipment in Locator 14 must all agree.",
    "A missing code in M1023 is the coder's fix; missing equipment on the Plan of Care goes back to the clinician.",
    "Read A1255 carefully: 0 means Yes. The screen is positive, and her missed clinic visits document the transport problem, so Z59.82.",
  ],

  reviewedBy: "pending",
};

export default review;
