// Home Health prep workbook — glossary (6 groups, 55 terms).
// Converted once from docs/source-material/prep-workbooks/home-health/build/
// content_hh3.py (GLOSSARY); this file is now the source. Changes from the
// source, 2026-12-18:
// - "MD / DO / NP / PA": who may certify, per 42 CFR 424.22(a)(1) (adds the
//   clinical nurse specialist and certified nurse-midwife the rule lists).
// - "F2F": "within 30 days after" wording kept; matches 424.22(a)(1)(v).
// Healthcare review edits, 2026-12-18: "signed by the doctor or allowed
// practitioner" (POC), RN "usually" (therapy-only cases), QD and HS marked
// error-prone abbreviations (never write them).
// Owner review, 2026-12-18: HS now follows ISMP 2024 (write "at bedtime" or
// QHS/qhs); medicines group source-checked against the ISMP 2024 list.
// Phase 2 owner review, 2026-12-19: the OASIS-E2 term is source-checked against the
// CMS OASIS-E2 change table, so the Documents group is now source-checked.
import type { PrepSection } from "../types";
import { CMS_OASIS_E2_CHANGES } from "./sources";

const GOVINFO_424_22 = { label: "42 CFR 424.22 (govinfo, 2024 CFR edition)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol3/xhtml/CFR-2024-title42-vol3-sec424-22.html" };
const CMS_HH = { label: "CMS Home Health PPS", url: "https://www.cms.gov/medicare/payment/prospective-payment-systems/home-health" };

const ISMP_2024_LIST = { label: "ISMP List of Error-Prone Abbreviations, Symbols, and Dose Designations (2024)", url: "https://online.ecri.org/hubfs/ISMP/Resources/ISMP_ErrorProneAbbreviation_List.pdf" };
const ISMP_2024_UPDATE = { label: "ISMP updates its List of Error-Prone Abbreviations (2024 update note)", url: "https://home.ecri.org/blogs/ismp-news/ismp-updates-list-of-error-prone-abbreviations-symbols-and-dose-designations" };

const REVIEWED = { status: "author-reviewed", method: "Plain abbreviations, reviewed by the author; no changing facts.", checkedOn: "2026-12-18" } as const;

