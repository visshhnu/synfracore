import type { EmrCase } from "../types";

const case03: EmrCase = {
  id: "case-03",
  title: "Aftercare for a Traumatic Hip Fracture, Routine Healing",
  difficulty: "core",
  patient: {
    name: "Dorothy Kessler",
    age: 83,
    sex: "F",
    mrn: "DEMO-0003",
    payer: "Medicare (demo)",
    socDate: "2027-03-10",
    attendingPhysician: "Dr. Samuel Okonjo, MD",
  },
  episodeType: "SOC",
  documents: {
    referral: `SynfraCore Practice EMR — Referral / Intake Form (fictional patient).
Patient: Dorothy Kessler. Age 83. Referring facility: Fictional Maple Grove Orthopedic Surgery Center.
Reason for referral: skilled nursing and physical therapy following closed treatment of a right hip fracture.
History: patient fell at home 6 weeks ago, sustained a closed fracture of the neck of the right femur. Treated with closed reduction, no surgical fixation needed per the orthopedic team's assessment; managed with protected weight-bearing and a hip brace.
Follow-up X-ray at 6 weeks shows the fracture healing as expected, with no delay, nonunion, or malunion noted.
Orthopedic surgeon has now cleared patient to progress weight-bearing as tolerated and begin a structured home exercise program.
Home situation: lives alone, one-story home, uses a front-wheeled walker, daughter checks in daily by phone and visits twice weekly.
Ordered services: skilled nursing for medication management and fall-risk reassessment. Physical therapy for gait training, strengthening, and progression of weight-bearing status per orthopedic clearance.
Clinic note states: "fracture healing routinely, no delayed union, no nonunion, no malunion. Continue aftercare."
Referring physician: Dr. Samuel Okonjo, MD, fictional Maple Grove Orthopedic Surgery Center.
Please evaluate and establish plan of care within 48 hours of referral per agency policy.`,
    faceToFace: `Face-to-Face Encounter Documentation (fictional, for training only).
Patient seen by Dr. Samuel Okonjo, MD, on 2027-03-09, at the 6-week orthopedic follow-up visit.
Encounter note: Ms. Kessler is an 83-year-old woman, 6 weeks s/p closed fracture of the neck of the right femur, treated with closed reduction and a hip brace, no surgical fixation.
Follow-up X-ray today shows routine healing in progress, no evidence of delayed union, nonunion, or malunion. Callus formation appropriate for time since injury.
Patient cleared to progress to weight-bearing as tolerated with the front-wheeled walker and to begin a structured physical therapy program.
Clinical justification for home health: patient remains homebound due to her recovering fracture and reliance on an assistive device; leaving home for outpatient therapy would be unsafe and medically contraindicated at this stage of recovery.
Home health skilled nursing and physical therapy are medically necessary to safely progress her weight-bearing status and monitor for any complication during continued healing.
I certify the patient is under my care and that services ordered are reasonable and necessary.
Signed electronically by Dr. Samuel Okonjo, MD, 2027-03-09.`,
    dischargeSummary: `This patient's fracture was treated on an outpatient basis, not an inpatient hospital stay. The orthopedic follow-up note below stands in for a discharge summary.
Fictional Maple Grove Orthopedic Surgery Center — Follow-Up Visit Note (training demo only).
Patient: Dorothy Kessler. MRN DEMO-0003. Visit date 2027-03-09.
History: fall at home approximately 6 weeks ago resulting in a closed fracture of the neck of the right femur. Treated with closed reduction and protected weight-bearing in a hip brace; no surgical fixation was performed, per the treating surgeon's assessment that closed treatment was appropriate.
Today's exam and X-ray: fracture site healing as expected for time since injury. No delayed union, no nonunion, no malunion. Pain well controlled, tenderness minimal over the fracture site.
Plan: progress to weight-bearing as tolerated with the front-wheeled walker. Begin structured physical therapy for strengthening and gait training. Continue home health skilled nursing for monitoring and fall-risk reduction.
Follow-up orthopedic visit in 6 weeks with repeat X-ray to confirm continued routine healing.
Attending: Dr. Samuel Okonjo, MD. Electronically signed by Dr. Samuel Okonjo, MD, 2027-03-09.`,
    historyAndPhysical: `History & Physical — SOC Visit (fictional, training demo).
Chief complaint: here for home health SOC s/p right hip fracture, 6 weeks out, cleared for weight-bearing as tolerated.
HPI: 83-year-old female, fell at home 6 weeks ago resulting in a closed fracture of the neck of the right femur, treated with closed reduction and hip brace, no surgery. Orthopedic follow-up today confirms routine healing, no complications.
Review of systems: reports mild residual hip discomfort with activity, denies fever, denies increased pain, denies new numbness or tingling in the leg.
Physical exam: VSS, BP 136/80, HR 72. Right hip with well-healed skin, no redness, no swelling, no warmth. Mild tenderness to palpation over the fracture site, improving. Able to move right leg through most of its range with guarding.
Functional status: ambulates short distances with front-wheeled walker and moderate assist, uses walker for all transfers, lives alone with daily daughter phone check-ins.
Assessment: fracture of the neck of the right femur, subsequent encounter, routine healing, cleared to progress weight-bearing.
Plan: skilled nursing for medication management and fall-risk reassessment, physical therapy for gait training and progressive strengthening per orthopedic clearance.`,
    medicationList: [
      "Acetaminophen 650 mg by mouth every 6 hours as needed for pain",
      "Vitamin D3 2000 units by mouth once daily",
      "Calcium carbonate 500 mg by mouth twice daily",
      "Alendronate 70 mg by mouth once weekly",
    ],
    planOfCareOrders: `Plan of Care Orders (fictional, training demo).
Skilled nursing: once weekly for 3 weeks for medication management, fall-risk reassessment, and monitoring for signs of complication during continued fracture healing (increased pain, redness, warmth, inability to bear weight).
Physical therapy: 2-3 times weekly for 4 weeks. Focus of care: progressive weight-bearing as tolerated per orthopedic clearance, gait training with front-wheeled walker, lower-extremity strengthening, balance training.
Home safety: fall precautions, review of home environment for hazards, non-skid footwear.
Goals: patient ambulates 50 feet with front-wheeled walker and supervision within 2 weeks. Patient and caregiver verbalize signs and symptoms of fracture complication to report within 1 week.
Pain management: continue scheduled acetaminophen as ordered, reassess pain level at each visit, notify physician if pain increases significantly or is no longer controlled with current regimen.
Bone health: continue weekly alendronate and daily calcium/vitamin D as ordered to support continued fracture healing and reduce future fracture risk.
Discipline frequency reviewed and approved by Dr. Samuel Okonjo, MD.`,
    socVisitNote: `SOC Visit Note — Skilled Nursing (fictional, training demo).
Visit date 2027-03-11. Nurse: L. Marsh, RN.
Patient alert, oriented, cooperative, lives alone, daughter available by phone during visit.
Vital signs: BP 132/78, HR 74, RR 16, Temp 97.9 F.
Right hip assessed: skin intact, no redness, no warmth, no drainage, mild residual tenderness over the fracture site consistent with expected healing. No signs of infection or new injury noted.
Gait observed: ambulates short distance with front-wheeled walker and moderate assist, appropriate caution noted, no new complaints of increased pain with weight-bearing.
Medication reconciliation completed; reviewed acetaminophen dosing for pain and the importance of the bone-health medications for fracture healing and prevention of future fractures.
Fall-risk assessment completed; home has adequate lighting, no loose rugs noted in main living areas, walker in good repair.
Patient denies new pain, denies fever, denies any fall since the last orthopedic visit.
Plan: continue skilled nursing per plan of care, coordinate with physical therapy on weight-bearing progression, reassess fall risk at next visit.`,
  },
  answer: {
    primary: {
      code: "S72.001D",
      why: "The fracture is already being actively treated and is now healing as expected. The subsequent-encounter, routine-healing 7th character is used here, not an aftercare Z code and not the initial-encounter character.",
      guideline: "I.C.19.a",
    },
    secondary: [],
    acceptAlso: {
      "S72.001D": ["S72.002D"],
    },
  },
  commonMistakes: [
    {
      wrongCode: "Z47.89",
      whyWrong: "An aftercare Z code is used for aftercare following a completed surgical procedure, not for a fracture that's still actively healing under medical care — the fracture code with the routine-healing 7th character stays primary here.",
    },
    {
      wrongCode: "S72.001A",
      whyWrong: "The initial-encounter 7th character is for active treatment right after the injury. Six weeks later, with a follow-up visit and confirmed healing, this is a subsequent encounter, not an initial one.",
    },
  ],
  reviewedBy: null,
};

export default case03;
