import type { EmrCase } from "../types";
import { DEMO_AGENCY, blankPage, duplicatePage, faceSheet, faxCover } from "../packetPages";
import review from "./case-04-review";

const case04: EmrCase = {
  id: "case-04",
  title: "Venous Stasis Ulcer of the Lower Leg",
  difficulty: "core",
  patient: {
    name: "Gerald Thompson",
    age: 68,
    sex: "M",
    mrn: "DEMO-0004",
    payer: "Medicare (demo)",
    socDate: "2027-01-23",
    attendingPhysician: "Dr. Elaine Moss, MD",
  },
  episodeType: "SOC",
  documents: {
    referral: `SynfraCore Practice EMR — Referral / Intake Form (fictional patient).
Patient: Gerald Thompson. Age 68. Referring facility: Fictional Oakhaven Wound Care Clinic.
Reason for referral: skilled nursing for wound care following diagnosis of a venous leg ulcer.
History: long-standing chronic venous insufficiency of the lower extremities, worse on the right, for over 10 years. Developed an open area on the right calf that opened spontaneously over swollen skin approximately 5 weeks ago; the area has not healed and has gradually enlarged.
Clinic evaluation: chronic venous insufficiency confirmed by venous duplex ultrasound. Wound assessed as limited to the skin surface, no fat layer exposed, no muscle or bone involvement.
Compression therapy ordered, along with wound care supplies and dressing changes.
Home situation: lives with spouse, one-story home, ambulates independently with a cane for longer distances.
Ordered services: skilled nursing for wound assessment, dressing changes, and application of compression therapy. Patient and caregiver teaching on leg elevation and compression.
Clinic diagnosis section lists: "chronic venous insufficiency of the right lower extremity with an open venous ulcer of the right calf, limited to skin breakdown."
Allergies: NKDA.
Referring physician: Dr. Elaine Moss, MD, fictional Oakhaven Wound Care Clinic.
Please evaluate and establish plan of care within 48 hours of referral per agency policy.`,
    faceToFace: `Face-to-Face Encounter Documentation (fictional, for training only).
Patient seen by Dr. Elaine Moss, MD, on 2027-01-21, at the wound care clinic evaluation.
Encounter note: Mr. Thompson is a 68-year-old man with chronic venous insufficiency of the lower extremities, worse on the right side, now with an open venous ulcer of the right calf present for approximately 5 weeks.
Wound exam: ulcer measures 3 cm by 2 cm, wound bed with mix of healthy granulation tissue and some yellow slough, no fat layer exposed, no exposed muscle or bone, mild surrounding erythema consistent with venous disease rather than infection, no purulence.
Venous duplex ultrasound confirms chronic venous insufficiency with reflux in the right greater saphenous system.
Clinical justification for home health: patient requires skilled wound assessment and compression therapy application that cannot reasonably be managed without nursing oversight, and transportation to the clinic for frequent dressing changes is burdensome given his age and mobility with a cane.
Home health skilled nursing for wound care and compression therapy is medically necessary at this time.
I certify the patient is under my care and that services ordered are reasonable and necessary.
Signed electronically by Dr. Elaine Moss, MD, 2027-01-21.`,
    dischargeSummary: `This patient's ulcer was diagnosed and managed in an outpatient wound clinic, not during a hospital stay. The clinic evaluation note below stands in for a discharge summary.
Fictional Oakhaven Wound Care Clinic — Evaluation Note (training demo only).
Patient: Gerald Thompson. MRN DEMO-0004. Visit date 2027-01-21.
History: chronic venous insufficiency, right worse than left, for over 10 years. Open area on right calf that opened spontaneously over swollen skin approximately 5 weeks ago, not healing with basic care at home.
Exam: right calf ulcer, 3 cm by 2 cm, wound bed with granulation tissue and some slough, limited to breakdown of the skin surface, no fat layer exposed. Mild surrounding hemosiderin staining and erythema typical of venous disease.
Venous duplex ultrasound: confirms chronic venous insufficiency (reflux), right greater saphenous system, no evidence of acute deep vein thrombosis.
Plan: initiate compression therapy, wound care with appropriate moist dressing, referral to home health for dressing changes and compression application, leg elevation teaching. Recheck in clinic in 4 weeks.
Attending: Dr. Elaine Moss, MD. Electronically signed by Dr. Elaine Moss, MD, 2027-01-21.`,
    historyAndPhysical: `History & Physical — SOC Visit (fictional, training demo).
Chief complaint: here for home health SOC for wound care, right calf venous ulcer.
HPI: 68-year-old male with chronic venous insufficiency of the lower extremities for over 10 years, worse on the right, now with an open venous ulcer of the right calf that opened spontaneously over swollen skin approximately 5 weeks ago.
Review of systems: reports mild aching in the right leg, worse with standing, improved with elevation. Denies fever, denies increasing drainage, denies foul odor from the wound.
Physical exam: VSS, BP 138/84, HR 76. Right lower leg with hemosiderin staining, mild edema. Ulcer on right calf measures 3 cm by 2 cm, wound bed pink with some slough, limited to skin breakdown, no fat layer exposed, no odor, scant serous drainage. Pedal pulses palpable bilaterally.
Functional status: ambulates independently with a cane for longer distances, independent in ADLs.
Assessment: chronic venous insufficiency of the right lower extremity with an open venous ulcer of the right calf, limited to skin breakdown.
Plan: skilled nursing for wound assessment, dressing changes, and compression therapy application, with patient and caregiver teaching on leg elevation.`,
    medicationList: [
      "Aspirin 81 mg by mouth once daily",
      "Amlodipine 5 mg by mouth once daily",
      "Acetaminophen 500 mg by mouth every 6 hours as needed for pain",
    ],
    planOfCareOrders: `Plan of Care Orders (fictional, training demo).
Skilled nursing: three times weekly for 4 weeks, then reassess. Wound assessment and documentation of size, depth, and drainage at each visit. Dressing changes per wound care protocol. Application of multi-layer compression wrap to the right lower extremity.
Teaching: leg elevation above heart level for 30 minutes, 3 times daily. Signs and symptoms of wound infection to report: increasing redness, warmth, purulent drainage, fever, or foul odor.
Activity: encourage ambulation as tolerated with compression in place; avoid prolonged standing.
Goals: wound shows measurable decrease in size within 4 weeks. Patient and caregiver demonstrate correct leg-elevation routine within 1 week.
Compression supplies: multi-layer compression wrap system, restocked at each nursing visit as needed. Reinforce correct wear schedule, including overnight removal per protocol unless otherwise ordered.
Activity: avoid prolonged sitting with legs dependent; encourage ankle pump exercises throughout the day to assist venous return.
Discipline frequency reviewed and approved by Dr. Elaine Moss, MD.`,
    socVisitNote: `SOC Visit Note — Skilled Nursing (fictional, training demo).
Visit date 2027-01-23. Nurse: T. Nguyen, RN.
Patient alert, oriented, cooperative, spouse present during visit.
Vital signs: BP 134/82, HR 74, RR 16, Temp 98.0 F.
Wound assessment: right calf ulcer measures 3 cm by 2 cm, wound bed with granulation tissue and light slough, limited to skin breakdown, no fat layer exposed, scant serous drainage, no odor, no purulence. Periwound skin shows hemosiderin staining typical of venous disease, mild edema present.
Dressing changed per protocol; multi-layer compression wrap applied to the right lower extremity, patient tolerated well.
Teaching reinforced on leg elevation 3 times daily and signs of infection to report. Patient and spouse verbalized understanding.
Patient denies increased pain, denies fever, denies increased drainage since the clinic visit.
Patient and spouse asked about overnight removal of the compression wrap; instructed to remove before sleep unless otherwise directed by the wound clinic, and to reapply upon rising.
Plan: continue skilled nursing per plan of care, reassess wound measurements next visit, reinforce compression-therapy adherence.`,
  },
  answer: {
    primary: {
      code: "I87.2",
      why: "The ulcer is a complication of this patient's chronic venous insufficiency. The venous disease is coded first, and the ulcer is added as a secondary code for its site and severity, per the tabular instructional note at I87.2.",
      guideline: "I.A.13",
    },
    secondary: [
      {
        code: "L97.211",
        why: "The tabular instructional note at I87.2 says to add a code for the ulcer's site and severity. The chart documents the right calf with breakdown of the skin only, no fat layer exposed.",
        guideline: "I.A.13",
        required: true,
      },
    ],
  },
  commonMistakes: [
    {
      wrongCode: "L97.211",
      whyWrong: "Listing the ulcer code first is a sequencing error — the guidelines say to code the venous disease first, since the ulcer is coded as an additional code to show site and severity, not as the main condition.",
    },
    {
      wrongCode: "I83.012",
      whyWrong: "This code is for varicose veins with an ulcer, a different documented condition. The chart documents chronic venous insufficiency, not varicose veins, so this combination code doesn't match the documentation.",
    },
  ],
  reviewedBy: null,
  documentedDiagnoses: [
    "Chronic venous insufficiency of the right lower extremity",
    "Venous ulcer of the right calf, limited to skin breakdown",
  ],
  packet: [
    faxCover({
      date: "2027-01-21",
      time: "13:05",
      fromFacility: "Fictional Oakhaven Wound Care Clinic",
      fromDept: "Scheduling",
      fromFax: "(555) 010-0172",
      callback: "(555) 010-0173",
      patient: "Gerald Thompson",
      re: "Home health referral, start of care requested 2027-01-23",
      note: "Wound care orders and clinic note attached.",
    }),
    faceSheet({
      nameLastFirst: "Thompson, Gerald",
      sex: "M",
      dob: "1958-04-22",
      age: 68,
      mrn: "DEMO-0004",
      address: "31 Sample Road, Demo City",
      phone: "(555) 010-0141",
      memberId: "DEMO-MBI-0004",
      contact: "Linda Thompson (spouse)",
      contactPhone: "(555) 010-0144",
      physician: "Dr. Elaine Moss, MD",
      extra: "Supplies: dressing and compression supplies to be shipped to the home address above.",
    }),
    {
      pageTitle: "Clinic Vital Signs Log",
      docType: "vitals-flowsheet",
      date: "2027-01-21",
      insertAfter: "dischargeSummary",
      lines: [
        "VITAL SIGNS LOG — Fictional Oakhaven Wound Care Clinic (training demo)",
        "Patient: Gerald Thompson. MRN DEMO-0004.",
        "Visit date | BP | HR | RR | Temp F | Pain score 0-10",
        "2027-01-07 | 136/82 | 78 | 16 | 98.1 | 3",
        "2027-01-14 | 138/84 | 76 | 16 | 98.0 | 3",
        "2027-01-21 | 136/84 | 76 | 16 | 97.9 | 2",
        "Taken by clinic staff at check-in. Initials on file.",
      ],
    },
    {
      pageTitle: "Clinic Nurse Note",
      docType: "progress-note",
      date: "2027-01-21",
      insertAfter: "dischargeSummary",
      lines: [
        "CLINIC NURSE NOTE — Fictional Oakhaven Wound Care Clinic (training demo)",
        "Date 2027-01-21. Nurse: W. Brandt, RN.",
        "Patient walked in with his cane; spouse with him. Old dressing was dry and in place.",
        "Wound cleaned and measured for the physician. Photo taken with the patient's consent and stored in the clinic record.",
        "First compression wrap put on the right lower leg in clinic. Toes warm and pink afterward; patient says it feels snug, not tight.",
        "Showed patient and spouse how to raise the leg on pillows. Both repeated the steps back.",
        "Patient stands for long hours in his workshop. Talked about sitting breaks and a footstool.",
        "Home health referral faxed today. Supply order placed for delivery to the home.",
      ],
    },
    duplicatePage("referral", "Referral / Intake (second copy)", "dischargeSummary"),
    blankPage("dischargeSummary"),
    {
      pageTitle: "Visit Schedule",
      docType: "scheduling",
      date: "2027-01-23",
      insertAfter: "socVisitNote",
      lines: [
        `VISIT SCHEDULE — ${DEMO_AGENCY} (training demo)`,
        "Patient: Gerald Thompson. MRN DEMO-0004. Start of care: 2027-01-23.",
        "Skilled nursing (SN): 3 visits a week for 4 weeks, then reassess.",
        "Week 1: SN 2027-01-23 (done), SN 2027-01-25, SN 2027-01-27.",
        "Week 2: SN 2027-01-29, SN 2027-02-01, SN 2027-02-03.",
        "Supplies: check the wrap and dressing stock at every visit; reorder when fewer than 3 sets are left.",
        "Preferred visit time: early afternoon. Spouse to be present for teaching.",
        "Scheduler: D. Amari. Wound clinic recheck is in 4 weeks; do not book a nursing visit on that day.",
      ],
    },
  ],
  medicationReview: [
    {
      med: "Aspirin 81 mg by mouth once daily",
      answer: "no-documented-dx",
      reason: "The Medication Profile lists aspirin, but no page says why he takes it. Don't code it from the medicine.",
      sourceDoc: "Medication Profile",
      absentTerms: ["coronary", "stroke", "infarction", "antiplatelet"],
    },
    {
      med: "Amlodipine 5 mg by mouth once daily",
      answer: "no-documented-dx",
      reason: "No page documents hypertension. Blood pressure readings and the Medication Profile are not a diagnosis. Don't code it from the medicine.",
      sourceDoc: "Medication Profile",
      absentTerms: ["hypertension", "hypertensive"],
    },
    {
      med: "Acetaminophen 500 mg by mouth every 6 hours as needed for pain",
      answer: "supported",
      supports: "Venous ulcer of the right calf, limited to skin breakdown",
      alsoAccept: ["Chronic venous insufficiency of the right lower extremity"],
      reason: "The History & Physical documents aching in the right leg, the leg with the documented venous disease and ulcer. The pain medicine is supported.",
      sourceDoc: "History & Physical",
      evidence: "reports mild aching in the right leg, worse with standing, improved with elevation",
    },
  ],
  review,
};

export default case04;
