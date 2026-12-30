// PREP17 (2026-12-29) — Risk Adjustment (HCC) & E/M prep workbook mock test.
// 40 original questions written by the SynfraCore team for this workbook:
// not real exam questions, not from any vendor, course or exam dump. Facts
// follow the workbook's checked sections (FY 2027 ICD-10-CM Guidelines, the
// AMA's public 2023 E/M guidelines, the CY 2027 PFS final rule, 31 U.S.C.
// 3729). Questions avoid V28 HCC numbers until the CMS 2027 mapping file is
// checked in. STATUS "review": hidden (no /practice card, no sitemap, no
// Daily pool, noindex) until the workbook's coder sign-off.
// Premium option B: labelled "Premium · Free during launch"; label only.
import type { PracticeQuestion, PracticeSet } from "../types";
import { balanceAnswerPositions } from "../balanceAnswerPositions";

const q = (n: number, domain: string, question: string, options: string[], correct: number, explanation: string): PracticeQuestion =>
  ({ id: `prep-hcc-em-mock-${String(n).padStart(2, "0")}`, domain, question, options, correct, explanation });

const RAW: PracticeQuestion[] = [
  q(1, "ICD-10-CM", "In an office note, \"probable COPD\" with cough and wheeze. What do you code?", ["COPD", "The cough and wheeze", "COPD and the symptoms", "Nothing"], 1, "Outpatient: uncertain diagnoses are not coded; code the documented signs and symptoms (Guidelines IV.H)."),
  q(2, "ICD-10-CM", "Type 2 diabetes and CKD stage 3b are in the same assessment, with no other cause given. Correct codes:", ["E11.9 and N18.32", "E11.22 and N18.32", "E11.22 only", "N18.32 only"], 1, "The \"with\" convention presumes the link (I.A.15); E11.22 asks for the stage code."),
  q(3, "ICD-10-CM", "A patient uses both metformin and insulin. Which drug status codes?", ["Z79.4 only, since insulin takes priority", "Z79.84 only, for the oral drug alone", "Both Z79.4 and Z79.84", "Neither, since E11.9 covers both drugs"], 2, "FY 2027 Guidelines I.C.4.a.3: assign both when oral drugs and insulin are used."),
  q(4, "ICD-10-CM", "Hypertension and chronic diastolic heart failure, no other cause stated:", ["I10 + I50.32", "I11.0 + I50.32", "I50.32 only", "I11.0 only"], 1, "The classification presumes the hypertension–heart link (I.C.9.a); add the heart failure type."),
  q(5, "ICD-10-CM", "Prostate cancer on active surveillance, never treated:", ["Z85.46", "C61", "Z80.42", "R97.20"], 1, "Still present, so current malignancy (I.C.2.d, I.C.2.m)."),
  q(6, "ICD-10-CM", "Office visit eight months after a stroke; no residual deficit. Code:", ["I63.9", "I69.30", "Z86.73", "Nothing"], 2, "History of cerebral infarction without residual deficits (I.C.9.d)."),
  q(7, "ICD-10-CM", "The nurse records BMI 43; the provider documents no weight diagnosis. You:", ["Code Z68.41 for the BMI on its own", "Code E66.01 and Z68.41 from the nurse's note", "Do not code obesity; query if indicated", "Code E66.9, obesity, unspecified, from the BMI"], 2, "BMI may come from others, but the weight diagnosis must come from the provider (I.B.14)."),
  q(8, "ICD-10-CM", "Both class 3 obesity and morbid obesity are documented (FY 2027):", ["Code both", "Code only the class 3 code", "Code only morbid obesity", "Query always"], 1, "FY 2027 Guidelines I.C.4.b.1: only class 3, the more specific code."),
  q(9, "ICD-10-CM", "\"Alcohol use disorder, moderate\" indexes to:", ["Alcohol abuse", "Alcohol dependence", "Alcohol use, unspecified", "A Z code"], 1, "Moderate or severe use disorders go to dependence codes (I.C.5.b)."),
  q(10, "ICD-10-CM", "\"Depression\" with a PHQ-9 of 18 and nothing more:", ["F33.2", "F32.2", "F32.A", "F33.1"], 2, "The score is a screen; the provider's word \"depression\" alone is F32.A."),
  q(11, "Risk adjustment", "CMS-HCC is a prospective model. That means:", ["Diagnoses this year set this year's payment", "Diagnoses from one year set the next year's payment", "Only drugs are used", "It is for ACA plans"], 1, "Data collection year → payment year."),
  q(12, "Risk adjustment", "In a hierarchy, a member has codes in two ranked diabetes categories. The score uses:", ["Both", "The more severe only", "The less severe only", "Neither"], 1, "Only the most severe category in a family counts."),
  q(13, "Risk adjustment", "Which is a valid risk adjustment source on its own?", ["A lab result that shows the condition, such as an HbA1c", "A radiology report signed by the reading radiologist that day", "A signed face-to-face visit note from an acceptable provider", "A problem list kept in the EHR and updated by staff each year"], 2, "Diagnoses must come from an acceptable face-to-face encounter."),
  q(14, "Risk adjustment", "HHS-HCC differs from CMS-HCC because it is:", ["Prospective, like CMS-HCC", "Concurrent, for ACA markets", "Only for dialysis (ESRD) patients", "Paid per visit, not per member"], 1, "HHS-HCC is concurrent and used in the ACA individual and small-group markets."),
  q(15, "Risk adjustment", "A compliant retrospective chart review:", ["Only adds the codes that the provider missed", "Adds supported codes and deletes unsupported ones", "Only deletes the codes that lack clear support", "Changes the provider's notes so they match the codes"], 1, "Two-way review."),
  q(16, "V28", "A code that no longer maps to a V28 payment HCC but is documented and supported:", ["Is left off", "Is still coded", "Is coded only in V24 years", "Is replaced by a paying code"], 1, "ICD-10-CM coding follows the Guidelines, not the payment model."),
  q(17, "V28", "Which source states the PY2027 model versions and any blend?", ["The ICD-10-CM Guidelines", "The CY 2027 Rate Announcement", "The CPT code book", "A coding blog"], 1, "Payment-year facts come from the Rate Announcement."),
  q(18, "V28", "CKD stage 3 documented without 3a or 3b. Best action:", ["Pick 3b from the eGFR values and code N18.32", "Code N18.30 and consider a non-leading query", "Code N18.31, the lower of the two sub-stages", "Leave CKD off the claim until it is staged"], 1, "Never choose the letter from a lab value; query when indicated."),
  q(19, "Documentation", "MEAT stands for:", ["Monitor, Evaluate, Assess/Address, Treat", "Medicine, Exam, Assessment, Time", "Measure, Enter, Audit, Track", "Monitor, Enter, Approve, Transmit"], 0, "Evidence the condition was managed at the visit."),
  q(20, "Documentation", "\"PMH: CHF\" in the history only, nothing else at this visit:", ["Code I50.9", "Not supported at this visit", "Code I50.9 with Z86", "Query is mandatory"], 1, "Past history alone is not management at this encounter."),
  q(21, "Documentation", "Which query is non-leading?", ["\"eGFR 41, 39, 42 this year; please add CKD 3b to the problem list so the risk score reflects it\"", "\"eGFR 41, 39, 42 this year; please clarify the CKD stage: 3a / 3b / other / unable to determine\"", "\"Please document CHF in today's note so that we get paid correctly for this patient's care\"", "\"Is this CKD stage 3b? Please answer Yes or No, sign the query and return it by Friday\""], 1, "Clinical indicators, open choices including other and undetermined, no payment mention (ACDIS/AHIMA query brief)."),
  q(22, "Documentation", "The echo shows reduced ejection fraction; the provider writes \"CHF\". You:", ["Code systolic HF from the echo", "Code I50.9; query if indicated", "Code nothing", "Code I11.0"], 1, "Type comes from the provider, not the report."),
  q(23, "Compliance", "Under 31 U.S.C. 3729, \"knowingly\" includes:", ["Only actual intent to defraud, proven by documents", "Actual knowledge, deliberate ignorance or reckless disregard", "Any honest mistake made on a claim, however small it may be", "Only written admissions of wrongdoing signed by the provider"], 1, "No proof of specific intent to defraud is required."),
  q(24, "Compliance", "In the DOJ's January 2026 Kaiser settlement, what conduct was alleged?", ["Late claims filed after the Medicare timely-filing limit", "Queries urging providers to add diagnoses by addenda long after visits", "Wrong E/M levels billed for telehealth visits across several of its states", "Missing provider signatures on visit notes, with no other conduct"], 1, "DOJ press release, 2026-01-14."),
  q(25, "Compliance", "A manager asks you to add an unsupported diagnosis. First step:", ["Add it, since the manager is the one responsible for the chart", "Decline, offer a compliant query and document the exchange", "Delete the visit note that does not mention the diagnosis", "Ask the patient at the next visit whether they have it"], 1, "Escalate to compliance if it continues."),
  q(26, "Compliance", "RADV is:", ["A coding credential awarded to risk adjustment auditors", "CMS's audit of submitted diagnoses against records", "A software tool that scores each member's HCC risk", "An E/M modifier added to risk-adjusted office visits"], 1, "Risk Adjustment Data Validation."),
  q(27, "E/M", "MDM elements: problems moderate, data minimal, risk moderate. MDM level:", ["Straightforward", "Low", "Moderate", "High"], 2, "Two of three reach moderate."),
  q(28, "E/M", "Problems low, data minimal, risk moderate (prescription refill), established patient. Code:", ["99212", "99213", "99214", "99215"], 1, "The middle level is low → 99213."),
  q(29, "E/M", "Established patient, total time 42 minutes documented, MDM moderate. Code:", ["99213", "99214", "99215", "99215 + 99417"], 2, "Time meets the 99215 minimum (40); pick the higher supported level."),
  q(30, "E/M", "A patient last seen by a different physician of the exact same specialty in the same group two years ago is:", ["New", "Established", "Either", "A consultation"], 1, "Same specialty, same group, within three years → established."),
  q(31, "E/M", "Which counts towards an office visit's total time?", ["Clinical staff rooming time", "Travel", "Practitioner's documentation on the date", "A separately reported procedure"], 2, "Practitioner activities on the date, not staff time or travel."),
  q(32, "E/M", "A test ordered at one visit and reviewed at the next counts in data:", ["At both visits, once at each one", "Once, at the ordering visit", "Never, since a review is not counted", "Only when the result is abnormal"], 1, "Ordering includes the review."),
  q(33, "E/M", "Which is high risk of management?", ["Prescription drug management", "Over-the-counter advice", "Decision regarding hospitalisation", "Physical therapy referral"], 2, "AMA MDM table examples."),
  q(34, "E/M", "Since 2023, hospital inpatient and observation visits are levelled by:", ["3 key components", "MDM or time", "Time only", "History only"], 1, "2023 CPT E/M changes; observation codes 99217–99220 deleted."),
  q(35, "E/M 2027", "From 1 January 2027 Medicare replaces G2211 with:", ["Modifier 25", "Modifier B1", "G2212", "Modifier 95"], 1, "CY 2027 PFS final rule: MOD1 finalised as modifier B1."),
  q(36, "E/M 2027", "Modifier B1 is paid as:", ["A flat add-on payment of the same amount per visit", "16 percent of the E/M service's total RVUs", "32 percent of the total RVUs for every visit", "Nothing, since B1 is for tracking only"], 1, "B2 (ACO) pays 32 percent."),
  q(37, "E/M 2027", "B1 and B2 may be used with:", ["Any E/M service in any setting, including hospital inpatient care", "Office/outpatient and home or residence E/M visits only", "Skilled nursing facility and nursing facility visits only", "FQHC and rural health clinic visits only, billed on the cost report"], 1, "CY 2027 PFS final rule settings limit."),
  q(38, "E/M 2027", "In 2027, an office visit and a 0-day global procedure the same day by the same practitioner (Medicare):", ["No change from the 2026 payment rules", "Lower-valued services paid 20 percent less", "The visit is not payable on the same day", "The procedure is not payable at all on that day"], 1, "Reduced from the proposed 50 percent."),
  q(39, "E/M", "CPT 99417's first unit for an established patient starts at:", ["40 minutes", "45 minutes", "55 minutes", "69 minutes"], 2, "99215's 40 minutes + a full 15 (AMA guideline)."),
  q(40, "E/M", "Medicare reports prolonged office time with:", ["99417", "G2212", "99358", "99415"], 1, "G2212 counts beyond the maximum required time of the primary code."),
];

