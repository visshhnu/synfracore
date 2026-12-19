// Home Health — "Interview questions" (22: Basic → Advanced → Scenario).
// Converted from docs/source-material/prep-workbooks/home-health/build/
// content_hh.py (QA), 2026-12-19; this file is now the source. Generic only:
// the sample answers use fictional companies and [your …] placeholders.
import type { PrepSection } from "../types";
import { authorReviewed, CFR_424_22, CFR_484_205, CFR_484_230, CFR_484_55, CHECKED, CMS_HH_PPS, CMS_OASIS, CMS_OASIS_E2_CHANGES, E2_CHECKED, GUIDELINES_FY27, needsCms, sourceChecked } from "./sources";

const REVIEWED = authorReviewed("Interview practice; no facts that change.");
const V = { lastChecked: CHECKED };

export const interviewQuestions: PrepSection = {
  slug: "interview-questions",
  title: "Interview questions",
  intro: "Basic → advanced → scenario. **A typical home health coding interview in India:** (1) a coding test of 5–10 charts or MCQs (ICD-10-CM, OASIS, PDGM); (2) technical questions on sequencing, OASIS items and the 485; (3) a review exercise: find the errors in an OASIS or POC; (4) HR: CTC, notice period, US shift. Practise charts C08 and C10 until you can do each in 10 minutes.",
  items: [
    {
      id: "iv01", type: "qa", level: "Basic", tags: ["basics"],
      title: "What is home health coding and how is it different from inpatient coding?",
      answer: "Home health coding assigns ICD-10-CM diagnosis codes for patients receiving skilled care at home under a home health plan of care. The differences: the primary diagnosis is the **focus of care** for home health (not the hospital's principal diagnosis); uncertain diagnoses (\"probable\", \"rule out\") are **not** coded, because the \"code it as if it exists\" rule applies only to inpatient hospital admissions (II.H); there are no ICD-10-PCS procedure codes; the codes must agree with the OASIS and the POC; and the codes drive PDGM payment.",
      sources: [GUIDELINES_FY27], verification: sourceChecked("Uncertain-diagnosis rule read against guidelines II.H, III.C and IV.H (FY 2027). The focus-of-care wording is from the OASIS manual (CMS, not re-read)."),
    },
    {
      id: "iv02", type: "qa", level: "Basic", tags: ["oasis","time-points"],
      title: "What is OASIS and when is it collected?",
      answer: "The Outcome and Assessment Information Set: the standard assessment for adult skilled home health patients. Time points: SOC, ROC, recertification (days 56–60), other follow-up, transfer, death at home and discharge. Current version: OASIS-E2, effective 1 April 2026.",
      sources: [CFR_484_55, CMS_OASIS], volatile: V, verification: needsCms("The time points were read against 42 CFR 484.55; OASIS-E2 and its date are from the source workbook."),
    },
    {
      id: "iv03", type: "qa", level: "Basic", tags: ["oasis","diagnoses"],
      title: "What are M1021, M1023 and M1028?",
      answer: "M1021 = primary diagnosis; M1023 = other diagnoses (up to five in OASIS); M1028 = active diagnoses check boxes (PVD/PAD, diabetes, none). The codes must match the coding and the POC.",
      sources: [CMS_OASIS], volatile: V, verification: needsCms("Item definitions are from the source workbook (OASIS-E2 item set)."),
    },
    {
      id: "iv04", type: "qa", level: "Basic", tags: ["pdgm","oasis","adl"],
      title: "Which OASIS items affect PDGM functional level?",
      answer: "M1800 grooming, M1810 dress upper body, M1820 dress lower body, M1830 bathing, M1840 toilet transferring, M1850 transferring, M1860 ambulation and M1033 risk of hospitalization. GG items are quality items, not part of the PDGM functional score.",
      sources: [CMS_HH_PPS], volatile: V, verification: needsCms("The PDGM functional items are from the source workbook (CMS PDGM rule)."),
    },
    {
      id: "iv05", type: "qa", level: "Basic", tags: ["poc","cms-485"],
      title: "What is the CMS-485?",
      answer: "The Home Health Certification and Plan of Care form: patient and agency details, certification period, medications, diagnoses, DME, safety, nutrition, allergies, functional limitations, activities permitted, mental status, prognosis, orders, goals, and the signature of the doctor or allowed practitioner.",
      sources: [CMS_OASIS], volatile: V, verification: needsCms("Form contents are from the source workbook (CMS-485)."),
    },
    {
      id: "iv06", type: "qa", level: "Basic", tags: ["primary-diagnosis"],
      title: "How do you decide the primary diagnosis in home health?",
      answer: "The condition chiefly responsible for the home health services in the current plan of care (focus of care), supported by documentation and acceptable as a PDGM primary. It may differ from the hospital's principal diagnosis.",
      sources: [CMS_OASIS], verification: needsCms("The focus-of-care wording is from the OASIS-E2 Guidance Manual (M1021)."),
    },
    {
      id: "iv07", type: "qa", level: "Intermediate", tags: ["aftercare","injury"],
      title: "Why can't you use Z47.89 for a hip fracture after surgery?",
      answer: "Aftercare Z codes are not used for injuries. Aftercare of an injury uses the injury code with 7th character D (subsequent encounter for routine healing), e.g. S72.031D, plus Z96.641 if the hip was replaced.",
      sources: [GUIDELINES_FY27], verification: sourceChecked("Read against guidelines I.C.19.a and I.C.21.c.7 (FY 2027)."),
    },
    {
      id: "iv08", type: "qa", level: "Intermediate", tags: ["hypertension","ckd"],
      title: "A patient has hypertension, heart failure and CKD stage 4. How do you code it?",
      answer: "I13.0 (hypertensive heart and CKD with heart failure and stage 1–4 CKD) + I50.- for the HF type + N18.4. The relationship is presumed unless the provider documents another cause.",
      sources: [GUIDELINES_FY27], verification: sourceChecked("Read against guideline I.C.9.a.3 (FY 2027) and the I13.0 tabular notes."),
    },
    {
      id: "iv09", type: "qa", level: "Intermediate", tags: ["diabetes","z79"],
      title: "Diabetic patient on insulin and metformin – which Z codes?",
      answer: "Both Z79.4 (insulin) and Z79.84 (oral hypoglycemic). Only insulin → Z79.4; only oral → Z79.84. But no Z79.4 if insulin is given only temporarily to bring a type 2 patient's blood sugar under control during an encounter.",
      sources: [GUIDELINES_FY27], verification: sourceChecked("Read against guideline I.C.4.a.3 (FY 2027)."),
    },
    {
      id: "iv10", type: "qa", level: "Intermediate", tags: ["wounds","pressure-ulcer"],
      title: "Can you code a pressure ulcer as a diabetic ulcer?",
      answer: "No. Pressure ulcers are coded with L89.- by site and stage. Diabetic ulcers (E11.621/E11.622 + an L97/L98 code for the site) are a different condition: E11.622's \"use additional code\" note points to L97/L98, not L89.",
      sources: [GUIDELINES_FY27], verification: sourceChecked("Read against the FY 2027 tabular notes for E11.621/E11.622 and guideline I.C.12.a."),
    },
    {
      id: "iv11", type: "qa", level: "Intermediate", tags: ["oasis","review","adl"],
      title: "The OASIS says the patient walks independently, but the PT note says walker with assistance. What do you do?",
      answer: "Don't change the OASIS. Send a finding to the assessing clinician: item, what it shows, what the PT note says, and a request to review. M1860 affects the PDGM functional score, so it matters for payment and compliance.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "iv12", type: "qa", level: "Intermediate", tags: ["query"],
      title: "What is a compliant physician query?",
      answer: "A written question that presents the clinical facts from the record, is not leading, doesn't mention payment, and lets the provider choose any answer – multiple choice must include clinically reasonable options plus 'other' and 'unable to determine'.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "iv13", type: "qa", level: "Intermediate", tags: ["sdoh"],
      title: "What are SDOH Z codes and where can they come from?",
      answer: "Z55–Z65 codes for social determinants of health, e.g. Z55.6 problems related to health literacy, Z59.82 transportation insecurity, Z60.2 problems related to living alone (only with a documented risk or unmet need for help at home). They may be based on documentation by clinicians other than the provider, and on the patient's self-report when a clinician or provider signs it off (I.B.14, I.C.21.c.17). An OASIS answer is a screen; the code follows what the record documents.",
      sources: [GUIDELINES_FY27], verification: sourceChecked("Read against guidelines I.B.14 and I.C.21.c.17 (FY 2027); the same rule as lib/emr-practice/sdohRules.ts."),
    },
    {
      id: "iv14", type: "qa", level: "Intermediate", tags: ["oasis","oasis-e2"],
      title: "What changed in OASIS-E2?",
      answer: "A1255 Transportation replaced A1250; hearing, vision and language items added at ROC; A0810 Sex replaced M0069 Gender at SOC; O0350 COVID-19 vaccination removed; J1900 falls responses updated.",
      sources: [CMS_OASIS_E2_CHANGES, CMS_OASIS], volatile: V, verification: needsCms(`${E2_CHECKED} The other changes are from the source workbook.`),
    },
    {
      id: "iv15", type: "qa", level: "Advanced", tags: ["pdgm","primary-diagnosis"],
      title: "What makes a code unacceptable as a PDGM primary diagnosis?",
      answer: "Codes CMS has not assigned to a clinical group – most symptom (R) codes, manifestation codes, many Z codes and some non-specific codes. The claim is returned to the provider, so the coder must pick a supported, specific primary or query.",
      sources: [CMS_HH_PPS], volatile: V, verification: needsCms("The not-acceptable-primary rule is from the CMS PDGM grouper lists."),
    },
    {
      id: "iv16", type: "qa", level: "Advanced", tags: ["pdgm"],
      title: "How is PDGM payment built?",
      answer: "30-day period; admission source (community/institutional), timing (early/late), clinical group from the primary diagnosis, functional impairment level from OASIS functional items, and comorbidity adjustment from secondary diagnoses. LUPA applies if visits fall below the threshold.",
      sources: [CFR_484_205, CFR_484_230, CMS_HH_PPS], volatile: V, verification: needsCms("The 30-day unit (484.205(b)(2)) and LUPA (484.230(b)) were read on govinfo; the case-mix factors are from the CMS PDGM pages."),
    },
    {
      id: "iv17", type: "qa", level: "Advanced", tags: ["f2f","certification"],
      title: "What are the face-to-face and certification-period rules?",
      answer: "The F2F encounter is no more than 90 days before or within 30 days after the SOC, related to the primary reason for home care, by an allowed doctor or practitioner. The certification period is 60 days from the SOC; the recertification assessment is in days 56–60.",
      sources: [CFR_424_22, CFR_484_55], verification: sourceChecked("Read against 42 CFR 424.22(a)(1)(v) and 484.55(d)(1), 2024 CFR edition."),
    },
    {
      id: "iv18", type: "qa", level: "Advanced", tags: ["productivity","accuracy"],
      title: "How do you keep 95%+ accuracy at good productivity?",
      answer: "Read the whole referral first; use a checklist per chart type; check the Index then the Tabular every time; keep a personal error log from QA returns; use encoder edits; query early instead of guessing; review OASIS/POC consistency at the end.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "iv19", type: "qa", level: "Scenario", tags: ["qa","scenario"],
      title: "QA returned your chart saying primary diagnosis is wrong, but you think you are right. What do you do?",
      answer: "Re-read the documentation and the guideline. If you are still right, reply respectfully with the documentation and the guideline section. If QA is right, correct it and add the point to your error log. Never argue without references.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "iv20", type: "qa", level: "Scenario", tags: ["hr","scenario"],
      title: "Tell me about yourself (example for a 3-year home health coder).",
      answer: "Sample candidate (fictional): 3 years in US home health coding at two fictional SynfraCore companies.\n\n\"I'm a certified home health coder with about 3 years of experience in US home health coding. At SynfraCore Coding Services Pvt Ltd I code home health charts, review OASIS and Plans of Care, assign SDOH Z codes and handle QA returns and queries. Before that, at SynfraCore Health Partners Pvt Ltd, I coded from referral packets, discharge summaries and H&Ps. I'm strong in sequencing by focus of care and in OASIS–POC consistency.\" Adapt it: name + experience → companies → coding/OASIS/POC/SDOH → certification → notice period and goal.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "iv21", type: "qa", level: "Scenario", tags: ["hr","scenario"],
      title: "Why did you leave / why the gap?",
      answer: "Answer briefly and honestly (project ended, certification, family reason), then move to what you did to stay current (e.g. [your certification and month/year], OASIS-E2 updates).",
      sources: [], verification: REVIEWED,
    },
    {
      id: "iv22", type: "qa", level: "Scenario", tags: ["hr","scenario"],
      title: "HR questions to prepare",
      answer: "Current CTC [your current CTC], take-home [your take-home] and expected CTC [your expected CTC], with a reason; notice period [your notice period]; night shift / US shift comfort; productivity and accuracy targets you met; which EMR/encoder you used; willingness to take a coding test.",
      sources: [], verification: REVIEWED,
    },
  ],
};
