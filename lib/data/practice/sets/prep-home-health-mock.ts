// Home Health prep workbook — the 40-question mock test (Phase 2,
// 2026-12-19). Converted from docs/source-material/prep-workbooks/
// home-health/build/content_hh.py (QUIZ) + content_hh2.py (QUIZ2): the
// founder's own original questions (written with Claude), not real exam
// questions, not from any vendor/course material or exam dump.
//
// RAW keeps the source option order so a reviewer can compare it with the
// source; the exported set is balanced by balanceAnswerPositions (owner
// decision 2026-12-18: deterministic shuffle, ≤40% per position — the source
// put 30 of 40 answers in option B). Changes from the source:
// - 08/36/37/39: SDOH follows the one rule with EMR v3 (an OASIS answer is a
//   screen; the code follows the documentation; self-report must be signed
//   off). 36 now tests that rule instead of repeating 08.
// - 37: "Z59.86" (not a billable code) → Z59.869.
// - 38: Z60.4 explanation names social isolation (FY 2027 Index/Tabular).
// - 22: uncertain diagnoses explained with II.H (inpatient hospitals only).
// - Explanations cite the guideline or CFR section where one was re-read.
// Premium option B (owner, 2026-12-18): labelled "Premium · Free during
// launch" on its page; label only, no gating.
// Phase 2 owner review, 2026-12-19: Q15 names the fracture as S72.031D does
// (displaced midcervical, right femoral neck); Q01/Q07 cite the CMS OASIS-E2
// change table (source-checked).
import type { PracticeQuestion, PracticeSet } from "../types";
import { balanceAnswerPositions } from "../balanceAnswerPositions";

