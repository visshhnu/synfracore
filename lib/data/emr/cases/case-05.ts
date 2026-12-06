import type { EmrCase } from "../types";

const case05: EmrCase = {
  id: "case-05",
  title: "COPD with Acute Exacerbation, Respiratory Teaching Focus",
  difficulty: "core",
  patient: {
    name: "Ruth Alvarez",
    age: 74,
    sex: "F",
    mrn: "DEMO-0005",
    payer: "Medicare (demo)",
    socDate: "2027-04-05",
    attendingPhysician: "Dr. Marcus Webb, MD",
  },
  episodeType: "SOC",
  documents: {
    referral: `SynfraCore Practice EMR — Referral / Intake Form (fictional patient).
Patient: Ruth Alvarez. Age 74. Referring facility: Fictional Cedarbrook Community Hospital.
Reason for referral: skilled nursing and respiratory teaching following hospitalization for a COPD exacerbation.
PMH: chronic obstructive pulmonary disease for 12 years, uses home oxygen 2 L/min continuously for the past year. Former smoker, quit 5 years ago.
Admitting complaint: increased SOB, increased cough with sputum, 3 days prior to admission.
Hospital course: treated with nebulizer treatments, IV steroids transitioned to oral prednisone taper, and antibiotics. Discharged on an updated inhaler regimen with instructions for oxygen use.
Discharge condition: improved, ambulating short distances with mild DOE, oxygen saturation stable on 2 L/min home oxygen.
Home situation: lives alone, one-story apartment, daughter visits several times weekly, uses a rolling walker with oxygen tank attachment.
Ordered services: skilled nursing for respiratory assessment, medication teaching including the steroid taper and inhaler technique, and oxygen safety teaching. Physical therapy for endurance and energy conservation techniques.
Discharge diagnosis section of the hospital paperwork lists: "chronic obstructive pulmonary disease with acute exacerbation, on home oxygen."
Referring physician: Dr. Marcus Webb, MD, fictional Cedarbrook Community Hospital pulmonology service.
Please evaluate and establish plan of care within 48 hours of referral per agency policy.`,
    faceToFace: `Face-to-Face Encounter Documentation (fictional, for training only).
Patient seen by Dr. Marcus Webb, MD, on 2027-04-04, the day before hospital discharge.
Encounter note: Ms. Alvarez is a 74-year-old woman with a 12-year history of chronic obstructive pulmonary disease, on home oxygen 2 L/min continuously for the past year, admitted for an acute exacerbation with increased SOB and productive cough.
She responded well to nebulizer treatments, steroids, and antibiotics, and is being discharged on an oral steroid taper with her existing inhaler regimen adjusted.
Clinical justification for home health: patient is homebound due to her oxygen dependence and the deconditioning that follows an acute exacerbation; leaving home for outpatient follow-up this soon after discharge would be medically contraindicated and unsafe.
She requires skilled nursing to monitor her respiratory status during the steroid taper and to reinforce correct inhaler technique, and physical therapy to rebuild endurance safely with her oxygen equipment.
I certify the patient is under my care and that services ordered are reasonable and necessary.
Signed electronically by Dr. Marcus Webb, MD, 2027-04-04.`,
    dischargeSummary: `Fictional Cedarbrook Community Hospital — Discharge Summary (training demo only).
Patient: Ruth Alvarez. MRN DEMO-0005. Admission 2027-04-01. Discharge 2027-04-05.
Admitting diagnosis: acute exacerbation of chronic obstructive pulmonary disease.
Discharge diagnosis: chronic obstructive pulmonary disease with acute exacerbation, resolving. Long-term use of supplemental oxygen.
Hospital course: patient admitted with 3 days of worsening SOB and productive cough. Treated with nebulized bronchodilators, IV methylprednisolone transitioned to an oral prednisone taper, and a course of antibiotics for presumed bacterial component. Chest X-ray showed no new infiltrate beyond chronic changes consistent with COPD.
Oxygen requirement during admission briefly increased to 3 L/min, weaned back to her home baseline of 2 L/min continuous by discharge.
Discharge condition: improved, ambulating short distances with mild DOE on 2 L/min oxygen, O2 saturation 92% on room air before oxygen reapplied, 96% on 2 L/min.
Discharge medications: see medication list, including oral prednisone taper over 10 days.
Follow-up: pulmonology in 2 weeks.
Home health ordered for respiratory assessment, steroid-taper and inhaler teaching, and endurance rebuilding.
Attending: Dr. Marcus Webb, MD. Electronically signed by Dr. Marcus Webb, MD, 2027-04-05.`,
    historyAndPhysical: `History & Physical — SOC Visit (fictional, training demo).
Chief complaint: here for home health SOC s/p hospitalization for COPD exacerbation.
HPI: 74-year-old female with a 12-year history of COPD, on home oxygen 2 L/min continuously for 1 year, recently discharged after a 4-day admission for an acute exacerbation.
Review of systems: reports mild DOE with activity, denies SOB at rest on oxygen, reports cough improved since discharge, denies fever.
Physical exam: VSS, BP 128/76, HR 82, RR 20, O2 sat 94% on 2 L/min oxygen. Lungs with mild expiratory wheezing bilaterally, improved from discharge documentation. Barrel chest noted, consistent with chronic COPD. No increased work of breathing at rest.
Functional status: ambulates with rolling walker and attached oxygen tank, mild assist needed, lives alone with daughter visiting several times weekly.
Assessment: chronic obstructive pulmonary disease with acute exacerbation, improving, on long-term home oxygen, currently on an oral steroid taper.
Plan: skilled nursing for respiratory assessment and steroid-taper/inhaler teaching, physical therapy for endurance and energy conservation with oxygen equipment.`,
    medicationList: [
      "Prednisone taper: 40 mg daily for 3 days, then 20 mg daily for 3 days, then 10 mg daily for 4 days, then stop",
      "Tiotropium inhaler, one inhalation once daily",
      "Albuterol inhaler, 2 puffs every 4-6 hours as needed for SOB",
      "Azithromycin 250 mg by mouth once daily, 3 days remaining of a 5-day course",
      "Oxygen 2 L/min continuously via nasal cannula",
    ],
    planOfCareOrders: `Plan of Care Orders (fictional, training demo).
Skilled nursing: three times weekly for 2 weeks, then reassess. Respiratory assessment including lung sounds, respiratory rate, and oxygen saturation at each visit. Monitor steroid taper for completion and side effects. Reinforce correct inhaler technique, including spacer use if applicable.
Focus of care: respiratory status stabilization and patient/caregiver teaching on COPD self-management, oxygen safety, and early recognition of a worsening exacerbation.
Physical therapy: 1-2 times weekly for 3 weeks. Energy conservation techniques, pursed-lip breathing training, endurance activities with portable oxygen.
Parameters: notify physician if O2 saturation under 88% on prescribed oxygen, RR over 28, or increased sputum production/color change.
Goals: patient demonstrates correct inhaler technique within 1 week. Patient verbalizes 3 early warning signs of COPD exacerbation within 2 weeks.
Oxygen safety: review equipment setup, tubing length for safe ambulation, and keeping the concentrator away from open flame or heat sources. Confirm backup oxygen tank availability for any power outage.
Discipline frequency reviewed and approved by Dr. Marcus Webb, MD.`,
    socVisitNote: `SOC Visit Note — Skilled Nursing (fictional, training demo).
Visit date 2027-04-06. Nurse: A. Ferreira, RN.
Patient alert, oriented, cooperative, daughter present for part of visit.
Vital signs: BP 126/74, HR 80, RR 18, Temp 98.2 F, O2 sat 95% on 2 L/min oxygen via nasal cannula.
Respiratory assessment: mild expiratory wheeze bilaterally, improved from hospital discharge exam, no increased work of breathing, no accessory muscle use.
Reviewed and observed inhaler technique: patient demonstrated correct tiotropium inhaler use after brief coaching on breath-hold timing.
Reviewed steroid taper schedule with patient; confirmed she understands the decreasing-dose schedule and the importance of not stopping early.
Oxygen equipment checked, tubing intact, flow rate confirmed at 2 L/min, oxygen safety reviewed including no smoking near the equipment and keeping it away from open flame.
Patient denies worsening SOB, denies fever, denies change in sputum color since discharge.
Plan: continue skilled nursing per plan of care, reassess steroid taper completion next visit, coordinate with PT on energy conservation teaching.`,
  },
  answer: {
    primary: {
      code: "J44.1",
      why: "The chart documents COPD together with an acute exacerbation, both at the hospital and on the home health referral, so the combined code for COPD with acute exacerbation is used.",
      guideline: "I.C.10.a",
    },
    secondary: [
      {
        code: "Z99.81",
        why: "The chart documents continuous home oxygen use, so the long-term oxygen dependence code is added to show this ongoing need, separate from the acute exacerbation itself.",
        guideline: "I.C.21.c.3",
        required: true,
      },
      {
        code: "Z87.891",
        why: "The chart documents a former smoker who quit 5 years ago, supporting the history-of-tobacco-dependence code. This isn't required here — the FY2027 tabular data has no use-additional-code note under J44 tying it to this code — but it's accepted if submitted.",
        guideline: "Official Guidelines",
        required: false,
      },
    ],
  },
  commonMistakes: [
    {
      wrongCode: "J44.9",
      whyWrong: "Unspecified COPD leaves out the acute exacerbation that both the hospital discharge summary and the home health referral clearly document — the combination code with exacerbation should be used instead.",
    },
    {
      wrongCode: "J44.0",
      whyWrong: "This code is for COPD with a lower respiratory infection, which requires a documented infection such as pneumonia. The chart documents an exacerbation treated with antibiotics for a presumed infection, not a confirmed diagnosed lower respiratory infection — J44.1 fits the documentation as written.",
    },
    {
      wrongCode: "Z79.52",
      whyWrong: "A short prednisone taper isn't long-term steroid use — the chart documents a 10-day taper for this exacerbation, not the ongoing systemic steroid therapy this code requires.",
    },
  ],
  reviewedBy: null,
};

export default case05;
