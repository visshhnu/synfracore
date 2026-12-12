import type { EmrCase } from "../types";
import { DEMO_AGENCY, duplicatePage, faceSheet, faxCover, unreadablePage } from "../packetPages";
import review from "./case-07-review";

const case07: EmrCase = {
  id: "case-07",
  title: "Pressure Ulcer with Documented Stage and Site",
  difficulty: "core",
  patient: {
    name: "Irene Castellano",
    age: 86,
    sex: "F",
    mrn: "DEMO-0007",
    payer: "Medicare (demo)",
    socDate: "2027-03-03",
    attendingPhysician: "Dr. Benjamin Ortiz, MD",
  },
  episodeType: "SOC",
  documents: {
    referral: `SynfraCore Practice EMR — Referral / Intake Form (fictional patient).
Patient: Irene Castellano. Age 86. Referring facility: Fictional Willowbrook Skilled Nursing Facility.
Reason for referral: skilled nursing for wound care following discharge from a short-term skilled nursing facility stay.
History: patient was admitted to the skilled nursing facility after a hospitalization for pneumonia, now resolved, where she developed a sacral pressure ulcer related to limited mobility during her hospital stay. The facility has been managing the wound with weekly measurements and staging, along with physical therapy for deconditioning from the hospital stay.
Wound status at discharge from the facility: sacral pressure ulcer, documented stage 3, with a full-thickness skin loss wound bed, no exposed bone or tendon, no undermining noted.
Home situation: returning home with spouse as primary caregiver, has a hospital bed and pressure-redistribution mattress already in place.
Ordered services: skilled nursing for wound assessment, dressing changes, and caregiver teaching on pressure-ulcer prevention. Physical therapy for mobility to reduce time spent in one position.
Facility discharge note diagnosis section lists: "pressure ulcer of the sacral region, stage 3, improving with current treatment."
Allergies: NKDA.
Referring physician: Dr. Benjamin Ortiz, MD, fictional Willowbrook Skilled Nursing Facility.
Please evaluate and establish plan of care within 48 hours of referral per agency policy.`,
    faceToFace: `Face-to-Face Encounter Documentation (fictional, for training only).
Patient seen by Dr. Benjamin Ortiz, MD, on 2027-03-01, at the skilled nursing facility discharge visit.
Encounter note: Ms. Castellano is an 86-year-old woman who developed a sacral pressure ulcer during a recent hospitalization for pneumonia, now resolved, due to limited mobility during that admission. The wound has been managed at the skilled nursing facility and is currently documented as stage 3, full-thickness skin loss, improving with treatment.
Clinical justification for home health: patient requires skilled wound assessment and dressing changes that her spouse cannot safely perform alone, and her reduced mobility following this deconditioning makes travel for outpatient wound care impractical and medically contraindicated at this stage of recovery.
Home health skilled nursing for wound care, along with physical therapy to improve mobility and reduce pressure-ulcer risk, is medically necessary at this time.
I certify the patient is under my care and that services ordered are reasonable and necessary.
Signed electronically by Dr. Benjamin Ortiz, MD, 2027-03-01.`,
    dischargeSummary: `Fictional Willowbrook Skilled Nursing Facility — Discharge Summary (training demo only).
Patient: Irene Castellano. MRN DEMO-0007. Facility admission 2027-02-10. Discharge 2027-03-02.
Admitting diagnosis: s/p hospitalization for pneumonia, resolved, admitted for rehabilitation and deconditioning; sacral pressure ulcer identified on facility admission, attributed to the preceding hospital stay.
Discharge diagnosis: pressure ulcer of the sacral region, stage 3, improving. S/p hospitalization for pneumonia, resolved, continuing rehabilitation for deconditioning.
Facility course: wound care provided with weekly measurement and staging. Wound improved from an initial stage 3 presentation with more significant tissue loss to a smaller, still full-thickness stage 3 wound bed at discharge, with no exposed bone, tendon, or muscle, and no undermining.
Mobility improved with physical therapy during the stay; patient now ambulates short distances with a front-wheeled walker and moderate assistance.
Discharge condition: stable, wound improving, pain well controlled.
Discharge plan: home health for continued wound care, caregiver teaching on turning and repositioning schedule, and physical therapy for mobility.
Attending: Dr. Benjamin Ortiz, MD. Electronically signed by Dr. Benjamin Ortiz, MD, 2027-03-02.`,
    historyAndPhysical: `History & Physical — SOC Visit (fictional, training demo).
Chief complaint: here for home health SOC for sacral pressure ulcer wound care, s/p recent hospitalization for pneumonia and skilled nursing facility stay.
HPI: 86-year-old female who developed a sacral pressure ulcer during a hospitalization for pneumonia, managed since at a skilled nursing facility, now discharged home with the wound documented as stage 3 and improving.
Review of systems: reports mild discomfort at the wound site, denies fever, denies foul odor, denies increased drainage.
Physical exam: VSS, BP 132/78, HR 76. Sacral wound assessed: measures 2.5 cm by 2 cm, full-thickness skin loss with visible subcutaneous tissue, no exposed bone, tendon, or muscle, no undermining, wound bed with healthy granulation tissue, minimal serous drainage, no odor.
Functional status: ambulates short distances with front-wheeled walker and moderate assistance, spends significant time in bed or recliner, spouse assists with repositioning.
Assessment: pressure ulcer of the sacral region, stage 3, improving, related to the recent hospitalization and limited mobility.
Plan: skilled nursing for wound assessment and dressing changes, physical therapy for mobility, caregiver teaching on turning schedule and skin checks.`,
    medicationList: [
      "Acetaminophen 650 mg by mouth every 6 hours as needed for pain",
      "Vitamin C 500 mg by mouth once daily",
      "Multivitamin with zinc, one tablet by mouth once daily",
      "Docusate sodium 100 mg by mouth twice daily",
    ],
    planOfCareOrders: `Plan of Care Orders (fictional, training demo).
Skilled nursing: three times weekly for 4 weeks, then reassess. Wound assessment and staging at each visit, measuring length, width, and depth. Dressing changes per wound care protocol appropriate for a full-thickness pressure ulcer.
Teaching: turning and repositioning schedule, every 2 hours while in bed, every hour while up in a chair. Skin checks at every position change. Nutrition support with adequate protein intake for wound healing.
Physical therapy: 2 times weekly for 4 weeks. Focus of care: mobility improvement to reduce time spent in positions that place pressure on the sacrum, transfer training.
Goals: wound shows decrease in size and no increase in stage within 4 weeks. Caregiver demonstrates correct turning schedule and skin-check routine within 1 week.
Equipment: confirm pressure-redistribution mattress and hospital bed remain in good working order at each visit; coordinate with equipment supplier if any malfunction is noted.
Discipline frequency reviewed and approved by Dr. Benjamin Ortiz, MD.`,
    socVisitNote: `SOC Visit Note — Skilled Nursing (fictional, training demo).
Visit date 2027-03-03. Nurse: D. Holloway, RN.
Patient alert, oriented, cooperative, spouse present and participating in teaching.
Vital signs: BP 130/76, HR 74, RR 16, Temp 97.9 F.
Wound assessment: sacral wound measures 2.5 cm by 2 cm by 0.3 cm depth, full-thickness skin loss, no exposed bone, tendon, or muscle, no undermining, wound bed with healthy granulation tissue, minimal serous drainage, no odor, no signs of infection.
Dressing changed per protocol.
Turning and repositioning schedule reviewed with patient and spouse; pressure-redistribution mattress and hospital bed confirmed in place and functioning. Spouse demonstrated correct repositioning technique.
Skin checked at all bony prominences; no additional areas of breakdown noted.
Patient denies increased pain, denies fever, denies increased drainage since facility discharge.
Plan: continue skilled nursing per plan of care, reassess wound staging and measurements next visit, coordinate with PT on mobility goals.`,
  },
  answer: {
    primary: {
      code: "L89.153",
      why: "The chart documents a pressure ulcer at the sacral region staged as full-thickness skin loss, which matches the stage-3 definition, so the site-and-stage-specific code is used.",
      guideline: "I.C.12.a",
    },
    secondary: [],
  },
  commonMistakes: [
    {
      wrongCode: "L89.152",
      whyWrong: "Stage 2 describes partial-thickness skin loss. The chart documents full-thickness skin loss with visible subcutaneous tissue, which matches stage 3, not stage 2 — understaging the wound.",
    },
    {
      wrongCode: "L89.154",
      whyWrong: "Stage 4 requires exposed bone, tendon, or muscle. The chart specifically documents no exposed bone, tendon, or muscle, so stage 3 is the correct, supported stage, not stage 4.",
    },
  ],
  reviewedBy: null,
  documentedDiagnoses: [
    "Pressure ulcer of the sacral region, stage 3",
    "Pneumonia, resolved",
    "Deconditioning after hospitalization",
  ],
  packet: [
    faxCover({
      date: "2027-03-02",
      time: "10:15",
      fromFacility: "Fictional Willowbrook Skilled Nursing Facility",
      fromDept: "Social Services",
      fromFax: "(555) 010-0102",
      callback: "(555) 010-0103",
      patient: "Irene Castellano",
      re: "Home health referral, start of care requested 2027-03-03",
      note: "Patient leaves the facility today at about noon.",
    }),
    faceSheet({
      nameLastFirst: "Castellano, Irene",
      sex: "F",
      dob: "1940-05-14",
      age: 86,
      mrn: "DEMO-0007",
      address: "42 Sample Drive, Demo City",
      phone: "(555) 010-0171",
      memberId: "DEMO-MBI-0007",
      contact: "Victor Castellano (spouse)",
      contactPhone: "(555) 010-0174",
      physician: "Dr. Benjamin Ortiz, MD",
      extra: "Equipment at home: hospital bed, pressure-redistribution mattress, front-wheeled walker.",
    }),
    {
      pageTitle: "Vital Signs Flowsheet",
      docType: "vitals-flowsheet",
      date: "2027-03-02",
      insertAfter: "dischargeSummary",
      lines: [
        "VITAL SIGNS FLOWSHEET — Fictional Willowbrook Skilled Nursing Facility (training demo)",
        "Patient: Irene Castellano. MRN DEMO-0007.",
        "Date and time | BP | HR | RR | Temp F | O2 sat | Weight",
        "2027-02-16 08:00 | 134/78 | 78 | 18 | 98.0 | 96% RA | 128 lbs",
        "2027-02-23 08:00 | 132/78 | 76 | 16 | 97.8 | 97% RA | 128 lbs",
        "2027-03-01 08:00 | 132/76 | 76 | 16 | 97.9 | 97% RA | 129 lbs",
        "2027-03-02 07:30 | 130/76 | 74 | 16 | 97.9 | 97% RA | 129 lbs",
        "Recorded by nursing staff. Initials on file.",
      ],
    },
    {
      pageTitle: "Facility Nursing Progress Note",
      docType: "progress-note",
      date: "2027-03-01",
      insertAfter: "dischargeSummary",
      lines: [
        "NURSING PROGRESS NOTE — Fictional Willowbrook Skilled Nursing Facility (training demo)",
        "Date 2027-03-01, day shift. Nurse: O. Petrov, RN.",
        "Patient awake and alert, pleasant. Up in the recliner for breakfast and lunch; ate about 75% of each meal and drank a protein shake.",
        "Turned and repositioned on schedule through the shift; turn clock at the bedside signed by aides.",
        "Sacral dressing changed after the morning wash. Old dressing had a small amount of clear drainage. See the wound sheet for measurements.",
        "Walked to the bathroom with the front-wheeled walker and one staff member helping, twice this shift.",
        "Spouse came for teaching. He practised turning her with a draw sheet and did it safely on the second try.",
        "Discharge planning: home bed and mattress delivered and set up, confirmed by spouse. Home health arranged.",
      ],
    },
    duplicatePage("referral", "Referral / Intake (second copy)", "dischargeSummary"),
    unreadablePage("dischargeSummary", "\"...Willowbrook... weekly wound sheet... [numbers smeared]...\""),
    {
      pageTitle: "Visit Schedule",
      docType: "scheduling",
      date: "2027-03-03",
      insertAfter: "socVisitNote",
      lines: [
        `VISIT SCHEDULE — ${DEMO_AGENCY} (training demo)`,
        "Patient: Irene Castellano. MRN DEMO-0007. Start of care: 2027-03-03.",
        "Skilled nursing (SN): 3 visits a week for 4 weeks, then reassess.",
        "Physical therapy (PT): 2 visits a week for 4 weeks.",
        "Week 1: SN 2027-03-03 (done), SN 2027-03-05, SN 2027-03-08. PT evaluation 2027-03-04.",
        "Week 2: SN 2027-03-10, SN 2027-03-12, SN 2027-03-15. PT 2027-03-09, PT 2027-03-11.",
        "Preferred visit time: mid-morning, after the spouse has helped her wash.",
        "Scheduler: D. Amari. Equipment supplier contact is kept in the visit notes.",
      ],
    },
  ],
  medicationReview: [
    {
      med: "Acetaminophen 650 mg by mouth every 6 hours as needed for pain",
      answer: "supported",
      supports: "Pressure ulcer of the sacral region, stage 3",
      reason: "The History & Physical documents discomfort at the wound site. The pain medicine is supported by the documented pressure ulcer.",
      sourceDoc: "History & Physical",
      evidence: "reports mild discomfort at the wound site",
    },
    {
      med: "Vitamin C 500 mg by mouth once daily",
      answer: "no-documented-dx",
      alsoAccept: ["Pressure ulcer of the sacral region, stage 3"],
      reason: "Physician Orders mention nutrition for wound healing, and the wound is already coded. No deficiency is documented, so the supplement adds no code.",
      sourceDoc: "Physician Orders",
      absentTerms: ["deficiency", "malnutrition"],
    },
    {
      med: "Multivitamin with zinc, one tablet by mouth once daily",
      answer: "no-documented-dx",
      alsoAccept: ["Pressure ulcer of the sacral region, stage 3"],
      reason: "Physician Orders mention nutrition for wound healing, and the wound is already coded. No deficiency is documented, so the supplement adds no code.",
      sourceDoc: "Physician Orders",
      absentTerms: ["deficiency", "malnutrition"],
    },
    {
      med: "Docusate sodium 100 mg by mouth twice daily",
      answer: "no-documented-dx",
      reason: "The Medication Profile lists a stool softener, but no page documents a bowel diagnosis. Don't code one from the medicine.",
      sourceDoc: "Medication Profile",
      absentTerms: ["constipation", "bowel"],
    },
  ],
  review,
};

export default case07;