const RAW: PracticeQuestion[] = [
  { "id":"prep-hh-mock-01","domain":"OASIS","question":"Current OASIS version (from 1 April 2026):","options":["OASIS-E","OASIS-E1","OASIS-E2","OASIS-D1"],"correct":2,"explanation":"OASIS-E2 is effective 1 April 2026 (CMS OASIS-E2 change table)." },
  { "id":"prep-hh-mock-02","domain":"OASIS","question":"Recertification assessment window:","options":["Days 1–5","Days 30–35","Days 56–60","Day 60 only"],"correct":2,"explanation":"Last 5 days of every 60-day period." },
  { "id":"prep-hh-mock-03","domain":"OASIS","question":"ROC assessment must be done within:","options":["24 hours of hospital discharge", "48 hours of return home", "5 calendar days", "7 days of the ROC order"],"correct":1,"explanation":"Within 48 hours of return home after a hospital admission of 24 hours or more. Or on the ordered resumption date (42 CFR 484.55(d)(2))." },
  { "id":"prep-hh-mock-04","domain":"OASIS","question":"SOC comprehensive assessment must be completed no later than:","options":["2 calendar days after SOC", "5 calendar days after SOC", "14 days after SOC", "30 days after the referral"],"correct":1,"explanation":"42 CFR 484.55(b)(1)." },
  { "id":"prep-hh-mock-05","domain":"OASIS","question":"Which items set the PDGM functional level?","options":["GG0130 and GG0170","M1800–M1860 and M1033","C0500 BIMS","J1800 and J1900"],"correct":1,"explanation":"GG items are not in the PDGM functional score." },
  { "id":"prep-hh-mock-06","domain":"OASIS","question":"A coder finds M1860 conflicts with the PT note. Correct action:","options":["Change M1860 to match the PT note", "Send a finding to the assessing clinician", "Ignore it, since PT notes don't affect OASIS", "Change the PT note to match M1860"],"correct":1,"explanation":"Only the clinician changes assessment answers." },
  { "id":"prep-hh-mock-07","domain":"OASIS","question":"Which item replaced A1250 in OASIS-E2?","options":["A1110","A1255","A0810","B1300"],"correct":1,"explanation":"A1255 Transportation replaced A1250 in OASIS-E2 (CMS OASIS-E2 change table)." },
  { "id":"prep-hh-mock-08","domain":"OASIS","question":"A B1300 answer of 3 (often) is backed by a nurse's note that the patient needs help reading health material. Which code?","options":["Z55.6","Z60.2","Z91.81","Z99.81"],"correct":0,"explanation":"Z55.6, problems related to health literacy. The OASIS answer is a screen; the documented problem supports the code." },
  { "id":"prep-hh-mock-09","domain":"POC","question":"Certification period for SOC 10 Jan 2027 ends:","options":["9 Mar 2027","10 Mar 2027","15 Mar 2027","10 Feb 2027"],"correct":1,"explanation":"60 days counting the SOC date as day 1." },
  { "id":"prep-hh-mock-10","domain":"POC","question":"Valid F2F timing:","options":["Within 30 days before or 30 days after SOC", "Within 90 days before or 30 days after SOC", "Any time in the 12 months before SOC", "Only after SOC, within 60 days"],"correct":1,"explanation":"No more than 90 days before or within 30 days after the SOC (42 CFR 424.22(a)(1)(v))." },
  { "id":"prep-hh-mock-11","domain":"POC","question":"Allergy on referral but POC says NKDA. This is:","options":["Fine, as long as the RN knows", "A POC error to correct", "A coding error to fix on the claim", "An OASIS error only, not a POC one"],"correct":1,"explanation":"Locator 17 must match." },
  { "id":"prep-hh-mock-12","domain":"POC","question":"'SN 2x/week' alone in Locator 21 is incomplete because:","options":["No discipline","No duration","No diagnosis","No signature"],"correct":1,"explanation":"Orders need frequency AND duration." },
  { "id":"prep-hh-mock-13","domain":"POC","question":"Which must the plan of care include (484.60)?","options":["Patient's income","All pertinent diagnoses","Hospital room number","Insurance balance"],"correct":1,"explanation":"42 CFR 484.60(a)(2) lists all pertinent diagnoses first, then mental status, services, visit frequency, prognosis, goals and more." },
  { "id":"prep-hh-mock-14","domain":"Coding","question":"Primary diagnosis in home health is:","options":["Always the hospital principal diagnosis", "The focus of care for home health services", "The code that pays the most under PDGM", "The first code listed on the referral form"],"correct":1,"explanation":"Focus of care." },
  { "id":"prep-hh-mock-15","domain":"Coding","question":"Aftercare for a displaced midcervical fracture of the right femoral neck after hemiarthroplasty:","options":["Z47.1 + Z96.641","S72.031D + Z96.641","Z47.89","S72.031A"],"correct":1,"explanation":"Injury code with D; Z47.1 is for elective replacement." },
  { "id":"prep-hh-mock-16","domain":"Coding","question":"HTN + chronic diastolic HF + CKD 3a:","options":["I10, I50.32, N18.31","I11.0, I50.32, N18.31","I13.0, I50.32, N18.31","I50.32, I12.9"],"correct":2,"explanation":"Combination code I13.0 + type + stage." },
  { "id":"prep-hh-mock-17","domain":"Coding","question":"Type 2 DM on insulin and metformin:","options":["Z79.4 only","Z79.84 only","Z79.4 and Z79.84","No Z code"],"correct":2,"explanation":"Assign both (guideline I.C.4.a.3). No Z79.4 if insulin is given only temporarily to control blood sugar during an encounter." },
  { "id":"prep-hh-mock-18","domain":"Coding","question":"Stage 3 sacral pressure ulcer in a diabetic patient:","options":["E11.622 + L89.153","L89.153 (+ E11.9)","E11.621","L97.- only"],"correct":1,"explanation":"Pressure ulcers are not diabetic ulcers. E11.622 points to L97/L98 ulcer codes, not L89." },
  { "id":"prep-hh-mock-19","domain":"Coding","question":"Right hemiparesis after stroke, left-handed patient:","options":["I69.351","I69.353","I69.352","G81.91"],"correct":1,"explanation":"Right side is non-dominant in a left-handed patient → I69.353. (I69.352 = left dominant – a common trap.)" },
  { "id":"prep-hh-mock-20","domain":"Coding","question":"Right hemiplegia after stroke, dominance not documented:","options":["I69.351 (default dominant)", "I69.353 (default non-dominant)", "I69.359 (unspecified side)", "Query only; no code yet"],"correct":0,"explanation":"Right side defaults to dominant." },
  { "id":"prep-hh-mock-21","domain":"Coding","question":"Acute stroke code I63.- in home health after discharge is:","options":["Correct, as the stroke is recent", "Wrong – use I69.- sequela", "Optional, at the coder's choice", "Used together with I69.-"],"correct":1,"explanation":"Remaining deficits after a stroke are sequelae: I69.- (guideline I.C.9.d)." },
  { "id":"prep-hh-mock-22","domain":"Coding","question":"'Probable pneumonia' in home health:","options":["Code J18.9, as the inpatient uncertain-diagnosis rule allows", "Do not code as confirmed; code symptoms or query", "Code Z03.89 for observation of a suspected condition", "Code both J18.9 and each symptom"],"correct":1,"explanation":"Home health doesn't code uncertain diagnoses. The \"code it as if it exists\" rule (II.H) is only for inpatient hospital admissions." },
  { "id":"prep-hh-mock-23","domain":"Coding","question":"Chronic venous hypertension with right calf ulcer, fat exposed:","options":["L97.212, I87.311","I87.311, L97.212","I83.019","L89.212"],"correct":1,"explanation":"The cause first: chronic venous hypertension with ulcer (I87.311). Then L97.212 for the ulcer's site and depth." },
  { "id":"prep-hh-mock-24","domain":"Coding","question":"Home oxygen continuous:","options":["Z99.11","Z99.81","Z99.89","Z93.0"],"correct":1,"explanation":"Dependence on supplemental oxygen." },
  { "id":"prep-hh-mock-25","domain":"Coding","question":"Manifestation codes can be primary:","options":["Yes, when they are the focus of care", "No: they are never sequenced first", "Only under PDGM, for the clinical group", "Only when paired with a Z code"],"correct":1,"explanation":"\"In diseases classified elsewhere\" codes are never first-listed (guideline I.A.13)." },
  { "id":"prep-hh-mock-26","domain":"Coding","question":"SDOH Z codes may be based on:","options":["Physician or other qualified provider documentation only", "Other clinicians' notes and signed-off self-report too", "Billing and claims data carried over from earlier episodes", "Agency intake policy, whatever the record says"],"correct":1,"explanation":"Guidelines I.B.14 and I.C.21.c.17. The patient's self-report must be signed off by a clinician or provider." },
  { "id":"prep-hh-mock-27","domain":"Query","question":"A compliant query:","options":["Suggests the code that pays more, with the facts that support it", "Presents facts, is non-leading, includes 'other/unable to determine'", "Is verbal only, so nothing leading is written into the record", "Asks the patient directly instead of asking the physician who documented"],"correct":1,"explanation":"Non-leading, documented." },
  { "id":"prep-hh-mock-28","domain":"Query","question":"Discharge summary says EF 30% but no HF type is documented. You:","options":["Code systolic HF from the low EF", "Query the physician", "Code I50.9 without a query", "Code diastolic HF"],"correct":1,"explanation":"Don't code a heart failure type from an EF number. Query the physician (guideline I.B.14)." },
  { "id":"prep-hh-mock-29","domain":"PDGM","question":"PDGM payment period:","options":["60 days","30 days","90 days","Per visit only"],"correct":1,"explanation":"30-day periods (42 CFR 484.205(b)(2)) within a 60-day certification period." },
  { "id":"prep-hh-mock-30","domain":"PDGM","question":"Symptom code as primary under PDGM usually results in:","options":["Higher payment from a richer clinical group", "Claim returned (not acceptable primary)", "No effect on how the claim is paid", "A LUPA adjustment for the period"],"correct":1,"explanation":"Must be an acceptable clinical-group code." },
  { "id":"prep-hh-mock-31","domain":"OASIS","question":"In GG0130, code 01 means:","options":["Independent – no help at all", "Setup or clean-up only", "Dependent – helper does all", "Not attempted – medical reason"],"correct":2,"explanation":"Higher GG numbers = more independent." },
  { "id":"prep-hh-mock-32","domain":"OASIS","question":"In M1860, response 0 means:","options":["Totally dependent","Independent","Chairfast","Bedfast"],"correct":1,"explanation":"Lower M-ADL numbers = more independent." },
  { "id":"prep-hh-mock-33","domain":"OASIS","question":"N0415 has which two columns?","options":["Prescribed / refused","Is taking / indication noted","Oral / IV","Current / past"],"correct":1,"explanation":"From the OASIS-E2 item set." },
  { "id":"prep-hh-mock-34","domain":"OASIS","question":"M1033 responses not counted in PDGM:","options":["1, 2, 3","4, 5, 6","8, 9, 10","1 and 7"],"correct":2,"explanation":"Exhaustion, other and none are excluded." },
  { "id":"prep-hh-mock-35","domain":"OASIS","question":"K0520 'mechanically altered diet' but POC says regular diet. You:","options":["Change the POC to match K0520", "Report the conflict to the clinician", "Ignore it, since K0520 is only a screen", "Code R63.8 for the diet change"],"correct":1,"explanation":"Reviewer reports; clinician corrects." },
  { "id":"prep-hh-mock-36","domain":"SDOH","question":"B1300 = 3 (often), but nothing in the record describes a reading problem. What do you do?","options":["Code Z55.6 from the OASIS answer alone, since it is signed", "Look for documentation of the problem before coding Z55.6", "Code Z60.2 for problems related to living alone", "Code R45.89 from the answer as a symptom"],"correct":1,"explanation":"An OASIS answer is a screen, not a code. Code Z55.6 when the record documents the problem (guideline I.C.21.c.17)." },
  { "id":"prep-hh-mock-37","domain":"SDOH","question":"A1255 = Yes, and the RN notes the patient missed two clinic visits for lack of a ride. Which code?","options":["Z59.82","Z75.3","Z60.2","Z59.869"],"correct":0,"explanation":"Z59.82, transportation insecurity, supported by the documented missed visits." },
  { "id":"prep-hh-mock-38","domain":"SDOH","question":"Z60.4 means:","options":["Problems related to living alone", "Social exclusion and rejection", "Loneliness, as a symptom", "Transportation insecurity"],"correct":1,"explanation":"Social exclusion and rejection. Its inclusion terms list social isolation. Loneliness alone indexes to R45.89, a symptom code that needs the provider." },
  { "id":"prep-hh-mock-39","domain":"SDOH","question":"Who may document the problem behind an SDOH code?","options":["Physician and other qualified provider notes only, never nurses", "Other clinicians, and the patient's self-report once signed off", "Billing staff, from the claim and the intake form", "Family members, even without the clinician's sign-off"],"correct":1,"explanation":"Nurses, therapists and social workers may document SDOH, and signed-off self-report counts (I.B.14, I.C.21.c.17)." },
  { "id":"prep-hh-mock-40","domain":"PDGM","question":"Five PDGM factors include all EXCEPT:","options":["Admission source","Timing","Patient's income","Functional impairment level"],"correct":2,"explanation":"Plus clinical group and comorbidity adjustment." },
];

