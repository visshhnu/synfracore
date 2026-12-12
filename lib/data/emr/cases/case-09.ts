import type { EmrCase } from "../types";
import { DEMO_AGENCY, duplicatePage, faceSheet, faxCover, unreadablePage } from "../packetPages";
import review from "./case-09-review";

const case09: EmrCase = {
  id: "case-09",
  title: "Resumption of Care After Hospital Stay with a New Diagnosis",
  difficulty: "tricky",
  patient: {
    name: "Beatrice Olenik",
    age: 75,
    sex: "F",
    mrn: "DEMO-0009",
    payer: "Medicare (demo)",
    socDate: "2027-02-01",
    rocDate: "2027-02-22",
    attendingPhysician: "Dr. Omar Siddiqui, MD",
  },
  episodeType: "ROC",
  documents: {
    referral: `SynfraCore Practice EMR — Resumption of Care Referral (fictional patient).
Patient: Beatrice Olenik. Age 75. This is a ROC following a hospitalization during an existing home health episode, not a new SOC.
Original reason for home health (SOC 2027-02-01): type 2 diabetes mellitus with a diabetic foot ulcer of the left heel, on long-term insulin, receiving skilled nursing for wound care and diabetes management.
Hospital stay: patient was hospitalized for 3 days, 2027-02-18 to 2027-02-21, after her son noticed an irregular pulse and brought her to the fictional Hartwell Memorial Hospital emergency department.
New diagnosis from the hospitalization: new-onset atrial fibrillation, not previously documented, confirmed on telemetry during the stay. Started on an anticoagulant, requiring new monitoring.
Wound status: the left heel ulcer was reassessed during the hospital stay by a wound consult; documented as unchanged from pre-admission, still limited to skin breakdown, no new findings.
Referring facility for the ROC: fictional Hartwell Memorial Hospital.
Ordered services at ROC: continue skilled nursing for wound care and diabetes management, add skilled nursing oversight for the new anticoagulant and atrial fibrillation monitoring.
Allergies: NKDA.
Referring physician: Dr. Omar Siddiqui, MD, fictional Hartwell Memorial Hospital.
Please complete the ROC assessment within 48 hours of the patient's return home per agency policy.`,
    faceToFace: `Face-to-Face Encounter Documentation (fictional, for training only).
Patient seen by Dr. Omar Siddiqui, MD, on 2027-02-21, the day of hospital discharge.
Encounter note: Ms. Olenik is a 75-year-old woman with type 2 diabetes mellitus with a diabetic foot ulcer of the left heel, on long-term insulin, who was hospitalized for 3 days after new-onset atrial fibrillation was identified, confirmed on telemetry.
She was started on an anticoagulant during this admission and will require ongoing monitoring for bleeding risk and medication adherence.
Her diabetic foot ulcer was reassessed by wound consult during the stay and found unchanged, still limited to skin breakdown.
Clinical justification for continued home health: patient remains homebound due to her wound care needs and now also requires closer monitoring for her new anticoagulant therapy and atrial fibrillation; resuming home health services, now including this new monitoring need, is medically necessary.
I certify the patient is under my care and that services ordered are reasonable and necessary.
Signed electronically by Dr. Omar Siddiqui, MD, 2027-02-21.`,
    dischargeSummary: `Fictional Hartwell Memorial Hospital — Discharge Summary (training demo only).
Patient: Beatrice Olenik. MRN DEMO-0009. Admission 2027-02-18. Discharge 2027-02-21.
Admitting diagnosis: irregular pulse, rule out arrhythmia.
Discharge diagnosis: new-onset atrial fibrillation, duration not specified by documentation, confirmed on telemetry. Type 2 diabetes mellitus with diabetic foot ulcer of the left heel, on long-term insulin, unchanged during this stay.
Hospital course: patient admitted after an irregular pulse was noted at home. Telemetry confirmed atrial fibrillation, not previously documented for this patient. Cardiology was consulted; started on an anticoagulant for stroke-risk reduction. No cardioversion performed this admission.
Wound consult reassessed the left heel ulcer; unchanged from pre-admission description, limited to skin breakdown, no new findings, home health wound care to continue unchanged.
Discharge condition: stable, in atrial fibrillation with a controlled heart rate, tolerating the new anticoagulant without bleeding complication during the stay.
Follow-up: cardiology in 1 week for anticoagulation monitoring, primary care in 2 weeks.
Home health ROC ordered to resume wound care and diabetes management, and to add monitoring for the new anticoagulant and atrial fibrillation.
Attending: Dr. Omar Siddiqui, MD. Electronically signed by Dr. Omar Siddiqui, MD, 2027-02-21.`,
    historyAndPhysical: `History & Physical — ROC Visit (fictional, training demo).
Chief complaint: here for home health ROC s/p 3-day hospitalization for new-onset atrial fibrillation, continuing wound care and diabetes management.
HPI: 75-year-old female with type 2 diabetes mellitus with a diabetic foot ulcer of the left heel, on long-term insulin, hospitalized for 3 days after new-onset atrial fibrillation was identified and treated with a newly started anticoagulant.
Review of systems: reports occasional palpitations, denies chest pain, denies SOB, denies bleeding or bruising since starting the anticoagulant.
Physical exam: VSS, BP 128/76, HR 88 irregular, consistent with atrial fibrillation. Left heel wound reassessed: unchanged from pre-hospitalization description, limited to skin breakdown, no fat layer exposed, no signs of infection.
Functional status: ambulates independently at baseline, no new functional decline noted from this hospitalization.
Assessment: type 2 diabetes mellitus with diabetic foot ulcer, left heel, on long-term insulin, continuing unchanged. New atrial fibrillation, now requiring anticoagulant monitoring, representing a new condition that affects this episode's plan of care.
Plan: resume skilled nursing for wound care and diabetes management, add skilled nursing oversight for anticoagulant monitoring and atrial fibrillation management.`,
    medicationList: [
      "Insulin glargine 20 units subcutaneously once daily at bedtime",
      "Apixaban 5 mg by mouth twice daily (newly started this hospitalization)",
      "Metformin 500 mg by mouth twice daily with meals",
    ],
    planOfCareOrders: `Plan of Care Orders — Resumption of Care (fictional, training demo).
Skilled nursing: three times weekly for 3 weeks, then reassess. Continue wound assessment and dressing changes for the left heel ulcer. Continue diabetes self-management and insulin administration oversight.
Add: anticoagulant monitoring for the newly started apixaban, including teaching on bleeding precautions and signs of bleeding to report. Monitor heart rate and rhythm at each visit given the new atrial fibrillation diagnosis.
Parameters: notify physician of any unusual bruising, blood in urine or stool, or heart rate over 110 or under 50.
Goals: patient and caregiver verbalize bleeding precautions and signs to report within 1 week. Wound shows continued healing progress within 3 weeks.
Diabetes management: continue insulin glargine as ordered, continue blood glucose monitoring at each visit, no changes to the insulin regimen at this time.
Follow-up coordination: confirm patient keeps the scheduled cardiology appointment for anticoagulation monitoring within 1 week of discharge.
Discipline frequency reviewed and approved by Dr. Omar Siddiqui, MD.`,
    socVisitNote: `ROC Visit Note — Skilled Nursing (fictional, training demo).
Visit date 2027-02-22. Nurse: M. Haddad, RN.
Patient alert, oriented, cooperative, son present during visit.
Vital signs: BP 126/74, HR 86 irregular, RR 16, Temp 97.8 F, blood glucose by fingerstick 164 mg/dL.
Wound assessment: left heel ulcer unchanged from hospital wound consult description, limited to skin breakdown, no fat layer exposed, no drainage, no odor, no signs of infection.
Cardiac: irregular rhythm consistent with known atrial fibrillation, no complaints of palpitations at rest today.
Reviewed anticoagulant teaching: bleeding precautions discussed, patient and son verbalized understanding of signs to report, including unusual bruising and blood in stool or urine.
Insulin administration observed, technique correct, no changes needed.
Patient denies chest pain, denies SOB, denies bleeding or bruising since starting apixaban.
Confirmed cardiology follow-up appointment is scheduled for later this week; reminded son of the appointment date and time.
Plan: continue skilled nursing per plan of care, reinforce anticoagulant teaching next visit, continue wound-healing progress monitoring.`,
  },
  answer: {
    primary: {
      code: "E11.621",
      why: "The diabetic foot ulcer remains the condition this home health episode has been built around. The hospital wound consult confirms it is unchanged, so it stays the focus of care and the primary diagnosis.",
      guideline: "I.A.15",
    },
    secondary: [
      {
        code: "L97.421",
        why: "E11.621 needs an additional code for the ulcer's site. The chart documents the left heel with breakdown of the skin only, unchanged from before the hospital stay.",
        guideline: "I.A.15",
        required: true,
      },
      {
        code: "I48.91",
        why: "This is new since the last episode update, and it now requires its own monitoring and a new medication. That meets the outpatient guidelines' test for reporting an additional diagnosis: it affects patient care and requires added nursing monitoring.",
        guideline: "IV.J",
        required: true,
      },
      {
        code: "Z79.4",
        why: "The chart documents ongoing long-term insulin use. The long-term drug use code stays on the diagnosis list at ROC, the same way it would have been coded at the original SOC.",
        guideline: "I.C.4.a.3",
        required: true,
      },
      {
        code: "Z79.84",
        why: "The chart documents both insulin and metformin, an oral antidiabetic drug, used together. The guidelines call for coding both drug-use codes when a patient is on both insulin and an oral antidiabetic drug.",
        guideline: "I.C.4.a.3",
        required: true,
      },
      {
        code: "Z79.01",
        why: "The chart documents apixaban newly started this hospitalization, with ongoing nursing monitoring for bleeding risk, so the long-term anticoagulant use status code is added.",
        guideline: "I.C.21.c.3",
        required: true,
      },
    ],
  },
  commonMistakes: [
    {
      wrongCode: "I48.20",
      whyWrong: "Chronic atrial fibrillation implies a known, longstanding condition. The chart documents this as new-onset, identified for the first time this hospitalization, so the unspecified-type code fits the documentation better than a code implying it was already chronic.",
    },
    {
      wrongCode: "I48.0",
      whyWrong: "Paroxysmal means the AF comes and goes on its own, usually clearing up within 7 days, and the chart would need to actually document that pattern. This chart doesn't — it describes AF found on telemetry during a hospitalization, not AF that came and went by itself.",
    },
  ],
  reviewedBy: null,
  documentedDiagnoses: [
    "Type 2 diabetes mellitus with diabetic foot ulcer of the left heel",
    "Long-term insulin use",
    "New-onset atrial fibrillation",
    "Anticoagulant therapy, newly started",
  ],
  packet: [
    faxCover({
      date: "2027-02-21",
      time: "13:36",
      fromFacility: "Fictional Hartwell Memorial Hospital",
      fromDept: "Case Management",
      fromFax: "(555) 010-0128",
      callback: "(555) 010-0129",
      patient: "Beatrice Olenik",
      re: "Resumption of home health care after a hospital stay, 2027-02-18 to 2027-02-21",
      note: "Patient goes home today. She is already on service with your agency.",
    }),
    faceSheet({
      nameLastFirst: "Olenik, Beatrice",
      sex: "F",
      dob: "1951-10-26",
      age: 75,
      mrn: "DEMO-0009",
      address: "77 Sample Way, Demo City",
      phone: "(555) 010-0191",
      memberId: "DEMO-MBI-0009",
      contact: "Peter Olenik (son)",
      contactPhone: "(555) 010-0194",
      physician: "Dr. Omar Siddiqui, MD",
      extra: "Home health agency on record at admission: Fictional Harbor Home Health, on service since 2027-02-01.",
    }),
    {
      pageTitle: "Vital Signs Flowsheet",
      docType: "vitals-flowsheet",
      date: "2027-02-21",
      insertAfter: "dischargeSummary",
      lines: [
        "VITAL SIGNS FLOWSHEET — Fictional Hartwell Memorial Hospital (training demo)",
        "Patient: Beatrice Olenik. MRN DEMO-0009.",
        "Date and time | BP | HR and rhythm | RR | Temp F | O2 sat | Fingerstick glucose",
        "2027-02-18 16:00 | 138/84 | 118 irregular | 20 | 98.1 | 96% RA | 182 mg/dL",
        "2027-02-19 08:00 | 132/80 | 102 irregular | 18 | 98.0 | 97% RA | 158 mg/dL",
        "2027-02-20 08:00 | 130/78 | 92 irregular | 16 | 97.9 | 97% RA | 149 mg/dL",
        "2027-02-21 07:30 | 128/76 | 88 irregular | 16 | 97.8 | 98% RA | 156 mg/dL",
        "Recorded by nursing staff. Initials on file.",
      ],
    },
    {
      pageTitle: "Hospital Nursing Progress Note",
      docType: "progress-note",
      date: "2027-02-20",
      insertAfter: "dischargeSummary",
      lines: [
        "NURSING PROGRESS NOTE — Fictional Hartwell Memorial Hospital (training demo)",
        "Date 2027-02-20, day shift. Nurse: S. Lindahl, RN.",
        "Patient awake and alert, walking in the room on her own. Heart monitor on all shift; rhythm stayed irregular, rate in the 90s.",
        "Ate all meals. Gave her own bedtime insulin last night with a nurse watching; technique was correct.",
        "Left heel dressing dry and in place. The wound nurse saw her this morning; see the wound consult note for details.",
        "Heel kept off the mattress with a pillow under the calf. Patient reminded to wear the heel-protecting shoe when walking.",
        "Pharmacist taught patient and son about the new blood thinner: take it twice a day, and what bleeding to watch for.",
        "No bleeding or bruising seen this shift.",
        "Discharge planning: home tomorrow if the heart rate stays steady. Her home health agency has been told.",
      ],
    },
    duplicatePage("dischargeSummary", "Hospital Discharge Summary (second copy)", "dischargeSummary"),
    unreadablePage("dischargeSummary", "\"...Hartwell Memorial Hospital... wound consult... [text smeared]...\""),
    {
      pageTitle: "Visit Schedule",
      docType: "scheduling",
      date: "2027-02-22",
      insertAfter: "socVisitNote",
      lines: [
        `VISIT SCHEDULE — ${DEMO_AGENCY} (training demo)`,
        "Patient: Beatrice Olenik. MRN DEMO-0009. Start of care: 2027-02-01. Resumption of care: 2027-02-22.",
        "Visits before the hospital stay: SN 3 a week from 2027-02-01. Last visit before admission: 2027-02-17.",
        "Visits on hold: 2027-02-18 to 2027-02-21 (patient in hospital).",
        "Skilled nursing (SN) after resumption: 3 visits a week for 3 weeks, then reassess.",
        "Week 1: SN 2027-02-22 (done), SN 2027-02-24, SN 2027-02-26.",
        "Week 2: SN 2027-03-01, SN 2027-03-03, SN 2027-03-05.",
        "Do not book a visit during her heart clinic appointment this week; her son has the time.",
        "Scheduler: D. Amari.",
      ],
    },
  ],
  medicationReview: [
    {
      med: "Insulin glargine 20 units subcutaneously once daily at bedtime",
      answer: "supported",
      supports: "Type 2 diabetes mellitus with diabetic foot ulcer of the left heel",
      alsoAccept: ["Long-term insulin use"],
      reason: "Physician Orders name insulin glargine under diabetes management, and type 2 diabetes is documented. This medicine is supported.",
      sourceDoc: "Physician Orders",
      evidence: "Diabetes management: continue insulin glargine as ordered",
    },
    {
      med: "Apixaban 5 mg by mouth twice daily (newly started this hospitalization)",
      answer: "supported",
      supports: "New-onset atrial fibrillation",
      alsoAccept: ["Anticoagulant therapy, newly started"],
      reason: "The discharge summary says the anticoagulant was started for the newly found atrial fibrillation. This medicine is supported.",
      sourceDoc: "Hospital Discharge Summary",
      evidence: "Telemetry confirmed atrial fibrillation, not previously documented for this patient. Cardiology was consulted; started on an anticoagulant",
    },
    {
      med: "Metformin 500 mg by mouth twice daily with meals",
      answer: "supported",
      supports: "Type 2 diabetes mellitus with diabetic foot ulcer of the left heel",
      reason: "The referral documents type 2 diabetes. Metformin is a diabetes medicine, so a documented diagnosis matches it.",
      sourceDoc: "Referral / Intake",
      evidence: "type 2 diabetes mellitus with a diabetic foot ulcer of the left heel, on long-term insulin",
    },
  ],
  review,
};

export default case09;