export const prepHccEmMock: PracticeSet = {
  slug: "prep-hcc-em-mock",
  title: "Risk Adjustment & E/M Mock Test (Prep Workbook)",
  academy: "healthcare",
  technology: "coding-guidelines",
  level: "Intermediate",
  premiumLabel: true,
  status: "review",
  lastVerified: "2026-12-29",
  sources: [
    { label: "ICD-10-CM Official Guidelines FY 2027 (CDC/NCHS, read 2026-12-29)", url: "https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Publications/ICD10CM/2027/ICD-10-CM-October-1-2026-FY27-Guidelines.pdf" },
    { label: "AMA CPT E/M guideline changes effective 2023 (public PDF, read 2026-12-29)", url: "https://www.ama-assn.org/system/files/2023-e-m-descriptors-guidelines.pdf" },
    { label: "CY 2027 Physician Fee Schedule final rule, 91 FR 70992 (read 2026-12-29)", url: "https://www.federalregister.gov/documents/2026/11/09/2026-22743" },
    { label: "31 U.S.C. 3729 (govinfo, read 2026-12-29)", url: "https://www.govinfo.gov/content/pkg/USCODE-2023-title31/html/USCODE-2023-title31-subtitleIII-chap37-subchapIII-sec3729.htm" },
    { label: "US DOJ press release 2026-01-14 (read 2026-12-29)", url: "https://www.justice.gov/opa/pr/kaiser-permanente-affiliates-pay-556m-resolve-false-claims-act-allegations" },
    { label: "CMS CY 2027 Rate Announcement — needs verification (owner download pending)", url: "https://www.cms.gov/files/document/2027-announcement.pdf" },
  ],
  questions: balanceAnswerPositions(RAW, "prep-hcc-em-mock"),
};