export const prepHomeHealthMock: PracticeSet = {
  slug: "prep-home-health-mock",
  title: "Home Health Coding Mock Test (Prep Workbook)",
  academy: "healthcare",
  technology: "home-health-coding",
  level: "Intermediate",
  premiumLabel: true,
  lastVerified: "2026-12-19",
  sources: [
    { label: "ICD-10-CM Official Guidelines FY 2027 (CDC/NCHS)", url: "https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Publications/ICD10CM/2027/ICD-10-CM-October-1-2026-FY27-Guidelines.pdf" },
    { label: "42 CFR 484.55 (govinfo, 2024 CFR edition)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol5/xhtml/CFR-2024-title42-vol5-sec484-55.html" },
    { label: "42 CFR 484.60 (govinfo, 2024 CFR edition)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol5/xhtml/CFR-2024-title42-vol5-sec484-60.html" },
    { label: "42 CFR 424.22 (govinfo, 2024 CFR edition)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol3/xhtml/CFR-2024-title42-vol3-sec424-22.html" },
    { label: "CMS OASIS-E2 change table (OASIS-E2 date, A1255; checked 2026-12-19)", url: "https://www.cms.gov/files/document/final-oasis-e2-change-table.pdf" },
    { label: "CMS OASIS data sets (OASIS-E2) — other items need verification", url: "https://www.cms.gov/medicare/quality/home-health/oasis-data-sets" },
    { label: "CMS Home Health PPS (PDGM) — needs verification", url: "https://www.cms.gov/medicare/payment/prospective-payment-systems/home-health" },
  ],
  questions: balanceAnswerPositions(RAW, "prep-home-health-mock"),
};