export const glossary: PrepSection = {
  slug: "glossary",
  title: "Glossary",
  intro: "Short forms you will meet in referral packets, OASIS and the plan of care. Cover the meaning and test yourself, one group at a time.",
  items: [
    {
      id: "gl-people", type: "glossary", level: "Basic", tags: ["people"],
      title: "People",
      terms: [
        { term: "RN", meaning: "Registered Nurse – usually does the OASIS at start of care (a therapist may do it in therapy-only cases)" },
        { term: "LPN / LVN", meaning: "Licensed practical / vocational nurse" },
        { term: "PT / OT / SLP", meaning: "Physical / occupational / speech therapist" },
        { term: "MSW", meaning: "Medical social worker" },
        { term: "HHA", meaning: "Home health aide (also: home health agency – check the context)" },
        { term: "MD / DO / NP / PA", meaning: "Physicians (MD, DO) and allowed practitioners (nurse practitioner, physician assistant; the rule also lists the clinical nurse specialist and certified nurse-midwife) who can certify and order home health" },
      ],
      sources: [GOVINFO_424_22],
      volatile: { lastChecked: "2026-12-18" },
      verification: { status: "source-checked", method: "Who may certify read against 42 CFR 424.22(a)(1), 2024 annual CFR edition on govinfo. Later amendments not checked.", checkedOn: "2026-12-18" },
    },
    {
      id: "gl-documents", type: "glossary", level: "Basic", tags: ["documents"],
      title: "Documents",
      terms: [
        { term: "H&P", meaning: "History and Physical – doctor's admission note" },
        { term: "DC summary", meaning: "Discharge summary – what happened in hospital and the plan after" },
        { term: "Referral packet", meaning: "All papers sent to the agency to start care" },
        { term: "F2F", meaning: "Face-to-face encounter note – the doctor or allowed practitioner saw the patient for the reason for home health (no more than 90 days before or within 30 days after the start of care)" },
        { term: "POC / CMS-485", meaning: "Plan of Care – plan signed by the doctor or allowed practitioner" },
        { term: "OASIS", meaning: "Standard assessment form, now OASIS-E2" },
        { term: "MRN", meaning: "Medical record number" },
      ],
      sources: [GOVINFO_424_22, CMS_OASIS_E2_CHANGES],
      volatile: { lastChecked: "2026-12-19" },
      verification: { status: "source-checked", method: "F2F timing read against 42 CFR 424.22(a)(1)(v) (2024 CFR edition) on 2026-12-18. OASIS-E2 (effective 1 April 2026) checked against the CMS OASIS-E2 change table on 2026-12-19 (owner review).", checkedOn: "2026-12-19" },
    },
    {
      id: "gl-process", type: "glossary", level: "Basic", tags: ["process", "pdgm"],
      title: "Home health process",
      terms: [
        { term: "SOC", meaning: "Start of care" },
        { term: "ROC", meaning: "Resumption of care – after a hospital stay" },
        { term: "Recert", meaning: "Recertification – next 60-day period" },
        { term: "DC", meaning: "Discharge (also \"discontinue\" for medicines)" },
        { term: "CoP", meaning: "Conditions of Participation – the federal home health rules (42 CFR Part 484)" },
        { term: "PDGM", meaning: "Patient-Driven Groupings Model – 30-day payment method" },
        { term: "LUPA", meaning: "Low-utilization payment adjustment – too few visits, paid per visit" },
        { term: "HIPPS code", meaning: "Payment code on the home health claim, built from PDGM factors" },
        { term: "NOA", meaning: "Notice of Admission – agency tells Medicare a period has started" },
        { term: "RTP", meaning: "Return to provider – claim sent back with an error" },
        { term: "ADR", meaning: "Additional documentation request from the payer" },
        { term: "QA", meaning: "Quality assurance – audit of your coding" },
      ],
      sources: [CMS_HH],
      volatile: { lastChecked: "2026-12-18" },
      verification: { status: "needs-verification", method: "PDGM, LUPA, HIPPS and NOA definitions not confirmed: the CMS page could not be read on 2026-12-18.", checkedOn: "2026-12-18" },
    },
    {
      id: "gl-medicines", type: "glossary", level: "Basic", tags: ["medicines"],
      title: "Medicine abbreviations",
      terms: [
        { term: "BID / TID / QID", meaning: "Twice / three times / four times a day" },
        { term: "Daily / QD", meaning: "Once a day. QD is an error-prone abbreviation – seen in older records, never write it (write \"daily\")" },
        { term: "HS", meaning: "At bedtime. Error-prone: HS can be read as half-strength. Write 'at bedtime' or QHS/qhs (ISMP 2024)." },
        { term: "PRN", meaning: "As needed" },
        { term: "PO", meaning: "By mouth" },
        { term: "SQ / SC, IM, IV", meaning: "Under the skin, into muscle, into vein" },
        { term: "NKDA", meaning: "No known drug allergies" },
      ],
      sources: [ISMP_2024_LIST, ISMP_2024_UPDATE],
      verification: { status: "source-checked", method: "ISMP 2024 list (text read 2026-12-18): Q.D./QD/q.d./qd row says \"Use daily\" and marks it as on The Joint Commission's \"Do Not Use\" list; the Qhs and Qn rows say \"Use QHS or qhs for bedtime\". ISMP 2024 update note (2024-04-18): do not use HS to mean at bedtime, use QHS or qhs. The half-strength misreading comes from the 2003 ISMP edition; neither 2024 source states it. The Joint Commission PDF itself returned 403 and was not read.", checkedOn: "2026-12-18" },
    },
    {
      id: "gl-conditions", type: "glossary", level: "Basic", tags: ["conditions"],
      title: "Common conditions",
      terms: [
        { term: "HTN", meaning: "Hypertension" },
        { term: "DM / T2DM", meaning: "Diabetes / type 2 diabetes" },
        { term: "CHF / HF", meaning: "Congestive heart failure; HFrEF = reduced EF (systolic), HFpEF = preserved EF (diastolic)" },
        { term: "EF", meaning: "Ejection fraction – heart pumping %; never code from the number alone" },
        { term: "CKD / ESRD", meaning: "Chronic kidney disease / end-stage renal disease" },
        { term: "COPD", meaning: "Chronic obstructive pulmonary disease" },
        { term: "CVA / TIA", meaning: "Stroke / mini-stroke" },
        { term: "CAD / MI", meaning: "Coronary artery disease / heart attack" },
        { term: "AFib", meaning: "Atrial fibrillation – often why a patient is on a blood thinner" },
        { term: "DVT / PE", meaning: "Clot in leg vein / clot in lung" },
        { term: "UTI", meaning: "Urinary tract infection" },
        { term: "PVD / PAD", meaning: "Peripheral vascular / arterial disease (M1028)" },
        { term: "OA / RA", meaning: "Osteoarthritis / rheumatoid arthritis" },
        { term: "GERD", meaning: "Acid reflux" },
      ],
      sources: [], verification: REVIEWED,
    },
    {
      id: "gl-surgery-mobility", type: "glossary", level: "Basic", tags: ["surgery", "mobility"],
      title: "Surgery and mobility",
      terms: [
        { term: "s/p", meaning: "Status post – after (e.g. s/p TKA)" },
        { term: "ORIF", meaning: "Open reduction internal fixation – fracture fixed with plates/screws" },
        { term: "TKA / THA", meaning: "Total knee / total hip replacement (arthroplasty)" },
        { term: "BKA / AKA", meaning: "Below / above knee amputation" },
        { term: "ADL / IADL", meaning: "Daily living tasks (bathing, dressing) / household tasks (cooking, money)" },
        { term: "FWW", meaning: "Front-wheeled walker" },
        { term: "CGA / SBA", meaning: "Contact guard assist / standby assist" },
        { term: "WBAT / NWB", meaning: "Weight bearing as tolerated / non-weight bearing" },
        { term: "h/o, c/o", meaning: "History of, complains of" },
      ],
      sources: [], verification: REVIEWED,
    },
  ],
};
