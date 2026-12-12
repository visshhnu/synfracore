import type { EmrCase } from "../types";
import { DEMO_AGENCY, duplicatePage, faceSheet, faxCover, unreadablePage } from "../packetPages";
import review from "./case-01-review";

const case01: EmrCase = {
  id: "case-01",
  title: "Hypertensive Heart Disease with CKD",
  difficulty: "starter",
  patient: {
    name: "Margaret Whitfield",
    age: 78,
    sex: "F",
    mrn: "DEMO-0001",
    payer: "Medicare (demo)",
    socDate: "2027-01-15",
    attendingPhysician: "Dr. Alan Reyes, MD",
  },
  episodeType: "SOC",
  documents: {
    referral: `SynfraCore Practice EMR — Referral / Intake Form (fictional patient).
Patient: Margaret Whitfield. Age 78. Referring facility: Fictional Riverside Community Hospital.
Reason for referral: skilled nursing for disease management following a hospital admission for fluid overload.
PMH: hypertension, diagnosed 15 years ago. Hypertensive heart disease with heart failure, diagnosed 3 years ago.
Chronic kidney disease, stage 3, followed by nephrology for 2 years. No dialysis.
Home situation: lives with spouse, two-story home, bedroom on main floor. Uses a cane for longer distances.
Allergies: NKDA.
Admitting complaint: increased shortness of breath and leg swelling over 5 days. Weight up 4 lbs in 3 days before admission.
Hospital course: treated with IV diuretics, weaned to oral furosemide.
Discharge weight: baseline, 2 lbs above dry weight.
Ordered services: skilled nursing for cardiac and renal disease management, vital signs, weight monitoring, medication teaching. Physical therapy evaluation for endurance and home safety.
Discharge diagnosis section of the hospital paperwork lists: "hypertensive heart and chronic kidney disease, with heart failure, CKD stage 3."
Referring physician: Dr. Alan Reyes, MD, fictional Riverside Community Hospital cardiology clinic.
Please evaluate and establish plan of care within 48 hours of referral per agency policy.`,
    faceToFace: `Face-to-Face Encounter Documentation (fictional, for training only).
Patient seen by Dr. Alan Reyes, MD, on 2027-01-13, the day before hospital discharge.
Encounter note: Ms. Whitfield is a 78-year-old woman with a long history of hypertension, now with hypertensive heart disease complicated by heart failure, and chronic kidney disease stage 3.
This hospitalization was for an acute exacerbation of her chronic heart failure, related to dietary sodium intake and medication non-adherence during a family visit.
She responded well to IV diuresis. Blood pressure at discharge 128/76 on current regimen. Renal function stable at baseline for her, creatinine 1.6, consistent with her known stage 3 CKD.
She continues to need skilled home health services for disease management, medication reconciliation, and fall-risk assessment, as she is deconditioned after this admission and lives in a two-story home.
Clinical justification for home health: patient is homebound due to combined cardiac and functional limitations; leaving home requires considerable and taxing effort and is medically contraindicated except for brief, infrequent absences.
I certify the patient is under my care and that services ordered are reasonable and necessary.
Signed electronically by Dr. Alan Reyes, MD, 2027-01-13.`,
    dischargeSummary: `Fictional Riverside Community Hospital — Discharge Summary (training demo only).
Patient: Margaret Whitfield. MRN DEMO-0001. Admission 2027-01-09. Discharge 2027-01-14.
Admitting diagnosis: fluid overload, h/o hypertensive heart disease with heart failure.
Discharge diagnosis: hypertensive heart and chronic kidney disease, with heart failure and chronic kidney disease stage 3. Chronic diastolic heart failure; acute exacerbation resolved, compensated at discharge.
Hospital course: patient admitted with 5 days of worsening SOB and BLE edema. Labs on admission showed creatinine 1.7, baseline for this patient is 1.5-1.6, consistent with known stage 3 CKD. BNP elevated above her known baseline. Chest X-ray showed mild pulmonary vascular congestion.
Treated with IV furosemide, transitioned to oral furosemide 40 mg daily prior to discharge, with good diuretic response and resolution of SOB and BLE edema.
Cardiology was consulted; no new echo findings beyond prior known diastolic dysfunction with preserved ejection fraction.
Nephrology aware; no change to CKD management, stage 3, no dialysis indicated.
Discharge condition: stable, ambulating with cane, VSS.
Discharge medications: see medication list.
Follow-up: cardiology in 2 weeks, nephrology in 4 weeks, primary care in 1 week.
Home health ordered for disease management, medication teaching, and fall-risk reduction.
Attending: Dr. Alan Reyes, MD. Electronically signed by Dr. Alan Reyes, MD, 2027-01-14.`,
    historyAndPhysical: `History & Physical — SOC Visit (fictional, training demo).
Chief complaint: here for home health SOC s/p hospitalization for fluid overload.
HPI: 78-year-old female with h/o hypertension, hypertensive heart disease with heart failure, and CKD stage 3, recently discharged after a 5-day admission for fluid overload.
Review of systems: denies current SOB at rest, mild DOE with stairs. Denies chest pain. Reports BLE edema much improved since discharge. No orthopnea tonight; uses 2 pillows out of habit.
Physical exam: VSS, BP 126/78, HR 78 regular, RR 18, O2 sat 96% room air. Lungs CTA bilaterally. Heart RRR, no new murmur noted. Trace BLE edema bilaterally, improved from discharge.
Weight today: within 1 lb of discharge weight.
Skin intact. No pressure areas noted.
Functional status: ambulates with cane, independent in most ADLs, needs minimal assist with bathing due to fatigue.
Assessment: hypertensive heart and chronic kidney disease with heart failure and CKD stage 3, currently stable on current regimen, recent hospitalization for exacerbation related to dietary indiscretion and medication non-adherence.
Plan: skilled nursing twice weekly for disease management and medication teaching, PT evaluation for endurance and home safety, daily weight monitoring by patient with parameters for calling the agency.`,
    medicationList: [
      "Furosemide 40 mg by mouth once daily",
      "Lisinopril 10 mg by mouth once daily",
      "Metoprolol succinate 50 mg by mouth once daily",
      "Atorvastatin 20 mg by mouth once daily at bedtime",
      "Aspirin 81 mg by mouth once daily",
    ],
    planOfCareOrders: `Plan of Care Orders (fictional, training demo).
Skilled nursing: twice weekly for 4 weeks, then reassess. Disease management for hypertensive heart disease with heart failure and CKD stage 3. Medication reconciliation and teaching. Daily weight log review. Vital sign monitoring with parameters: notify physician if weight gain over 2 lbs in 1 day or 3 lbs in 3 days, SBP under 90 or over 180, HR under 50 or over 110.
Physical therapy: evaluate and treat, 1-2 times weekly for 3 weeks. Focus of care: endurance training, fall-risk reduction, home safety assessment given two-story home and recent deconditioning.
Diet: low-sodium diet, 2 gram sodium restriction, fluid restriction 1.5 liters per day.
Safety: fall precautions, non-skid footwear, grab bars assessment.
Goals: patient and caregiver verbalize understanding of weight-monitoring parameters and medication purpose/side effects within 2 weeks. Patient independent in home exercise program within 3 weeks.
Discipline frequency reviewed and approved by Dr. Alan Reyes, MD.`,
    socVisitNote: `SOC Visit Note — Skilled Nursing (fictional, training demo).
Visit date 2027-01-15. Nurse: R. Patel, RN.
Patient alert, oriented, pleasant, cooperative with assessment. Lives with spouse who assists with meal prep and medication reminders.
Vital signs: BP 124/76, HR 76, RR 18, Temp 97.8 F, O2 sat 97% room air, weight stable from last documented weight.
Cardiovascular: RRR, no murmur appreciated, trace BLE edema, pedal pulses palpable bilaterally.
Respiratory: lungs CTA bilaterally, no SOB at rest, mild DOE climbing stairs.
Skin: intact, no pressure areas, no breakdown.
Medication reconciliation completed with patient and spouse. Reviewed furosemide purpose and the importance of daily weight monitoring. Patient verbalized understanding of call parameters for weight gain.
Low-sodium diet reviewed; patient and spouse state they understand the 2 gram sodium limit and have removed the salt shaker from the table.
Patient denies chest pain, denies increased SOB, denies new BLE edema since discharge.
Plan: continue skilled nursing per plan of care, reinforce diet and weight-monitoring teaching next visit, coordinate with PT for endurance plan.`,
  },
  answer: {
    primary: {
      code: "I13.0",
      why: "The chart documents hypertensive heart disease and CKD together with heart failure, so the three-way combination code is used, not separate hypertension and heart-failure codes.",
      guideline: "I.C.9.a.3",
    },
    secondary: [
      {
        code: "I50.32",
        why: "I13.0 requires an additional code to show the type of heart failure. The chart's prior echo documents diastolic dysfunction and this is an ongoing chronic condition, not a new acute event.",
        guideline: "I.C.9.a.3",
        required: true,
      },
      {
        code: "N18.30",
        why: "I13.0 also requires an additional code for the CKD stage. The chart states CKD stage 3 without a or b substage, so the unspecified stage-3 code is used.",
        guideline: "I.C.9.a.3",
        required: true,
      },
    ],
  },
  commonMistakes: [
    {
      wrongCode: "I10",
      whyWrong: "Essential hypertension alone is wrong once the chart documents hypertensive heart disease and CKD together — the combination code I13.0 must be used instead of coding each condition separately.",
    },
    {
      wrongCode: "I11.0",
      whyWrong: "This combination code covers hypertensive heart disease with heart failure but leaves out the CKD, which the chart clearly documents — I13.0 is needed when both heart failure and CKD are present with hypertension.",
    },
  ],
  reviewedBy: null,
  documentedDiagnoses: [
    "Hypertension",
    "Hypertensive heart and chronic kidney disease with heart failure",
    "Chronic diastolic heart failure",
    "Chronic kidney disease, stage 3",
  ],
  packet: [
    faxCover({
      date: "2027-01-14",
      time: "15:42",
      fromFacility: "Fictional Riverside Community Hospital",
      fromDept: "Case Management",
      fromFax: "(555) 010-0142",
      callback: "(555) 010-0143",
      patient: "Margaret Whitfield",
      re: "Home health referral, start of care requested 2027-01-15",
      note: "Patient goes home today.",
    }),
    faceSheet({
      nameLastFirst: "Whitfield, Margaret",
      sex: "F",
      dob: "1948-06-02",
      age: 78,
      mrn: "DEMO-0001",
      address: "14 Sample Street, Demo City",
      phone: "(555) 010-0111",
      memberId: "DEMO-MBI-0001",
      contact: "Thomas Whitfield (spouse)",
      contactPhone: "(555) 010-0112",
      physician: "Dr. Alan Reyes, MD",
      extra: "Advance directive on file: yes — copy not included in this fax.",
    }),
    {
      pageTitle: "Vital Signs Flowsheet",
      docType: "vitals-flowsheet",
      date: "2027-01-14",
      insertAfter: "dischargeSummary",
      lines: [
        "VITAL SIGNS FLOWSHEET — Fictional Riverside Community Hospital (training demo)",
        "Patient: Margaret Whitfield. MRN DEMO-0001.",
        "Date and time | BP | HR | RR | Temp F | O2 sat | Weight",
        "2027-01-10 08:00 | 142/84 | 88 | 22 | 98.0 | 93% RA | 171 lbs",
        "2027-01-11 08:00 | 136/80 | 84 | 20 | 97.9 | 94% RA | 169 lbs",
        "2027-01-12 08:00 | 132/78 | 80 | 18 | 98.1 | 95% RA | 168 lbs",
        "2027-01-13 08:00 | 128/76 | 78 | 18 | 97.8 | 96% RA | 167 lbs",
        "2027-01-14 07:30 | 128/76 | 76 | 18 | 97.9 | 96% RA | 167 lbs",
        "Recorded by nursing staff. Initials on file.",
      ],
    },
    {
      pageTitle: "Hospital Nursing Progress Note",
      docType: "progress-note",
      date: "2027-01-13",
      insertAfter: "dischargeSummary",
      lines: [
        "NURSING PROGRESS NOTE — Fictional Riverside Community Hospital (training demo)",
        "Date 2027-01-13, day shift. Nurse: K. Lindqvist, RN.",
        "Patient awake and alert, sitting in the chair for meals. Ate about 75% of breakfast and lunch.",
        "Walked in the hallway twice with her cane and one staff member beside her, about 100 feet each time. Rested once.",
        "Says her breathing is easier than on admission. Legs less swollen; socks no longer leave a mark.",
        "Intake 1100 mL, output 1900 mL this shift. Morning weight 167 lbs.",
        "Call light within reach. Bed alarm on at night at the patient's request.",
        "Spouse visited and asked about salt in food. Diet handout given; teaching to continue at home.",
        "Discharge planning: case manager is arranging home health. Patient agrees with the plan.",
      ],
    },
    duplicatePage("faceToFace", "Face-to-Face Encounter (second copy)", "dischargeSummary"),
    unreadablePage("dischargeSummary", "\"...Riverside Community Hospital... page 2 of 2...\""),
    {
      pageTitle: "Visit Schedule",
      docType: "scheduling",
      date: "2027-01-15",
      insertAfter: "socVisitNote",
      lines: [
        `VISIT SCHEDULE — ${DEMO_AGENCY} (training demo)`,
        "Patient: Margaret Whitfield. MRN DEMO-0001. Start of care: 2027-01-15.",
        "Skilled nursing (SN): 2 visits a week for 4 weeks. Planned days: Monday and Thursday.",
        "Physical therapy (PT): evaluation in week 1, then 1-2 visits a week for 3 weeks.",
        "Week 1: SN 2027-01-15 (done), SN 2027-01-18. PT evaluation 2027-01-19.",
        "Week 2: SN 2027-01-21, SN 2027-01-25. PT 2027-01-26.",
        "Preferred visit time: mornings, after 9:00. Spouse to be present for teaching visits.",
        "Scheduler: D. Amari. Missed-visit reports go to the clinical manager the same day.",
      ],
    },
  ],
  medicationReview: [
    {
      med: "Furosemide 40 mg by mouth once daily",
      answer: "supported",
      supports: "Chronic diastolic heart failure",
      alsoAccept: ["Hypertensive heart and chronic kidney disease with heart failure"],
      reason: "The discharge summary says furosemide treated the fluid overload from her heart failure. Heart failure is documented, so this medicine is supported.",
      sourceDoc: "Hospital Discharge Summary",
      evidence: "Treated with IV furosemide, transitioned to oral furosemide 40 mg daily prior to discharge",
    },
    {
      med: "Lisinopril 10 mg by mouth once daily",
      answer: "supported",
      supports: "Hypertension",
      alsoAccept: [
        "Hypertensive heart and chronic kidney disease with heart failure",
        "Chronic diastolic heart failure",
        "Chronic kidney disease, stage 3",
      ],
      reason: "The referral documents hypertension for 15 years. Lisinopril is a blood pressure medicine, so a documented diagnosis matches it.",
      sourceDoc: "Referral / Intake",
      evidence: "PMH: hypertension, diagnosed 15 years ago.",
    },
    {
      med: "Metoprolol succinate 50 mg by mouth once daily",
      answer: "supported",
      supports: "Hypertension",
      alsoAccept: [
        "Hypertensive heart and chronic kidney disease with heart failure",
        "Chronic diastolic heart failure",
      ],
      reason: "The face-to-face note documents long-standing hypertension and a blood pressure regimen. Metoprolol fits that documented diagnosis.",
      sourceDoc: "Face-to-Face Encounter",
      evidence: "Blood pressure at discharge 128/76 on current regimen.",
    },
    {
      med: "Atorvastatin 20 mg by mouth once daily at bedtime",
      answer: "no-documented-dx",
      reason: "The Medication Profile lists a statin, but no page documents a cholesterol or lipid diagnosis. Don't code it from the medicine.",
      sourceDoc: "Medication Profile",
      absentTerms: ["cholesterol", "lipid", "hyperlipidemia"],
    },
    {
      med: "Aspirin 81 mg by mouth once daily",
      answer: "no-documented-dx",
      reason: "The Medication Profile lists aspirin, but no page says why she takes it. Don't code it from the medicine.",
      sourceDoc: "Medication Profile",
      absentTerms: ["coronary", "stroke", "infarction", "antiplatelet"],
    },
  ],
  review,
};

export default case01;
