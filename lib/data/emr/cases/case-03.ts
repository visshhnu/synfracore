import type { EmrCase } from "../types";
import { DEMO_AGENCY, duplicatePage, faceSheet, faxCover, unreadablePage } from "../packetPages";
import review from "./case-03-review";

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
    socDate: "2027-03-11",
    attendingPhysician: "Dr. Samuel Okonjo, MD",
  },
  episodeType: "SOC",
  documents: {
    referral: `SynfraCore Practice EMR — Referral / Intake Form (fictional patient).
Patient: Dorothy Kessler. Age 83. Referring facility: Fictional Maple Grove Orthopedic Surgery Center.
Reason for referral: skilled nursing and physical therapy following surgical repair (internal fixation with cannulated screws) of a right hip fracture.
History: patient fell at home 6 weeks ago, sustained a closed fracture of the neck of the right femur. Treated surgically with internal fixation using cannulated screws, followed by protected weight-bearing.
Follow-up X-ray at 6 weeks shows the fracture healing as expected, with no delay, nonunion, or malunion noted.
Orthopedic surgeon has now cleared patient to progress weight-bearing as tolerated and begin a structured home exercise program.
Home situation: lives alone, one-story home, uses a front-wheeled walker, daughter checks in daily by phone and visits twice weekly.
Ordered services: skilled nursing for medication management and fall-risk reassessment. Physical therapy for gait training, strengthening, and progression of weight-bearing status per orthopedic clearance.
Clinic note states: "fracture healing routinely, no delayed union, no nonunion, no malunion. Continue aftercare."
Allergies: NKDA.
Referring physician: Dr. Samuel Okonjo, MD, fictional Maple Grove Orthopedic Surgery Center.
Please evaluate and establish plan of care within 48 hours of referral per agency policy.`,
    faceToFace: `Face-to-Face Encounter Documentation (fictional, for training only).
Patient seen by Dr. Samuel Okonjo, MD, on 2027-03-09, at the 6-week orthopedic follow-up visit.
Encounter note: Ms. Kessler is an 83-year-old woman, 6 weeks s/p closed fracture of the neck of the right femur, treated surgically with internal fixation using cannulated screws.
Follow-up X-ray today shows routine healing in progress, no evidence of delayed union, nonunion, or malunion. Callus formation appropriate for time since injury.
Patient cleared to progress to weight-bearing as tolerated with the front-wheeled walker and to begin a structured physical therapy program.
Clinical justification for home health: patient remains homebound due to her recovering fracture and reliance on an assistive device; leaving home for outpatient therapy would be unsafe and medically contraindicated at this stage of recovery.
Home health skilled nursing and physical therapy are medically necessary to safely progress her weight-bearing status and monitor for any complication during continued healing.
I certify the patient is under my care and that services ordered are reasonable and necessary.
Signed electronically by Dr. Samuel Okonjo, MD, 2027-03-09.`,
    dischargeSummary: `This patient's fracture was treated on an outpatient basis, not an inpatient hospital stay. The orthopedic follow-up note below stands in for a discharge summary.
Fictional Maple Grove Orthopedic Surgery Center — Follow-Up Visit Note (training demo only).
Patient: Dorothy Kessler. MRN DEMO-0003. Visit date 2027-03-09.
History: fall at home approximately 6 weeks ago resulting in a closed fracture of the neck of the right femur. Treated surgically with internal fixation using cannulated screws, followed by protected weight-bearing, per the treating surgeon's assessment.
Today's exam and X-ray: fracture site healing as expected for time since injury. No delayed union, no nonunion, no malunion. Pain well controlled, tenderness minimal over the fracture site.
Plan: progress to weight-bearing as tolerated with the front-wheeled walker. Begin structured physical therapy for strengthening and gait training. Continue home health skilled nursing for monitoring and fall-risk reduction.
Follow-up orthopedic visit in 6 weeks with repeat X-ray to confirm continued routine healing.
Attending: Dr. Samuel Okonjo, MD. Electronically signed by Dr. Samuel Okonjo, MD, 2027-03-09.`,
    historyAndPhysical: `History & Physical — SOC Visit (fictional, training demo).
Chief complaint: here for home health SOC s/p right hip fracture, 6 weeks out, cleared for weight-bearing as tolerated.
HPI: 83-year-old female, fell at home 6 weeks ago resulting in a closed fracture of the neck of the right femur, treated surgically with internal fixation using cannulated screws. Orthopedic follow-up today confirms routine healing, no complications.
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
  },
  commonMistakes: [
    {
      wrongCode: "Z47.89",
      whyWrong: "Aftercare Z codes aren't used for injuries. Use the injury code with 7th character D, even after surgery (I.C.21.c.7). The exception is a joint replacement, which uses Z47.1 + Z96.6-.",
    },
    {
      wrongCode: "S72.001A",
      whyWrong: "The initial-encounter 7th character is for active treatment right after the injury. Six weeks later, with a follow-up visit and confirmed healing, this is a subsequent encounter, not an initial one.",
    },
  ],
  reviewedBy: null,
  documentedDiagnoses: [
    "Closed fracture of the neck of the right femur, routine healing",
    "Fall at home",
  ],
  packet: [
    faxCover({
      date: "2027-03-09",
      time: "14:25",
      fromFacility: "Fictional Maple Grove Orthopedic Surgery Center",
      fromDept: "Front Office",
      fromFax: "(555) 010-0162",
      callback: "(555) 010-0163",
      patient: "Dorothy Kessler",
      re: "Home health referral, start of care requested 2027-03-11",
      note: "Six-week follow-up note attached.",
    }),
    faceSheet({
      nameLastFirst: "Kessler, Dorothy",
      sex: "F",
      dob: "1943-11-05",
      age: 83,
      mrn: "DEMO-0003",
      address: "8 Sample Court, Demo City",
      phone: "(555) 010-0131",
      memberId: "DEMO-MBI-0003",
      contact: "Ellen Kessler (daughter)",
      contactPhone: "(555) 010-0132",
      physician: "Dr. Samuel Okonjo, MD",
      extra: "Equipment at home: front-wheeled walker, raised toilet seat, shower chair.",
    }),
    {
      pageTitle: "Clinic Vital Signs Log",
      docType: "vitals-flowsheet",
      date: "2027-03-09",
      insertAfter: "dischargeSummary",
      lines: [
        "VITAL SIGNS LOG — Fictional Maple Grove Orthopedic Surgery Center (training demo)",
        "Patient: Dorothy Kessler. MRN DEMO-0003.",
        "Visit date | BP | HR | RR | Temp F | Pain score 0-10",
        "2027-02-09 | 138/82 | 78 | 16 | 98.0 | 4",
        "2027-02-23 | 136/80 | 76 | 16 | 97.8 | 3",
        "2027-03-09 | 134/80 | 72 | 16 | 97.9 | 2",
        "Taken by clinic staff at check-in. Initials on file.",
      ],
    },
    {
      pageTitle: "Clinic Nurse Note",
      docType: "progress-note",
      date: "2027-03-09",
      insertAfter: "dischargeSummary",
      lines: [
        "CLINIC NURSE NOTE — Fictional Maple Grove Orthopedic Surgery Center (training demo)",
        "Date 2027-03-09. Nurse: H. Varga, RN.",
        "Patient arrived with her daughter, using the front-wheeled walker. Needed one person's help to get on the exam table.",
        "X-ray of the right hip taken today; the surgeon reviewed it with the patient in the room.",
        "Walker height checked and lowered one notch. Rubber tips are worn; daughter will replace them.",
        "Gave the printed sheet on putting weight on the leg as comfort allows, and went over it line by line.",
        "Patient asked when she can use the stairs to the back porch. Told her the home therapist will decide that.",
        "Home health referral faxed today. Next clinic visit and X-ray booked for 6 weeks from now.",
      ],
    },
    duplicatePage("dischargeSummary", "Orthopedic Follow-Up Note (second copy)", "dischargeSummary"),
    unreadablePage("dischargeSummary", "\"...Maple Grove Orthopedic... signature on file...\""),
    {
      pageTitle: "Visit Schedule",
      docType: "scheduling",
      date: "2027-03-11",
      insertAfter: "socVisitNote",
      lines: [
        `VISIT SCHEDULE — ${DEMO_AGENCY} (training demo)`,
        "Patient: Dorothy Kessler. MRN DEMO-0003. Start of care: 2027-03-11.",
        "Skilled nursing (SN): 1 visit a week for 3 weeks.",
        "Physical therapy (PT): 2-3 visits a week for 4 weeks.",
        "Week 1: SN 2027-03-11 (done). PT evaluation 2027-03-12, PT 2027-03-15.",
        "Week 2: SN 2027-03-18. PT 2027-03-17, PT 2027-03-19, PT 2027-03-22.",
        "Preferred visit time: late morning. Patient lives alone; call her daughter if no one answers the door.",
        "Scheduler: D. Amari. Key lockbox code is kept in the secure visit notes, not on this page.",
      ],
    },
  ],
  medicationReview: [
    {
      med: "Acetaminophen 650 mg by mouth every 6 hours as needed for pain",
      answer: "supported",
      supports: "Closed fracture of the neck of the right femur, routine healing",
      reason: "The History & Physical documents hip discomfort from the healing fracture. The pain medicine is supported by the documented fracture.",
      sourceDoc: "History & Physical",
      evidence: "reports mild residual hip discomfort with activity",
    },
    {
      med: "Vitamin D3 2000 units by mouth once daily",
      answer: "no-documented-dx",
      alsoAccept: ["Closed fracture of the neck of the right femur, routine healing"],
      reason: "Physician Orders tie it to fracture healing, which is already coded. No deficiency is documented, so the supplement adds no code.",
      sourceDoc: "Physician Orders",
      absentTerms: ["deficiency", "osteoporosis", "osteopenia"],
    },
    {
      med: "Calcium carbonate 500 mg by mouth twice daily",
      answer: "no-documented-dx",
      alsoAccept: ["Closed fracture of the neck of the right femur, routine healing"],
      reason: "Physician Orders tie it to fracture healing, which is already coded. No deficiency is documented, so the supplement adds no code.",
      sourceDoc: "Physician Orders",
      absentTerms: ["deficiency", "osteoporosis", "osteopenia"],
    },
    {
      med: "Alendronate 70 mg by mouth once weekly",
      answer: "no-documented-dx",
      reason: "An older patient with a hip fracture after a fall, on alendronate, may have osteoporosis. If confirmed, the fracture codes to M80 (I.C.13.d.2), changing the principal code. Query.",
      queryWorthy: true,
      sourceDoc: "Physician Orders",
      absentTerms: ["osteoporosis", "osteopenia", "bone density"],
    },
  ],
  review,
};

export default case03;
