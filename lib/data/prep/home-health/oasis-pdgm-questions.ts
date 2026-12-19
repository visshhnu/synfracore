// Home Health — "OASIS and PDGM interview questions" (22). Converted from
// docs/source-material/prep-workbooks/home-health/build/content_hh2.py
// (OPQA), 2026-12-19; this file is now the source. See the change notes on
// each edited item (verification.method).
import type { PrepSection } from "../types";
import { authorReviewed, CFR_484_205, CFR_484_230, CFR_484_55, CHECKED, CMS_HAVEN, CMS_HH_PPS, CMS_OASIS, CMS_OASIS_E2_CHANGES, E2_CHECKED, GUIDELINES_FY27, needsCms, sourceChecked } from "./sources";

const REVIEWED = authorReviewed("Review practice; no facts that change.");
const V = { lastChecked: CHECKED };

export const oasisPdgmQuestions: PrepSection = {
  slug: "oasis-pdgm-questions",
  title: "OASIS and PDGM interview questions",
  intro: "Interviewers usually go in this order: **(1)** definitions (what is OASIS, the time points, PDGM); **(2)** item questions (\"What is M1028?\", \"GG vs M1800 scoring?\"); **(3)** consistency (\"OASIS says oxygen – what else do you check?\"); **(4)** a scenario (\"the RN won't change M1860\"). Answer in that order: what it is → how it links to the codes/POC → what you do.",
  items: [
    {
      id: "op01", type: "qa", level: "Basic", tags: ["oasis"],
      title: "What is OASIS and who completes it?",
      answer: "The Outcome and Assessment Information Set: the standard comprehensive assessment for adult skilled home health patients. The assessing clinician completes it: a registered nurse, or a therapist when therapy is the only service ordered. Coders and reviewers read it, check it and send findings; they do not change clinical answers.",
      sources: [CFR_484_55], verification: sourceChecked("Who completes the assessment read against 42 CFR 484.55(b)(2)–(3), 2024 CFR edition."),
    },
    {
      id: "op02", type: "qa", level: "Basic", tags: ["oasis","time-points"],
      title: "Name the OASIS time points.",
      answer: "Start of Care, Resumption of Care, Recertification (days 56–60), Other follow-up, Transfer to an inpatient facility, Death at home and Discharge.",
      sources: [CFR_484_55, CMS_OASIS], verification: sourceChecked("SOC, ROC, recertification (last 5 days of every 60) and discharge read against 42 CFR 484.55; transfer and death at home are OASIS collection points from the CMS manual."),
    },
    {
      id: "op03", type: "qa", level: "Basic", tags: ["oasis","oasis-e2"],
      title: "What is the current OASIS version?",
      answer: "OASIS-E2, effective 1 April 2026.",
      sources: [CMS_OASIS_E2_CHANGES, CMS_HAVEN], volatile: V, verification: sourceChecked(E2_CHECKED),
    },
    {
      id: "op04", type: "qa", level: "Basic", tags: ["oasis","gg","adl"],
      title: "What is the difference between GG and M1800–M1860 scoring?",
      answer: "GG uses 06 (independent) down to 01 (dependent): higher = more independent. M1800–M1860 use 0 = independent and higher numbers = more help: lower = more independent.",
      sources: [CMS_OASIS], volatile: V, verification: needsCms("Scoring directions are from the source workbook (OASIS-E2 item set)."),
    },
    {
      id: "op05", type: "qa", level: "Basic", tags: ["oasis","diagnoses"],
      title: "What is M1028?",
      answer: "Active diagnoses check box: PVD/PAD, diabetes, or none. Must agree with the coded diagnoses.",
      sources: [CMS_OASIS], volatile: V, verification: needsCms("M1028 responses are from the source workbook."),
    },
    {
      id: "op06", type: "qa", level: "Basic", tags: ["oasis","medications"],
      title: "What is N0415?",
      answer: "High-risk drug classes (antipsychotic, anticoagulant, antibiotic, opioid, antiplatelet, hypoglycemic including insulin) with two columns: is taking, and indication noted.",
      sources: [CMS_OASIS], volatile: V, verification: needsCms("N0415 classes and columns are from the source workbook."),
    },
    {
      id: "op07", type: "qa", level: "Intermediate", tags: ["pdgm","oasis"],
      title: "Which OASIS items affect PDGM payment?",
      answer: "The functional items M1800, M1810, M1820, M1830, M1840, M1850, M1860 and M1033 (functional impairment level). The primary and secondary diagnoses (M1021/M1023 and the claim codes) decide the clinical group and comorbidity adjustment.",
      sources: [CMS_HH_PPS], volatile: V, verification: needsCms("The PDGM functional items are from the source workbook (CMS PDGM rule)."),
    },
    {
      id: "op08", type: "qa", level: "Intermediate", tags: ["pdgm","oasis"],
      title: "How does M1033 count in PDGM?",
      answer: "Points are added when four or more of the counted risk responses are marked; responses 8 (exhaustion), 9 (other) and 10 (none) are not counted.",
      sources: [CMS_HH_PPS], volatile: V, verification: needsCms("The M1033 counting rule is from the source workbook (CMS PDGM rule)."),
    },
    {
      id: "op09", type: "qa", level: "Intermediate", tags: ["pdgm"],
      title: "What is PDGM?",
      answer: "Patient-Driven Groupings Model, Medicare's home health payment model since 2020. 30-day periods; five factors: admission source, timing, clinical group, functional impairment level and comorbidity adjustment.",
      sources: [CFR_484_205, CMS_HH_PPS], volatile: V, verification: needsCms("The 30-day unit was read in 42 CFR 484.205(b)(2); the five factors are from the CMS PDGM pages."),
    },
    {
      id: "op10", type: "qa", level: "Intermediate", tags: ["pdgm"],
      title: "What are early and late periods, and community vs institutional?",
      answer: "**Early** = the first 30-day period in a sequence of periods; **late** = every later period. **Institutional** = an acute or post-acute care stay in the 14 days before the period starts (for a late period, only an acute hospital stay counts); otherwise **community**.",
      sources: [CMS_HH_PPS], volatile: V, verification: needsCms("The early/late and admission-source rules, including the late-period acute-only point, are from the CMS PDGM rule."),
    },
    {
      id: "op11", type: "qa", level: "Intermediate", tags: ["pdgm"],
      title: "What is the comorbidity adjustment?",
      answer: "Extra payment based on secondary diagnoses: none, low (one qualifying comorbidity subgroup) or high (two subgroups that interact). The lists are updated each year by CMS.",
      sources: [CMS_HH_PPS], volatile: V, verification: needsCms("Comorbidity adjustment levels are from the CMS PDGM rule."),
    },
    {
      id: "op12", type: "qa", level: "Intermediate", tags: ["pdgm","lupa"],
      title: "What is LUPA?",
      answer: "Low-Utilization Payment Adjustment: if a 30-day period has fewer visits than the threshold for its payment group, the agency is paid per visit instead of the full period amount. The threshold is the 10th percentile of visits for that group, with a minimum of 2 visits (42 CFR 484.230(b)).",
      sources: [CFR_484_230], volatile: V, verification: sourceChecked("Read against 42 CFR 484.230(b), 2024 CFR edition."),
    },
    {
      id: "op13", type: "qa", level: "Intermediate", tags: ["pdgm","primary-diagnosis"],
      title: "What happens if the primary diagnosis is a symptom code?",
      answer: "Most symptom codes are not assigned to a PDGM clinical group, so the claim is returned to the provider. Code the underlying condition or query.",
      sources: [CMS_HH_PPS], volatile: V, verification: needsCms("The not-acceptable-primary rule is from the CMS PDGM grouper lists."),
    },
    {
      id: "op14", type: "qa", level: "Intermediate", tags: ["pdgm"],
      title: "Name the PDGM clinical groups.",
      answer: "Musculoskeletal rehab, neuro rehab, wounds, behavioral health, complex nursing interventions, and MMTA groups (surgical aftercare, cardiac and circulatory, endocrine, gastrointestinal/genitourinary, infectious disease/neoplasms/blood-forming, respiratory, other) – 12 groups in total.",
      sources: [CMS_HH_PPS], volatile: V, verification: needsCms("The 12 clinical groups are from the CMS PDGM rule."),
    },
    {
      id: "op15", type: "qa", level: "Intermediate", tags: ["medications","anticoagulant"],
      title: "OASIS says the patient takes an anticoagulant. What do you check?",
      answer: "That the referral or physician notes document the reason (e.g. atrial fibrillation, DVT), that the condition is coded, Z79.01 if documented and relevant, and that the POC has bleeding precautions.",
      sources: [GUIDELINES_FY27], verification: sourceChecked("Z79 use read against guideline I.C.21.c.3 (FY 2027)."),
    },
    {
      id: "op16", type: "qa", level: "Intermediate", tags: ["oxygen","poc"],
      title: "O0110 shows oxygen. What should you see elsewhere?",
      answer: "Z99.81 dependence on supplemental oxygen, a respiratory diagnosis that explains it, oxygen in POC Locator 14 (DME) and an order with flow rate in Locator 21, plus oxygen safety in Locator 15.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "op17", type: "qa", level: "Advanced", tags: ["oasis","review"],
      title: "Can a coder change OASIS answers?",
      answer: "No. The coder reports the inconsistency with evidence; the assessing clinician reviews and corrects the assessment through the agency's correction process.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "op18", type: "qa", level: "Advanced", tags: ["documentation"],
      title: "Can you code dementia from a low BIMS score or depression from PHQ-9?",
      answer: "No. Assessment scores support the clinical picture but are not diagnoses. Code only what a physician or allowed practitioner documents; otherwise query.",
      sources: [GUIDELINES_FY27], verification: sourceChecked("Read against guideline I.B.14 (FY 2027): the diagnosis must be documented by the patient's provider."),
    },
    {
      id: "op19", type: "qa", level: "Advanced", tags: ["oasis","review"],
      title: "How do you check OASIS consistency quickly?",
      answer: "Use a fixed order: diagnoses vs M1028 → medicines vs N0415 and Z79 codes → O0110 vs status codes and POC → K0520 vs diet and dysphagia → skin items vs wound codes → M1800–M1860 vs GG vs therapy notes → M1033 vs history and med count → SDOH items.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "op20", type: "qa", level: "Advanced", tags: ["oasis","oasis-e2"],
      title: "What changed in OASIS-E2?",
      answer: "A1255 Transportation replaced A1250; hearing, vision and language added at ROC; A0810 Sex replaced M0069 Gender at SOC; O0350 COVID-19 vaccination removed; J1900 falls responses updated.",
      sources: [CMS_OASIS_E2_CHANGES, CMS_OASIS], volatile: V, verification: needsCms(`${E2_CHECKED} The other changes are from the source workbook.`),
    },
    {
      id: "op21", type: "qa", level: "Scenario", tags: ["oasis","review","scenario"],
      title: "The RN refuses to change M1860 after your finding. What do you do?",
      answer: "Re-check your evidence; if the PT note clearly conflicts, escalate through the agency process (QA lead / clinical manager) with the documents. Never change it yourself.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "op22", type: "qa", level: "Scenario", tags: ["oasis","review","scenario"],
      title: "Explain your OASIS review process in an interview.",
      answer: "\"I read the referral, discharge summary and visit notes first, code the chart, then review OASIS in a fixed order – diagnoses and M1028, meds and N0415, special treatments, nutrition, wounds, ADLs against GG and therapy notes, M1033 and SDOH items. I write each finding with the item, what it shows, what the notes say and the question for the clinician.\"",
      sources: [], verification: REVIEWED,
    },
  ],
};
