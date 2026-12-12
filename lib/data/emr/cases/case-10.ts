import type { EmrCase } from "../types";
import { DEMO_AGENCY, blankPage, duplicatePage, faceSheet, faxCover } from "../packetPages";
import review from "./case-10-review";

const case10: EmrCase = {
  id: "case-10",
  title: "Secondary Condition Documented but Not Addressed in the Plan of Care",
  difficulty: "tricky",
  patient: {
    name: "Leonard Furukawa",
    age: 77,
    sex: "M",
    mrn: "DEMO-0010",
    payer: "Medicare (demo)",
    socDate: "2027-03-16",
    attendingPhysician: "Dr. Natasha Bell, MD",
  },
  episodeType: "SOC",
  documents: {
    referral: `SynfraCore Practice EMR — Referral / Intake Form (fictional patient).
Patient: Leonard Furukawa. Age 77. Referring facility: Fictional Birchwood Family Practice.
Reason for referral: skilled nursing for wound care following diagnosis of a pressure ulcer.
History: patient developed a right buttock pressure ulcer during a period of reduced mobility after a minor fall 3 weeks ago, no fracture found on imaging, but reduced activity since.
Clinic evaluation: right buttock pressure ulcer documented as stage 2, partial-thickness skin loss.
Past medical history also notes gastro-esophageal reflux disease, longstanding, well controlled on an over-the-counter antacid as needed, no recent change in symptoms, no recent medication change.
Home situation: lives alone, one-story home, uses a cane, son visits daily.
Ordered services: skilled nursing for wound assessment and dressing changes. Physical therapy for mobility to reduce pressure-ulcer risk going forward.
Clinic diagnosis section lists: "pressure ulcer of the right buttock, stage 2. PMH notable for GERD, stable, no intervention needed at this time."
Allergies: NKDA.
Referring physician: Dr. Natasha Bell, MD, fictional Birchwood Family Practice.
Please evaluate and establish plan of care within 48 hours of referral per agency policy.`,
    faceToFace: `Face-to-Face Encounter Documentation (fictional, for training only).
Patient seen by Dr. Natasha Bell, MD, on 2027-03-14, at the clinic visit for wound evaluation.
Encounter note: Mr. Furukawa is a 77-year-old man who developed a right buttock pressure ulcer, now stage 2, after a period of reduced mobility following a minor fall 3 weeks ago.
His past medical history includes longstanding gastro-esophageal reflux disease, which remains stable on an as-needed over-the-counter antacid, with no symptom change and no medication adjustment needed at this visit.
Clinical justification for home health: patient requires skilled wound assessment and dressing changes, and physical therapy to address the mobility decline that led to the pressure ulcer; he is homebound due to this reduced mobility and reliance on a cane.
Home health skilled nursing for wound care and physical therapy for mobility are medically necessary at this time.
I certify the patient is under my care and that services ordered are reasonable and necessary.
Signed electronically by Dr. Natasha Bell, MD, 2027-03-14.`,
    dischargeSummary: `This patient's wound was diagnosed and managed in an outpatient clinic visit, not a hospital stay. The clinic evaluation note below stands in for a discharge summary.
Fictional Birchwood Family Practice — Clinic Visit Note (training demo only).
Patient: Leonard Furukawa. MRN DEMO-0010. Visit date 2027-03-14.
History: minor fall at home 3 weeks ago, no fracture on imaging at the time, but reduced mobility and increased time in bed or chair since, leading to a right buttock pressure ulcer.
Exam: right buttock wound, partial-thickness skin loss, consistent with stage 2. No signs of infection.
Past medical history reviewed: gastro-esophageal reflux disease, longstanding, well controlled on an as-needed over-the-counter antacid. Patient reports no heartburn in several months and has not needed the antacid recently. No medication change made at this visit; GERD not actively managed or monitored as part of today's plan.
Plan: refer to home health for wound care and physical therapy to address mobility decline and reduce future pressure-ulcer risk. Recheck wound in clinic in 4 weeks.
Attending: Dr. Natasha Bell, MD. Electronically signed by Dr. Natasha Bell, MD, 2027-03-14.`,
    historyAndPhysical: `History & Physical — SOC Visit (fictional, training demo).
Chief complaint: here for home health SOC for right buttock pressure ulcer wound care.
HPI: 77-year-old male who developed a right buttock pressure ulcer, stage 2, after a period of reduced mobility following a minor fall 3 weeks ago.
Past medical history: gastro-esophageal reflux disease, longstanding, stable, managed with an as-needed over-the-counter antacid that the patient reports he hasn't needed in several months. No current GERD symptoms, no medication changes.
Review of systems: denies heartburn, denies abdominal pain, denies nausea. Wound site mildly tender.
Physical exam: VSS, BP 128/76, HR 72. Right buttock wound measures 2 cm by 1.5 cm, partial-thickness skin loss, pink wound bed, no drainage, no odor, no signs of infection. Abdomen soft, non-tender, no distress noted.
Functional status: ambulates with a cane, independent in most ADLs, reduced activity level since the fall.
Assessment: pressure ulcer of the right buttock, stage 2, related to reduced mobility after a recent fall. Stable, asymptomatic GERD noted in history, not currently requiring monitoring or treatment.
Plan: skilled nursing for wound care, physical therapy for mobility, no orders related to GERD as it is not currently active or symptomatic.`,
    medicationList: [
      "Calcium carbonate / antacid, over-the-counter, as needed for heartburn (patient reports rare use, none in several months)",
      "Acetaminophen 500 mg by mouth every 6 hours as needed for pain",
      "Multivitamin, one tablet by mouth once daily",
    ],
    planOfCareOrders: `Plan of Care Orders (fictional, training demo).
Skilled nursing: two times weekly for 3 weeks, then reassess. Wound assessment and documentation of size and stage at each visit. Dressing changes per wound care protocol for a stage 2 pressure ulcer.
Physical therapy: 2 times weekly for 3 weeks. Focus of care: mobility improvement, strengthening, fall-risk reduction to prevent further pressure-ulcer development, gait training with the cane.
Goals: wound shows decrease in size within 3 weeks. Patient demonstrates improved mobility and reduced time in a single position within 3 weeks.
Safety: fall precautions given the fall that led to this wound; review home environment for trip hazards and confirm adequate lighting in frequently used areas. Non-skid footwear reviewed with patient and son.
Nutrition: encourage adequate protein and fluid intake to support wound healing.
Equipment: confirm pressure-redistributing cushion in place for chair sitting; review correct positioning with patient and son.
Discipline frequency reviewed and approved by Dr. Natasha Bell, MD.`,
    socVisitNote: `SOC Visit Note — Skilled Nursing (fictional, training demo).
Visit date 2027-03-16. Nurse: P. Delgado, RN.
Patient alert, oriented, cooperative, lives alone, son present for part of visit.
Vital signs: BP 126/74, HR 74, RR 16, Temp 97.9 F.
Wound assessment: right buttock wound measures 2 cm by 1.5 cm, partial-thickness skin loss, pink wound bed, no drainage, no odor, consistent with stage 2, no signs of infection.
Dressing changed per protocol.
Reviewed past medical history with patient; confirmed GERD remains asymptomatic, patient has not used the antacid in several months and reports no heartburn. No new GERD symptoms today.
Mobility reviewed: patient using cane consistently, some improvement in activity level since the fall, PT working on strengthening.
Patient denies new pain, denies fever, denies increased wound drainage since clinic visit.
Plan: continue skilled nursing per plan of care, continue coordination with PT on mobility goals, no action needed regarding GERD unless symptoms change.`,
  },
  answer: {
    primary: {
      code: "L89.312",
      why: "The chart documents a right buttock pressure ulcer staged as partial-thickness skin loss, matching the stage-2 definition, and this is the reason home health was ordered.",
      guideline: "I.C.12.a",
    },
    secondary: [],
  },
  commonMistakes: [
    {
      wrongCode: "K21.9",
      whyWrong: "GERD is documented in the history, but every note states it is stable and asymptomatic. The outpatient guidelines (Section IV.J) only call for coding conditions that coexist and require or affect care, treatment, or management at the encounter — this GERD doesn't meet that test, so it isn't coded this episode.",
    },
    {
      wrongCode: "L89.313",
      whyWrong: "Stage 3 means full-thickness skin loss. Every note in this chart describes partial-thickness skin loss, which is the stage-2 definition, so stage 3 overstages the wound beyond what's documented.",
    },
  ],
  reviewedBy: null,
  documentedDiagnoses: [
    "Pressure ulcer of the right buttock, stage 2",
    "Gastro-esophageal reflux disease (GERD), stable, not treated this episode",
    "Minor fall 3 weeks ago, no fracture",
  ],
  packet: [
    faxCover({
      date: "2027-03-14",
      time: "15:55",
      fromFacility: "Fictional Birchwood Family Practice",
      fromDept: "Referrals Desk",
      fromFax: "(555) 010-0138",
      callback: "(555) 010-0139",
      patient: "Leonard Furukawa",
      re: "Home health referral, start of care requested 2027-03-16",
      note: "Clinic visit note and referral attached.",
    }),
    faceSheet({
      nameLastFirst: "Furukawa, Leonard",
      sex: "M",
      dob: "1949-08-08",
      age: 77,
      mrn: "DEMO-0010",
      address: "3 Sample Close, Demo City",
      phone: "(555) 010-0101",
      memberId: "DEMO-MBI-0010",
      contact: "Kenji Furukawa (son)",
      contactPhone: "(555) 010-0104",
      physician: "Dr. Natasha Bell, MD",
      extra: "Equipment at home: cane, chair cushion. No hospital bed.",
    }),
    {
      pageTitle: "Clinic Vital Signs Log",
      docType: "vitals-flowsheet",
      date: "2027-03-14",
      insertAfter: "dischargeSummary",
      lines: [
        "VITAL SIGNS LOG — Fictional Birchwood Family Practice (training demo)",
        "Patient: Leonard Furukawa. MRN DEMO-0010.",
        "Visit date | BP | HR | RR | Temp F | Weight | Pain score 0-10",
        "2026-10-12 | 126/76 | 70 | 16 | 97.9 | 162 lbs | 0",
        "2027-02-22 | 130/78 | 76 | 16 | 98.0 | 160 lbs | 3",
        "2027-03-14 | 128/76 | 72 | 16 | 97.9 | 159 lbs | 2",
        "Taken by the medical assistant at check-in. Initials on file.",
      ],
    },
    {
      pageTitle: "Clinic Nurse Note",
      docType: "progress-note",
      date: "2027-03-14",
      insertAfter: "dischargeSummary",
      lines: [
        "CLINIC NURSE NOTE — Fictional Birchwood Family Practice (training demo)",
        "Date 2027-03-14. Nurse: M. Trask, RN.",
        "Patient came with his son, walking with his cane. Sat down slowly and shifted his weight to the left side in the chair.",
        "Says he has spent most days in his armchair since the fall and sleeps there some nights.",
        "Wound cleaned and covered after the physician's exam. Spare dressings given for the weekend.",
        "Showed patient and son how to shift weight in the chair every 15 minutes and to stand up once an hour.",
        "Chair cushion ordered. Son will pick it up tomorrow.",
        "Home health referral faxed today. Clinic recheck booked for 4 weeks from now.",
      ],
    },
    duplicatePage("faceToFace", "Face-to-Face Encounter (second copy)", "dischargeSummary"),
    blankPage("dischargeSummary"),
    {
      pageTitle: "Visit Schedule",
      docType: "scheduling",
      date: "2027-03-16",
      insertAfter: "socVisitNote",
      lines: [
        `VISIT SCHEDULE — ${DEMO_AGENCY} (training demo)`,
        "Patient: Leonard Furukawa. MRN DEMO-0010. Start of care: 2027-03-16.",
        "Skilled nursing (SN): 2 visits a week for 3 weeks, then reassess.",
        "Physical therapy (PT): 2 visits a week for 3 weeks.",
        "Week 1: SN 2027-03-16 (done), SN 2027-03-19. PT evaluation 2027-03-17, PT 2027-03-20.",
        "Week 2: SN 2027-03-23, SN 2027-03-26. PT 2027-03-24, PT 2027-03-27.",
        "Preferred visit time: late afternoon, when his son visits.",
        "Scheduler: D. Amari. Patient lives alone; knock loudly and wait.",
      ],
    },
  ],
  medicationReview: [
    {
      med: "Calcium carbonate / antacid, over-the-counter, as needed for heartburn (patient reports rare use, none in several months)",
      answer: "supported",
      supports: "Gastro-esophageal reflux disease (GERD), stable, not treated this episode",
      reason: "The referral ties the antacid to documented GERD, so it is supported. Supported is not the same as coded: GERD is stable and unmanaged this episode.",
      sourceDoc: "Referral / Intake",
      evidence: "well controlled on an over-the-counter antacid as needed",
    },
    {
      med: "Acetaminophen 500 mg by mouth every 6 hours as needed for pain",
      answer: "supported",
      supports: "Pressure ulcer of the right buttock, stage 2",
      reason: "The History & Physical documents a tender wound site. The pain medicine is supported by the documented pressure ulcer.",
      sourceDoc: "History & Physical",
      evidence: "Wound site mildly tender.",
    },
    {
      med: "Multivitamin, one tablet by mouth once daily",
      answer: "no-documented-dx",
      reason: "The Medication Profile lists a multivitamin, but no page documents a deficiency. A supplement is never a reason to add a code.",
      sourceDoc: "Medication Profile",
      absentTerms: ["deficiency", "malnutrition"],
    },
  ],
  review,
};

export default case10;
