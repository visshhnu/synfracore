import type { EmrCase } from "../types";
import { DEMO_AGENCY, blankPage, duplicatePage, faceSheet, faxCover } from "../packetPages";
import review from "./case-06-review";

const case06: EmrCase = {
  id: "case-06",
  title: "Stroke with Residual Hemiplegia",
  difficulty: "core",
  patient: {
    name: "Walter Nguyen",
    age: 69,
    sex: "M",
    mrn: "DEMO-0006",
    payer: "Medicare (demo)",
    socDate: "2027-02-21",
    attendingPhysician: "Dr. Felicity Adeyemi, MD",
  },
  episodeType: "SOC",
  documents: {
    referral: `SynfraCore Practice EMR — Referral / Intake Form (fictional patient).
Patient: Walter Nguyen. Age 69. Referring facility: Fictional Northside Rehabilitation Hospital.
Reason for referral: skilled nursing, physical therapy, occupational therapy, and speech therapy following inpatient rehabilitation for a stroke.
History: patient has a longstanding history of hypertension, is right-handed, and suffered an acute ischemic stroke (cerebral infarction) 7 weeks ago, confirmed on imaging, affecting the left cerebral hemisphere. Completed 3 weeks of inpatient rehabilitation prior to this referral.
Residual deficits documented at discharge from rehab: right-sided hemiplegia (right is the dominant side for this right-handed patient) and expressive aphasia, both directly resulting from the stroke.
Home situation: lives with spouse, one-story home with a ramp already installed, uses a wheelchair for longer distances and a quad cane for short distances with assistance.
Ordered services: skilled nursing for medication management and skin assessment given reduced mobility. Physical therapy for gait and strengthening. Occupational therapy for ADL retraining. Speech therapy for expressive aphasia.
Rehab discharge summary diagnosis section lists: "cerebral infarction, now with residual right hemiplegia (dominant side) and expressive aphasia."
Allergies: NKDA.
Referring physician: Dr. Felicity Adeyemi, MD, fictional Northside Rehabilitation Hospital.
Please evaluate and establish plan of care within 48 hours of referral per agency policy.`,
    faceToFace: `Face-to-Face Encounter Documentation (fictional, for training only).
Patient seen by Dr. Felicity Adeyemi, MD, on 2027-02-19, at the inpatient rehabilitation discharge visit.
Encounter note: Mr. Nguyen is a 69-year-old right-handed man, 7 weeks s/p acute ischemic stroke affecting the left cerebral hemisphere, who has completed 3 weeks of inpatient rehabilitation with residual right-sided hemiplegia and expressive aphasia.
He has made steady progress in rehab but continues to require moderate assistance for mobility and has ongoing difficulty with expressive communication.
Clinical justification for home health: patient is homebound due to his residual hemiplegia, requiring a wheelchair or cane with assistance for any mobility outside the home; outpatient therapy visits are not currently safe or practical given his level of assistance needed.
Continued skilled nursing, physical therapy, occupational therapy, and speech therapy are medically necessary to continue his recovery trajectory from inpatient rehabilitation.
I certify the patient is under my care and that services ordered are reasonable and necessary.
Signed electronically by Dr. Felicity Adeyemi, MD, 2027-02-19.`,
    dischargeSummary: `Fictional Northside Rehabilitation Hospital — Discharge Summary (training demo only).
Patient: Walter Nguyen. MRN DEMO-0006. Rehabilitation admission 2027-01-30. Discharge 2027-02-20.
Admitting diagnosis: acute ischemic stroke (cerebral infarction), left hemisphere, 2 weeks prior to rehab admission, transferred from an acute hospital stay. PMH: longstanding hypertension.
Discharge diagnosis: cerebral infarction, with residual right hemiplegia, right being this patient's dominant side, and residual expressive aphasia.
Rehabilitation course: patient participated in 3 weeks of physical therapy, occupational therapy, and speech therapy. Made steady gains in mobility, now requiring moderate assistance rather than maximal assistance for transfers and ambulation with a quad cane for short distances.
Speech therapy documented ongoing expressive aphasia, improving slowly, with patient able to communicate basic needs but with noticeable word-finding difficulty.
Discharge condition: stable, right hemiplegia and expressive aphasia both persisting as residual effects of the stroke, no new neurological deficits.
Discharge plan: home health services for continued physical therapy, occupational therapy, speech therapy, and skilled nursing oversight.
Attending: Dr. Felicity Adeyemi, MD. Electronically signed by Dr. Felicity Adeyemi, MD, 2027-02-20.`,
    historyAndPhysical: `History & Physical — SOC Visit (fictional, training demo).
Chief complaint: here for home health SOC s/p stroke and inpatient rehabilitation, with residual right hemiplegia and expressive aphasia.
HPI: 69-year-old right-handed male with a longstanding history of hypertension, 7 weeks s/p acute ischemic stroke affecting the left cerebral hemisphere, completed inpatient rehabilitation, now with persistent right-sided hemiplegia and expressive aphasia.
Review of systems: patient communicates basic needs with noticeable word-finding difficulty, no new weakness beyond the known right-sided deficit, denies headache, denies new numbness.
Physical exam: VSS, BP 128/78, HR 72. Right upper and lower extremity with reduced strength and motor control, consistent with documented hemiplegia. Left side strength intact. Speech notable for expressive aphasia, word-finding pauses, comprehension appears largely intact.
Functional status: uses wheelchair for longer distances, quad cane for short distances with moderate assist, requires assistance with some ADLs due to right-sided weakness.
Assessment: cerebral infarction with residual right hemiplegia (dominant side) and expressive aphasia, both ongoing sequelae of the stroke.
Plan: skilled nursing for skin and medication oversight, physical therapy for gait and strengthening, occupational therapy for ADL retraining, speech therapy for expressive aphasia.`,
    medicationList: [
      "Aspirin 81 mg by mouth once daily",
      "Atorvastatin 40 mg by mouth once daily at bedtime",
      "Lisinopril 10 mg by mouth once daily",
    ],
    planOfCareOrders: `Plan of Care Orders (fictional, training demo).
Skilled nursing: once weekly for 4 weeks. Medication management, skin assessment given reduced mobility and right-sided weakness, blood pressure monitoring.
Physical therapy: 2-3 times weekly for 6 weeks. Focus of care: gait training, right lower-extremity strengthening, balance training, progression from wheelchair toward more consistent cane use.
Occupational therapy: 2 times weekly for 6 weeks. Focus of care: right upper-extremity retraining, ADL retraining including dressing and bathing with one-handed and adaptive techniques.
Speech therapy: 2-3 times weekly for 6 weeks. Focus of care: expressive aphasia treatment, word-finding strategies, functional communication training.
Goals: patient ambulates with quad cane and supervision within 4 weeks. Patient demonstrates improved functional communication for basic needs within 6 weeks.
Caregiver training: spouse to be included in therapy sessions as able, to learn safe transfer technique and communication strategies that support the patient's expressive aphasia.
Discipline frequency reviewed and approved by Dr. Felicity Adeyemi, MD.`,
    socVisitNote: `SOC Visit Note — Skilled Nursing (fictional, training demo).
Visit date 2027-02-21. Nurse: C. Alabi, RN.
Patient alert, oriented, cooperative, spouse present and assists with communication at times.
Vital signs: BP 130/80, HR 74, RR 16, Temp 98.0 F.
Right-sided weakness assessed: reduced strength in right arm and leg, consistent with known hemiplegia, no new deficit noted compared to rehab discharge documentation.
Skin assessment: intact throughout, no pressure areas noted on right side despite reduced mobility, spouse assisting with repositioning reminders.
Communication: patient able to answer yes/no questions reliably, some word-finding difficulty on open-ended questions, spouse assists in clarifying patient's intended meaning when needed.
Medication reconciliation completed with patient and spouse; reviewed blood pressure medications, including the importance of taking lisinopril consistently every day.
Patient denies new weakness, denies headache, denies falls since rehab discharge, denies chest pain.
Plan: continue skilled nursing per plan of care, coordinate closely with PT, OT, and speech therapy on shared functional goals.`,
  },
  answer: {
    primary: {
      code: "I69.351",
      why: "The stroke is in the past and the hemiplegia is a lasting residual effect, so a sequela code is used. The chart confirms the patient is right-handed and the right side is affected, so the dominant-side code is correct.",
      guideline: "I.C.9.d",
    },
    secondary: [
      {
        code: "I69.320",
        why: "The chart documents expressive aphasia as a separate ongoing residual effect of the same stroke, directly addressed by speech therapy, so it is coded as its own sequela.",
        guideline: "I.C.9.d",
        required: true,
      },
      {
        code: "I10",
        why: "The chart documents longstanding hypertension, and this episode's plan of care orders blood pressure monitoring, so it affects this episode's care and is coded.",
        guideline: "IV.J",
        required: true,
      },
    ],
  },
  commonMistakes: [
    {
      wrongCode: "I69.354",
      whyWrong: "This code is for the non-dominant side. The chart clearly states the patient is right-handed and the right side is affected, so the right side is the dominant side here, not the non-dominant side.",
    },
    {
      wrongCode: "I63.9",
      whyWrong: "An unspecified cerebral infarction code describes the acute event itself. Seven weeks later, with rehabilitation complete and only the residual deficits remaining, a sequela code for the specific residual effect is correct instead.",
    },
  ],
  reviewedBy: null,
  documentedDiagnoses: [
    "Cerebral infarction (stroke) with residual right dominant-side hemiplegia",
    "Expressive aphasia after cerebral infarction (stroke)",
    "Hypertension",
  ],
  packet: [
    faxCover({
      date: "2027-02-20",
      time: "09:20",
      fromFacility: "Fictional Northside Rehabilitation Hospital",
      fromDept: "Case Management",
      fromFax: "(555) 010-0192",
      callback: "(555) 010-0193",
      patient: "Walter Nguyen",
      re: "Home health referral, start of care requested 2027-02-21",
      note: "Patient goes home today.",
    }),
    faceSheet({
      nameLastFirst: "Nguyen, Walter",
      sex: "M",
      dob: "1957-07-30",
      age: 69,
      mrn: "DEMO-0006",
      address: "19 Sample Lane, Demo City",
      phone: "(555) 010-0161",
      memberId: "DEMO-MBI-0006",
      contact: "Grace Nguyen (spouse)",
      contactPhone: "(555) 010-0164",
      physician: "Dr. Felicity Adeyemi, MD",
      extra: "Equipment at home: wheelchair, quad cane, entry ramp, shower bench.",
    }),
    {
      pageTitle: "Vital Signs Flowsheet",
      docType: "vitals-flowsheet",
      date: "2027-02-20",
      insertAfter: "dischargeSummary",
      lines: [
        "VITAL SIGNS FLOWSHEET — Fictional Northside Rehabilitation Hospital (training demo)",
        "Patient: Walter Nguyen. MRN DEMO-0006.",
        "Date and time | BP | HR | RR | Temp F | O2 sat",
        "2027-02-17 08:00 | 132/80 | 74 | 16 | 98.0 | 97% RA",
        "2027-02-18 08:00 | 130/78 | 72 | 16 | 97.9 | 98% RA",
        "2027-02-19 08:00 | 128/78 | 72 | 16 | 98.1 | 97% RA",
        "2027-02-20 07:30 | 130/80 | 74 | 16 | 98.0 | 97% RA",
        "Recorded by nursing staff. Initials on file.",
      ],
    },
    {
      pageTitle: "Rehab Therapy Progress Note",
      docType: "progress-note",
      date: "2027-02-18",
      insertAfter: "dischargeSummary",
      lines: [
        "PHYSICAL THERAPY PROGRESS NOTE — Fictional Northside Rehabilitation Hospital (training demo)",
        "Date 2027-02-18. Therapist: A. Rossi, PT.",
        "Session 45 minutes in the therapy gym. Patient worked hard and needed two seated rests.",
        "Bed to wheelchair: moderate help from one person, with a gait belt.",
        "Walking: 40 feet with the quad cane in his left hand and moderate help from one person; wheelchair followed behind.",
        "Right foot catches on the floor when he tires. Therapist cued him to slow down.",
        "Spouse watched the session and practised the wheelchair-to-car transfer once with the therapist's hands on.",
        "Patient uses gestures and short words to answer; spouse helps when he cannot find a word.",
        "Plan: continue daily therapy until discharge. Home program sheet with pictures given to spouse.",
      ],
    },
    duplicatePage("dischargeSummary", "Hospital Discharge Summary (second copy)", "dischargeSummary"),
    blankPage("dischargeSummary"),
    {
      pageTitle: "Visit Schedule",
      docType: "scheduling",
      date: "2027-02-21",
      insertAfter: "socVisitNote",
      lines: [
        `VISIT SCHEDULE — ${DEMO_AGENCY} (training demo)`,
        "Patient: Walter Nguyen. MRN DEMO-0006. Start of care: 2027-02-21.",
        "Skilled nursing (SN): 1 visit a week for 4 weeks.",
        "Physical therapy (PT): 2-3 visits a week for 6 weeks. Occupational therapy (OT): 2 visits a week for 6 weeks. Speech therapy (ST): 2-3 visits a week for 6 weeks.",
        "Week 1: SN 2027-02-21 (done). PT evaluation 2027-02-22. OT evaluation 2027-02-23. ST evaluation 2027-02-24.",
        "Week 1 continued: PT 2027-02-25, OT 2027-02-26, ST 2027-02-26.",
        "No more than two therapy visits on the same day; patient tires by mid-afternoon.",
        "Scheduler: D. Amari. Call the spouse to confirm visits; the patient does not use the phone.",
      ],
    },
  ],
  medicationReview: [
    {
      med: "Aspirin 81 mg by mouth once daily",
      answer: "supported",
      supports: "Cerebral infarction (stroke) with residual right dominant-side hemiplegia",
      alsoAccept: ["Expressive aphasia after cerebral infarction (stroke)", "no-documented-dx"],
      reason: "The referral documents an ischemic stroke, which aspirin fits. No line states the reason, so \"no matching diagnosis\" is accepted too. It adds no code.",
      sourceDoc: "Referral / Intake",
      evidence: "suffered an acute ischemic stroke (cerebral infarction) 7 weeks ago",
    },
    {
      med: "Atorvastatin 40 mg by mouth once daily at bedtime",
      answer: "supported",
      supports: "Cerebral infarction (stroke) with residual right dominant-side hemiplegia",
      alsoAccept: ["Expressive aphasia after cerebral infarction (stroke)", "no-documented-dx"],
      reason: "After an ischemic stroke a statin is standard prevention. Supported by the documented stroke. Don't add a cholesterol code from the medicine.",
      sourceDoc: "Referral / Intake",
      evidence: "suffered an acute ischemic stroke (cerebral infarction) 7 weeks ago",
      // Proves "don't add a cholesterol code": no lipid diagnosis is documented anywhere.
      absentTerms: ["cholesterol", "lipid", "hyperlipidemia"],
    },
    {
      med: "Lisinopril 10 mg by mouth once daily",
      answer: "supported",
      supports: "Hypertension",
      reason: "The SOC Visit Note calls lisinopril a blood pressure medicine, and hypertension is documented. This medicine is supported.",
      sourceDoc: "SOC Visit Note",
      evidence: "reviewed blood pressure medications, including the importance of taking lisinopril consistently every day",
    },
  ],
  review,
};

export default case06;
