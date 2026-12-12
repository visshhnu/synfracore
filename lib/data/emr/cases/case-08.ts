import type { EmrCase } from "../types";
import { DEMO_AGENCY, blankPage, duplicatePage, faceSheet, faxCover } from "../packetPages";
import review from "./case-08-review";

const case08: EmrCase = {
  id: "case-08",
  title: "Query Case: Conflicting Heart Failure Documentation",
  difficulty: "tricky",
  patient: {
    name: "Charles Dupree",
    age: 80,
    sex: "M",
    mrn: "DEMO-0008",
    payer: "Medicare (demo)",
    socDate: "2027-01-29",
    attendingPhysician: "Dr. Yvonne Tran, MD",
  },
  episodeType: "SOC",
  documents: {
    referral: `SynfraCore Practice EMR — Referral / Intake Form (fictional patient).
Patient: Charles Dupree. Age 80. Referring facility: Fictional Pinecrest General Hospital.
Reason for referral: skilled nursing for disease management following a hospitalization for shortness of breath.
PMH: hypertension, "CHF" per the hospital paperwork, type 2 diabetes mellitus.
Admitting complaint: SOB and leg swelling over 1 week.
Hospital course: treated with IV diuretics with good response. The discharge diagnosis section lists "CHF" without stating whether it is systolic or diastolic heart failure, and without stating whether it is acute, chronic, or acute on chronic.
Home situation: lives with adult son, one-story home, independent with a rolling walker.
Ordered services: skilled nursing for cardiac disease management, vital signs, weight monitoring, medication teaching.
Documentation note from intake coordinator: the discharge paperwork received with this referral does not specify whether the heart failure is systolic or diastolic, or whether it is acute, chronic, or acute on chronic. Two different hospital progress notes in the packet appear to describe the echocardiogram result differently from each other, and the formal echo report itself was not included with this referral packet.
Allergies: NKDA.
Referring physician: Dr. Yvonne Tran, MD, fictional Pinecrest General Hospital.
Please evaluate and establish plan of care within 48 hours of referral per agency policy.`,
    faceToFace: `Face-to-Face Encounter Documentation (fictional, for training only).
Patient seen by Dr. Yvonne Tran, MD, on 2027-01-27, the day before hospital discharge.
Encounter note: Mr. Dupree is an 80-year-old man with hypertension, "CHF," and type 2 diabetes, admitted for SOB and leg swelling, treated with IV diuretics with good response.
This note does not specify whether the heart failure is systolic or diastolic, nor whether it is acute, chronic, or acute on chronic. An echo was ordered during this stay but the written result is not available in this referral packet.
Clinical justification for home health: patient is homebound due to combined cardiac and functional limitations following this admission. He requires skilled oversight of his diuretic therapy and ongoing monitoring of his weight and vital signs to detect early signs of worsening heart failure before they require another hospitalization.
Home health skilled nursing for cardiac disease management is medically necessary.
I certify the patient is under my care and that services ordered are reasonable and necessary.
Signed electronically by Dr. Yvonne Tran, MD, 2027-01-27.`,
    dischargeSummary: `Fictional Pinecrest General Hospital — Discharge Summary (training demo only).
Patient: Charles Dupree. MRN DEMO-0008. Admission 2027-01-24. Discharge 2027-01-28.
Admitting diagnosis: SOB, leg swelling, rule out heart failure exacerbation.
Discharge diagnosis: CHF. Hypertension. Type 2 diabetes mellitus.
Hospital course: patient admitted with 1 week of worsening SOB and leg swelling. Treated with IV furosemide with good diuretic response. An echocardiogram was ordered during this admission.
A nursing progress note from hospital day 2 states "echo shows preserved ejection fraction." A separate physician progress note from hospital day 3 states "echo c/w reduced EF, will discuss with cardiology." Neither note is corrected in the remaining chart, and the formal echo report itself is not included in this discharge packet.
The discharge diagnosis line simply states "CHF" without specifying systolic, diastolic, acute, or chronic.
Discharge condition: stable, improved SOB and leg swelling.
Follow-up: primary care in 1 week, cardiology referral pending.
Home health ordered for disease management and medication teaching.
Attending: Dr. Yvonne Tran, MD. Electronically signed by Dr. Yvonne Tran, MD, 2027-01-28.`,
    historyAndPhysical: `History & Physical — SOC Visit (fictional, training demo).
Chief complaint: here for home health SOC s/p hospitalization for CHF, hypertension, type 2 diabetes.
HPI: 80-year-old male with hypertension, "CHF" of undocumented type, and type 2 diabetes, recently discharged after a 4-day admission for SOB and leg swelling.
Review of systems: denies current SOB at rest, mild DOE with activity. Denies chest pain. Reports leg swelling much improved since discharge.
Physical exam: VSS, BP 130/80, HR 76 regular, RR 18, O2 sat 97% room air. Lungs CTA bilaterally. Heart RRR, no murmur appreciated. Trace BLE edema bilaterally.
Chart review: the hospital discharge summary and progress notes contain conflicting statements about the echo result — one nursing note says preserved ejection fraction, a separate physician note says reduced ejection fraction, and the formal echo report is not available in the referral packet.
Functional status: ambulates with rolling walker, independent in most ADLs.
Assessment: hypertension and heart failure of undocumented, conflicting type, with type 2 diabetes.
Plan: skilled nursing for disease management; coding of the heart failure type requires physician clarification before the plan of care diagnosis list is finalized.`,
    medicationList: [
      "Furosemide 40 mg by mouth once daily",
      "Lisinopril 10 mg by mouth once daily",
      "Metformin 500 mg by mouth twice daily with meals",
      "Atorvastatin 20 mg by mouth once daily at bedtime",
    ],
    planOfCareOrders: `Plan of Care Orders (fictional, training demo).
Skilled nursing: twice weekly for 4 weeks, then reassess. Disease management for hypertension, heart failure (type pending physician clarification), and type 2 diabetes. Medication reconciliation and teaching. Daily weight log review.
Vital sign monitoring with parameters: notify physician if weight gain over 2 lbs in 1 day or 3 lbs in 3 days, SBP under 90 or over 180, HR under 50 or over 110.
Diet: low-sodium diet, 2 gram sodium restriction, fluid intake reviewed with patient and son.
Goals: patient and caregiver verbalize understanding of weight-monitoring parameters within 2 weeks. Patient demonstrates correct daily weight-log technique within 1 week.
Diabetes management: continue routine blood glucose monitoring and metformin as ordered, no changes at this time.
Safety: fall precautions, non-skid footwear, review of rolling walker fit and condition, home environment check for trip hazards.
Discipline frequency reviewed and approved by Dr. Yvonne Tran, MD, pending diagnosis clarification.`,
    socVisitNote: `SOC Visit Note — Skilled Nursing (fictional, training demo).
Visit date 2027-01-29. Nurse: S. Whitfield, RN.
Patient alert, oriented, cooperative, son present during visit.
Vital signs: BP 128/78, HR 74, RR 18, Temp 97.8 F, weight stable from last documented weight.
Cardiovascular: RRR, no murmur appreciated, trace BLE edema, pedal pulses palpable bilaterally.
Respiratory: lungs CTA bilaterally, no SOB at rest.
Reviewed available hospital documentation again at this visit; confirmed the conflicting echo statements noted at SOC (one note says preserved ejection fraction, another says reduced ejection fraction) remain unresolved, and the formal echo report is still not available.
Skin: intact, no pressure areas, no breakdown noted.
Medication reconciliation completed with patient and son; reviewed furosemide, lisinopril, metformin, and atorvastatin purposes and timing.
Patient denies chest pain, denies increased SOB, denies new BLE edema since discharge, denies dizziness.
Plan: continue skilled nursing per plan of care, await physician response to query before finalizing heart failure type on the diagnosis list.`,
  },
  answer: {
    primary: {
      code: "",
      why: "The hospital notes directly conflict on whether the ejection fraction is preserved or reduced, and the formal echo report isn't available. No systolic/diastolic heart failure code can be chosen from this documentation, and the guidelines require querying the physician instead of coding from conflicting notes.",
      guideline: "Official Guidelines",
    },
    secondary: [],
    queryNeeded: {
      reason: "The hospital documentation has two conflicting statements about the echo result (one note says preserved ejection fraction, another says reduced ejection fraction) and the formal echo report itself is missing from the referral packet. A non-leading query to Dr. Yvonne Tran, MD, asking her to confirm and document the specific type of heart failure (systolic or diastolic) and its acuity (acute, chronic, or acute on chronic), resolves this before any heart-failure-type code is chosen.",
      knownCodes: "What's already certain: hypertension with heart failure is presumed linked, so I11.0 is coded (I.C.9.a.1), plus E11.9 and Z79.84 (metformin). What needs the query: the type and acuity of heart failure (I50.-), because the two echo notes conflict.",
      compliantExample: "Please clarify the type and acuity of heart failure being treated, based on your clinical judgement: [ ] systolic/HFrEF  [ ] diastolic/HFpEF  [ ] combined  [ ] other  [ ] unable to determine.",
    },
  },
  commonMistakes: [
    {
      wrongCode: "I50.9",
      whyWrong: "Coding heart failure as unspecified type is a guess dressed up as a code — the chart has two specific, conflicting statements about the ejection fraction, not an absence of information, so the right action is to resolve the conflict with a query, not to default to an unspecified code.",
    },
    {
      wrongCode: "I50.22",
      whyWrong: "Picking the reduced-ejection-fraction note while ignoring the preserved-ejection-fraction note (or the reverse) selects one of two conflicting statements without resolving which one is correct — exactly the situation a physician query is meant to resolve.",
    },
  ],
  reviewedBy: null,
  documentedDiagnoses: [
    "Hypertension",
    "Heart failure (\"CHF\"), type and acuity not documented",
    "Type 2 diabetes mellitus",
  ],
  packet: [
    faxCover({
      date: "2027-01-28",
      time: "14:02",
      fromFacility: "Fictional Pinecrest General Hospital",
      fromDept: "Case Management",
      fromFax: "(555) 010-0118",
      callback: "(555) 010-0119",
      patient: "Charles Dupree",
      re: "Home health referral, start of care requested 2027-01-29",
      note: "Patient goes home today. Some test reports were not ready to send.",
    }),
    faceSheet({
      nameLastFirst: "Dupree, Charles",
      sex: "M",
      dob: "1946-03-03",
      age: 80,
      mrn: "DEMO-0008",
      address: "63 Sample Boulevard, Demo City",
      phone: "(555) 010-0181",
      memberId: "DEMO-MBI-0008",
      contact: "Andre Dupree (son)",
      contactPhone: "(555) 010-0184",
      physician: "Dr. Yvonne Tran, MD",
      extra: "Advance directive on file: no. Information sheet given to the patient's son.",
    }),
    {
      pageTitle: "Vital Signs Flowsheet",
      docType: "vitals-flowsheet",
      date: "2027-01-28",
      insertAfter: "dischargeSummary",
      lines: [
        "VITAL SIGNS FLOWSHEET — Fictional Pinecrest General Hospital (training demo)",
        "Patient: Charles Dupree. MRN DEMO-0008.",
        "Date and time | BP | HR | RR | Temp F | O2 sat | Weight",
        "2027-01-24 18:00 | 146/86 | 92 | 24 | 98.2 | 92% RA | 198 lbs",
        "2027-01-25 08:00 | 140/84 | 88 | 22 | 98.0 | 94% RA | 196 lbs",
        "2027-01-26 08:00 | 134/82 | 82 | 20 | 97.9 | 95% RA | 194 lbs",
        "2027-01-27 08:00 | 130/80 | 78 | 18 | 97.8 | 96% RA | 192 lbs",
        "2027-01-28 07:30 | 130/80 | 76 | 18 | 97.9 | 97% RA | 192 lbs",
        "Recorded by nursing staff. Initials on file.",
      ],
    },
    {
      pageTitle: "Hospital Nursing Progress Note",
      docType: "progress-note",
      date: "2027-01-27",
      insertAfter: "dischargeSummary",
      lines: [
        "NURSING PROGRESS NOTE — Fictional Pinecrest General Hospital (training demo)",
        "Date 2027-01-27, hospital day 4, day shift. Nurse: F. Okoye, RN.",
        "Patient awake and alert, in good spirits. Ate all of breakfast and most of lunch.",
        "Walked the length of the hallway with his rolling walker and one staff member beside him. No rest needed.",
        "Says his breathing is much easier and his shoes fit again. Slept flat last night with one pillow.",
        "Intake 1200 mL, output 2100 mL this shift. Morning weight 192 lbs.",
        "Fingerstick glucose before lunch 142 mg/dL.",
        "Son visited and asked how to keep a daily weight log at home. Blank log sheet given.",
        "Discharge planning: home health arranged for tomorrow. This shift did not receive any new test reports for the chart.",
      ],
    },
    duplicatePage("faceToFace", "Face-to-Face Encounter (second copy)", "dischargeSummary"),
    blankPage("dischargeSummary"),
    {
      pageTitle: "Visit Schedule",
      docType: "scheduling",
      date: "2027-01-29",
      insertAfter: "socVisitNote",
      lines: [
        `VISIT SCHEDULE — ${DEMO_AGENCY} (training demo)`,
        "Patient: Charles Dupree. MRN DEMO-0008. Start of care: 2027-01-29.",
        "Skilled nursing (SN): 2 visits a week for 4 weeks, then reassess.",
        "Week 1: SN 2027-01-29 (done), SN 2027-02-01.",
        "Week 2: SN 2027-02-04, SN 2027-02-08.",
        "Preferred visit time: afternoons, when his son is home from work.",
        "Office note: the diagnosis list for the plan of care is on hold until the physician answers the coder's question.",
        "Scheduler: D. Amari.",
      ],
    },
  ],
  medicationReview: [
    {
      med: "Furosemide 40 mg by mouth once daily",
      answer: "supported",
      supports: "Heart failure (\"CHF\"), type and acuity not documented",
      reason: "The discharge summary documents CHF treated with furosemide. The medicine is supported, but it cannot tell you the type of heart failure. Still query.",
      queryWorthy: true,
      sourceDoc: "Hospital Discharge Summary",
      evidence: "Treated with IV furosemide with good diuretic response.",
    },
    {
      med: "Lisinopril 10 mg by mouth once daily",
      answer: "supported",
      supports: "Hypertension",
      alsoAccept: ["Heart failure (\"CHF\"), type and acuity not documented"],
      reason: "The discharge summary lists hypertension as a diagnosis. Lisinopril is a blood pressure medicine, so a documented diagnosis matches it.",
      sourceDoc: "Hospital Discharge Summary",
      evidence: "Discharge diagnosis: CHF. Hypertension. Type 2 diabetes mellitus.",
    },
    {
      med: "Metformin 500 mg by mouth twice daily with meals",
      answer: "supported",
      supports: "Type 2 diabetes mellitus",
      reason: "Physician Orders name metformin under diabetes management, and type 2 diabetes is documented. This medicine is supported.",
      sourceDoc: "Physician Orders",
      evidence: "Diabetes management: continue routine blood glucose monitoring and metformin as ordered",
    },
    {
      med: "Atorvastatin 20 mg by mouth once daily at bedtime",
      answer: "no-documented-dx",
      reason: "The SOC Visit Note reviews atorvastatin, but no page documents a cholesterol or lipid diagnosis. Don't code one from the medicine.",
      sourceDoc: "SOC Visit Note",
      absentTerms: ["cholesterol", "lipid", "hyperlipidemia"],
    },
  ],
  review,
};

export default case08;
