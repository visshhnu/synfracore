import type { EmrCase } from "../types";
import { DEMO_AGENCY, blankPage, duplicatePage, faceSheet, faxCover } from "../packetPages";
import review from "./case-02-review";

const case02: EmrCase = {
  id: "case-02",
  title: "Type 2 Diabetes with CKD and Long-Term Insulin",
  difficulty: "starter",
  patient: {
    name: "Harold Benson",
    age: 71,
    sex: "M",
    mrn: "DEMO-0002",
    payer: "Medicare (demo)",
    socDate: "2027-02-04",
    attendingPhysician: "Dr. Priya Anand, MD",
  },
  episodeType: "SOC",
  documents: {
    referral: `SynfraCore Practice EMR — Referral / Intake Form (fictional patient).
Patient: Harold Benson. Age 71. Referring facility: Fictional Lakeside Family Medicine Clinic.
Reason for referral: skilled nursing for diabetes management and medication teaching following an outpatient clinic visit for an elevated hemoglobin A1c of 9.2%.
PMH: type 2 diabetes mellitus for 18 years, long-term insulin use for the past 6 years. Chronic kidney disease, stage 3, diagnosed 4 years ago, followed by primary care, no nephrology referral yet.
Recent labs at clinic: hemoglobin A1c 9.2%, creatinine 1.8, estimated GFR consistent with stage 3 CKD.
Home situation: lives alone, daughter visits twice weekly, independent with most ADLs, has had difficulty reading insulin syringe markings due to vision changes.
Clinic note states patient has been self-adjusting insulin doses based on how he "feels," rather than following the prescribed sliding scale.
Ordered services: skilled nursing for diabetes self-management education, insulin administration technique review, and glucose monitoring teaching. Dietitian referral for renal-appropriate diabetic diet.
Clinic diagnosis section lists: "type 2 diabetes mellitus with diabetic chronic kidney disease, stage 3, on insulin."
Allergies: NKDA.
Referring physician: Dr. Priya Anand, MD, fictional Lakeside Family Medicine Clinic.
Please evaluate and establish plan of care within 48 hours of referral per agency policy.`,
    faceToFace: `Face-to-Face Encounter Documentation (fictional, for training only).
Patient seen by Dr. Priya Anand, MD, on 2027-02-02, prior to the home health referral.
Encounter note: Mr. Benson is a 71-year-old man with an 18-year history of type 2 diabetes mellitus, complicated by diabetic chronic kidney disease, stage 3, and on long-term insulin therapy for 6 years.
Today's visit was prompted by an elevated hemoglobin A1c of 9.2% and reports from the patient of inconsistent insulin dosing.
On exam, patient appears his stated age, in no acute distress. Vision changes noted; patient reports difficulty reading the markings on his insulin syringe.
Clinical justification for home health: patient's combination of declining vision and inconsistent insulin self-administration places him at risk for hypoglycemia or hyperglycemia without closer, skilled oversight. He is also homebound because leaving home requires considerable and taxing effort due to fatigue and unsteady gait with vision impairment.
Home health services for diabetes self-management education and insulin administration technique review are medically necessary at this time.
I certify the patient is under my care and that services ordered are reasonable and necessary.
Signed electronically by Dr. Priya Anand, MD, 2027-02-02.`,
    dischargeSummary: `This patient was referred from an outpatient clinic visit, not a hospital stay. The clinic encounter note below stands in for a discharge summary.
Fictional Lakeside Family Medicine Clinic — Outpatient Visit Note (training demo only).
Patient: Harold Benson. MRN DEMO-0002. Visit date 2027-02-02.
Chief complaint: follow-up for diabetes, routine labs reviewed.
Assessment: type 2 diabetes mellitus with diabetic chronic kidney disease, stage 3, long-term insulin use. Hemoglobin A1c 9.2%, up from 7.8% six months ago. Creatinine 1.8, stable compared to prior.
Discussion: patient reports self-adjusting insulin doses without following the prescribed sliding scale, due to difficulty reading syringe markings. No episodes of severe hypoglycemia reported, but patient describes occasional dizziness he attributes to "sugar being off."
Plan: refer to home health for diabetes self-management education, insulin administration technique review with consideration of a magnifying device or pre-filled insulin pen, and glucose monitoring teaching. Dietitian referral for renal-appropriate diabetic diet given CKD stage 3.
Continue current insulin regimen pending home health reassessment; follow up in clinic in 4 weeks.
Attending: Dr. Priya Anand, MD. Electronically signed by Dr. Priya Anand, MD, 2027-02-02.`,
    historyAndPhysical: `History & Physical — SOC Visit (fictional, training demo).
Chief complaint: here for home health SOC for diabetes management and insulin teaching.
HPI: 71-year-old male with an 18-year history of type 2 diabetes mellitus, diabetic CKD stage 3, and long-term insulin use for 6 years, referred for glucose control concerns and insulin administration difficulty.
Review of systems: reports occasional dizziness, denies chest pain, denies SOB. Reports vision has worsened over the past year; has not seen an eye doctor recently.
Physical exam: VSS, BP 134/82, HR 74 regular, blood glucose at time of visit 188 mg/dL by fingerstick. Skin intact, no wounds. BLE without edema.
Insulin technique observed: patient draws up insulin independently but has difficulty reading the syringe markings clearly, confirming the clinic's concern.
Functional status: independent in ADLs, lives alone with daughter visiting twice weekly.
Assessment: type 2 diabetes mellitus with diabetic chronic kidney disease stage 3, on long-term insulin, with vision-related insulin administration errors documented at hemoglobin A1c 9.2%.
Plan: skilled nursing for diabetes self-management education, insulin technique retraining with a magnifier or pen device, and coordination with dietitian for renal-appropriate diabetic diet.`,
    medicationList: [
      "Insulin glargine 24 units subcutaneously once daily at bedtime",
      "Insulin lispro sliding scale subcutaneously before meals per sliding scale",
      "Lisinopril 20 mg by mouth once daily",
      "Atorvastatin 40 mg by mouth once daily at bedtime",
      "Sodium bicarbonate 650 mg by mouth twice daily",
    ],
    planOfCareOrders: `Plan of Care Orders (fictional, training demo).
Skilled nursing: three times weekly for 2 weeks, then reassess and reduce as appropriate. Diabetes self-management education, insulin administration technique review and retraining given vision changes, blood glucose monitoring teaching with a magnifier or alternative device as needed.
Monitor for signs and symptoms of hypoglycemia and hyperglycemia at each visit. Parameters: notify physician if blood glucose under 70 or over 300 mg/dL.
Dietitian: one evaluation visit for renal-appropriate diabetic diet teaching given CKD stage 3.
Coordinate with ophthalmology referral for vision assessment; patient to schedule appointment within 2 weeks.
Goals: patient demonstrates correct, independent insulin administration technique within 2 weeks. Hemoglobin A1c to be rechecked at clinic follow-up in 4 weeks.
Safety: review home for adequate lighting near the medication and insulin preparation area, given the patient's vision changes. Encourage use of a pill organizer for oral medications to reduce dosing errors alongside the insulin corrections.
Discipline frequency reviewed and approved by Dr. Priya Anand, MD.`,
    socVisitNote: `SOC Visit Note — Skilled Nursing (fictional, training demo).
Visit date 2027-02-04. Nurse: J. Okafor, RN.
Patient alert, oriented, cooperative, lives alone, daughter present for part of visit.
Vital signs: BP 130/80, HR 76, RR 16, Temp 98.1 F, blood glucose by fingerstick 172 mg/dL.
Insulin technique assessed: patient has difficulty reading syringe markings clearly due to vision changes. Provided a magnifying insulin-dose device and demonstrated correct use; patient able to return-demonstrate correctly after 2 attempts.
Reviewed sliding-scale insulin dosing in detail; patient previously was adjusting doses by feel rather than by fingerstick reading. Patient verbalized understanding of following the sliding scale exactly as written.
Skin: intact, no wounds, no injection-site irritation noted.
Discussed renal-appropriate diabetic diet basics pending dietitian visit.
Patient denies dizziness today, denies hypoglycemia symptoms since last clinic visit.
Plan: continue skilled nursing per plan of care, reinforce insulin technique next visit, follow up on ophthalmology referral scheduling.`,
  },
  answer: {
    primary: {
      code: "E11.22",
      why: "The chart documents type 2 diabetes together with chronic kidney disease, and the guidelines presume these are linked unless the chart says otherwise, so the combination code is used.",
      guideline: "I.A.15",
    },
    secondary: [
      {
        code: "N18.30",
        why: "E11.22 needs an additional code for the CKD stage. The chart documents stage 3 without an a or b substage, so the unspecified stage-3 code is used.",
        guideline: "I.A.15",
        required: true,
      },
      {
        code: "Z79.4",
        why: "The chart documents long-term insulin use, 6 years, so the long-term drug use code is added per the guidelines' instruction to show insulin dependence.",
        guideline: "I.C.4.a.3",
        required: true,
      },
    ],
  },
  commonMistakes: [
    {
      wrongCode: "E11.9",
      whyWrong: "Diabetes without complications is wrong once the chart documents CKD as a diabetic complication — the combination code E11.22 must be used instead.",
    },
    {
      wrongCode: "N18.9",
      whyWrong: "Unspecified CKD is a weaker choice than the documented stage. The chart states stage 3 clearly, so the stage-3 code should be used, not an unspecified stage.",
    },
    {
      wrongCode: "E11.65",
      whyWrong: "Hyperglycemia isn't coded from an elevated A1c value alone — the chart needs documented hyperglycemia itself, not just a lab trend, before this code applies.",
    },
  ],
  reviewedBy: null,
  documentedDiagnoses: [
    "Type 2 diabetes mellitus with diabetic chronic kidney disease",
    "Chronic kidney disease, stage 3",
    "Long-term insulin use",
  ],
  packet: [
    faxCover({
      date: "2027-02-02",
      time: "16:10",
      fromFacility: "Fictional Lakeside Family Medicine Clinic",
      fromDept: "Referrals Desk",
      fromFax: "(555) 010-0152",
      callback: "(555) 010-0153",
      patient: "Harold Benson",
      re: "Home health referral, start of care requested 2027-02-04",
      note: "Clinic visit note and referral attached.",
    }),
    faceSheet({
      nameLastFirst: "Benson, Harold",
      sex: "M",
      dob: "1955-09-17",
      age: 71,
      mrn: "DEMO-0002",
      address: "27 Sample Avenue, Demo City",
      phone: "(555) 010-0121",
      memberId: "DEMO-MBI-0002",
      contact: "Carol Benson (daughter)",
      contactPhone: "(555) 010-0122",
      physician: "Dr. Priya Anand, MD",
      extra: "Pharmacy on file: Fictional Corner Pharmacy, (555) 010-0123.",
    }),
    {
      pageTitle: "Clinic Vital Signs Log",
      docType: "vitals-flowsheet",
      date: "2027-02-02",
      insertAfter: "dischargeSummary",
      lines: [
        "VITAL SIGNS LOG — Fictional Lakeside Family Medicine Clinic (training demo)",
        "Patient: Harold Benson. MRN DEMO-0002.",
        "Visit date | BP | HR | RR | Temp F | Weight | Fingerstick glucose",
        "2026-08-04 | 130/78 | 72 | 16 | 98.0 | 204 lbs | 151 mg/dL",
        "2026-11-10 | 132/80 | 74 | 16 | 97.9 | 206 lbs | 176 mg/dL",
        "2027-02-02 | 134/82 | 76 | 16 | 98.1 | 207 lbs | 193 mg/dL",
        "Taken by the medical assistant at check-in. Initials on file.",
      ],
    },
    {
      pageTitle: "Clinic Nurse Note",
      docType: "progress-note",
      date: "2027-02-02",
      insertAfter: "dischargeSummary",
      lines: [
        "CLINIC NURSE NOTE — Fictional Lakeside Family Medicine Clinic (training demo)",
        "Date 2027-02-02. Nurse: B. Castell, RN.",
        "Patient came alone by taxi. Walked from the waiting room without help, a little unsteady in the hallway.",
        "Brought his glucose meter and a paper log. The log has gaps on most weekends.",
        "Asked him to draw up a practice dose with a training syringe. He held it close to his face and could not read the small lines.",
        "He says he has not picked a day yet for the eye appointment.",
        "Daughter reached by phone with his permission. She can be at the home for the first nursing visit.",
        "Home health referral faxed today. Patient given the agency phone number on a large-print card.",
      ],
    },
    duplicatePage("referral", "Referral / Intake (second copy)", "dischargeSummary"),
    blankPage("dischargeSummary"),
    {
      pageTitle: "Visit Schedule",
      docType: "scheduling",
      date: "2027-02-04",
      insertAfter: "socVisitNote",
      lines: [
        `VISIT SCHEDULE — ${DEMO_AGENCY} (training demo)`,
        "Patient: Harold Benson. MRN DEMO-0002. Start of care: 2027-02-04.",
        "Skilled nursing (SN): 3 visits a week for 2 weeks, then reassess.",
        "Dietitian: 1 evaluation visit.",
        "Week 1: SN 2027-02-04 (done), SN 2027-02-06, SN 2027-02-08. Dietitian 2027-02-09.",
        "Week 2: SN 2027-02-11, SN 2027-02-13, SN 2027-02-15.",
        "Preferred visit time: before breakfast when possible, so the nurse can watch the morning dose.",
        "Scheduler: D. Amari. Daughter asks for a phone call the day before each visit.",
      ],
    },
  ],
  medicationReview: [
    {
      med: "Insulin glargine 24 units subcutaneously once daily at bedtime",
      answer: "supported",
      supports: "Type 2 diabetes mellitus with diabetic chronic kidney disease",
      alsoAccept: ["Long-term insulin use"],
      reason: "The referral documents type 2 diabetes with insulin use for 6 years. Insulin is supported by the documented diabetes.",
      sourceDoc: "Referral / Intake",
      evidence: "type 2 diabetes mellitus for 18 years, long-term insulin use for the past 6 years",
    },
    {
      med: "Insulin lispro sliding scale subcutaneously before meals per sliding scale",
      answer: "supported",
      supports: "Type 2 diabetes mellitus with diabetic chronic kidney disease",
      alsoAccept: ["Long-term insulin use"],
      reason: "The clinic note (filed as the discharge summary) documents diabetes on long-term insulin and names the prescribed sliding scale. The mealtime insulin is supported.",
      sourceDoc: "Hospital Discharge Summary",
      evidence: "patient reports self-adjusting insulin doses without following the prescribed sliding scale",
    },
    {
      med: "Lisinopril 20 mg by mouth once daily",
      answer: "supported",
      supports: "Type 2 diabetes mellitus with diabetic chronic kidney disease",
      alsoAccept: ["no-documented-dx"],
      reason: "ACE inhibitors are standard for documented diabetic kidney disease. Supported. Never add a hypertension code because of this medicine.",
      sourceDoc: "Referral / Intake",
      evidence: "type 2 diabetes mellitus with diabetic chronic kidney disease, stage 3, on insulin",
      // Proves "never add a hypertension code": hypertension is not documented anywhere.
      absentTerms: ["hypertension", "hypertensive"],
    },
    {
      med: "Atorvastatin 40 mg by mouth once daily at bedtime",
      answer: "no-documented-dx",
      reason: "The Medication Profile lists a statin, but no page documents a cholesterol or lipid diagnosis. A medicine alone does not support a code.",
      sourceDoc: "Medication Profile",
      absentTerms: ["cholesterol", "lipid", "hyperlipidemia"],
    },
    {
      med: "Sodium bicarbonate 650 mg by mouth twice daily",
      answer: "no-documented-dx",
      reason: "The Medication Profile lists it, but no page documents the condition it treats. Kidney disease alone doesn't explain it. Don't code it from the medicine.",
      sourceDoc: "Medication Profile",
      absentTerms: ["acidosis", "acid-base"],
    },
  ],
  review,
};

export default case02;
