// Home Health prep workbook — "Your doubts answered" (9 items, all Basic).
// Converted once from docs/source-material/prep-workbooks/home-health/build/
// content_hh3.py (DOUBTS); this file is now the source. Changes from the
// source, 2026-12-18:
// - db03: resumption of care tightened to what 42 CFR 484.55(d)(2) says (a
//   hospital stay of 24 hours or more, or the ordered resumption date).
// - db05/db06 (healthcare review, 2026-12-18): "signed by the doctor or
//   allowed practitioner", not "doctor-signed".
// - db04: the OASIS item list is checked against SDOH_ITEM_CODE in
//   lib/emr-practice/sdohRules.ts by check:prep, so it can't drift from EMR v3.
import type { PrepSection } from "../types";

const ECFR_484_55 = { label: "42 CFR 484.55 (govinfo, 2024 CFR edition)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol5/xhtml/CFR-2024-title42-vol5-sec484-55.html" };
const ECFR_484_60 = { label: "42 CFR 484.60 (govinfo, 2024 CFR edition)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol5/xhtml/CFR-2024-title42-vol5-sec484-60.html" };
const CDC_ICD = { label: "ICD-10-CM FY 2027 files (CDC/NCHS)", url: "https://www.cdc.gov/nchs/icd/icd-10-cm/files.html" };
const CMS_HH = { label: "CMS Home Health PPS", url: "https://www.cms.gov/medicare/payment/prospective-payment-systems/home-health" };
const CMS_OASIS = { label: "CMS OASIS data sets", url: "https://www.cms.gov/medicare/quality/home-health/oasis-data-sets" };

const REVIEWED = { status: "author-reviewed", method: "Plain definition, reviewed by the author; no changing facts.", checkedOn: "2026-12-18" } as const;
const NOT_REACHED = (what: string) => ({
  status: "needs-verification",
  method: `${what} The CMS page could not be read on 2026-12-18 (blocked to automated fetch); recheck against the current CMS source.`,
  checkedOn: "2026-12-18",
}) as const;

export const doubts: PrepSection = {
  slug: "doubts",
  title: "Your doubts answered",
  intro: "The questions new home health coders ask most. Try to answer each one aloud before you open it.",
  items: [
    {
      id: "db01", type: "qa", level: "Basic", tags: ["documents"],
      title: "What is H&P?",
      answer: "**History and Physical**: the doctor's first full note when a patient is admitted. It covers why they came (history), past illnesses, medicines and the doctor's examination findings. In home health we read the hospital H&P from the referral packet to find diagnoses.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "db02", type: "qa", level: "Basic", tags: ["people"],
      title: "What does RN mean?",
      answer: "**Registered Nurse** (not \"running notes\"). In home health the RN usually does the start-of-care visit and fills in the OASIS. Other clinicians: **LPN/LVN** licensed practical/vocational nurse, **PT** physical therapist, **OT** occupational therapist, **SLP** speech-language pathologist, **MSW** medical social worker, **HHA** home health aide.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "db03", type: "qa", level: "Basic", tags: ["rules", "oasis"],
      title: "Do I need to memorise \"42 CFR 484.55\"?",
      answer: "**No. Remember the rules, not the number.** 42 CFR is the US federal rule book; Part 484 holds the home health rules, called the Conditions of Participation (CoPs). What to remember:\n\n- Start-of-care assessment: within **5 calendar days** after the start of care.\n- Resumption of care: within **48 hours** of the patient coming home from a hospital stay of 24 hours or more (or on the date the doctor or allowed practitioner ordered).\n- Recertification: in the **last 5 days of every 60** (days 56–60).\n\nIf an interviewer asks \"which rule?\", it's a bonus to say: \"484.55 is the assessment rule and 484.60 is the plan of care rule.\"",
      sources: [ECFR_484_55, ECFR_484_60],
      volatile: { lastChecked: "2026-12-18" },
      verification: { status: "source-checked", method: "Read against 42 CFR 484.55(b)(1), (d)(1), (d)(2) and the 484.60 title in the 2024 annual CFR edition on govinfo. Later amendments not checked.", checkedOn: "2026-12-18" },
    },
    {
      id: "db04", type: "qa", level: "Basic", tags: ["sdoh", "oasis"],
      title: "Are SDOH items only in Section A? What about the B items?",
      answer: "No. SDOH questions are spread across sections: **A1255** transportation (Section A), **B1300** health literacy (Section B), **D0700** social isolation (Section D) and **M1100** living situation (Section M). Coders who mention \"B\" items are right: B1300 is in Section B.\n\nRemember: the letters (A, B, D, M) are **OASIS sections**. The matching **ICD-10-CM SDOH codes all start with Z** (Z55–Z65). An OASIS answer is a screen, not a code: the code follows what the record documents.",
      sources: [CDC_ICD],
      verification: { status: "code-list-checked", method: "Item list checked against SDOH_ITEM_CODE (lib/emr-practice/sdohRules.ts) and Z55/Z65 against the FY 2027 category file by check:prep.", checkedOn: "2026-12-18" },
    },
    {
      id: "db05", type: "qa", level: "Basic", tags: ["documents", "poc"],
      title: "What is CMS-485?",
      answer: "The **Home Health Certification and Plan of Care** form from CMS (the US government's Medicare agency). Simple version: the plan, signed by the doctor or allowed practitioner, that says **what is wrong** (diagnoses), **what we will do** (nurse/therapy visits, how often, how long), **what the patient takes and uses** (medicines, equipment), **how to keep them safe**, and **the goals**. The doctor or allowed practitioner signs it to certify the patient needs home health. Reviewers check that it matches the OASIS and the referral.",
      sources: [CMS_HH],
      volatile: { lastChecked: "2026-12-18" },
      verification: NOT_REACHED("Whether agencies must still use the CMS-485 form itself, or only a plan of care with the same contents, is not confirmed."),
    },
    {
      id: "db06", type: "qa", level: "Basic", tags: ["oasis", "poc"],
      title: "What is the difference between OASIS and the POC (485)?",
      answer: "**OASIS** = the nurse's or therapist's **assessment** (what the patient is like today). **POC / 485** = the **plan** signed by the doctor or allowed practitioner (what we will do about it). Diagnoses, medicines, equipment and diet must agree between the two.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "db07", type: "qa", level: "Basic", tags: ["pdgm", "payment"],
      title: "What is PDGM in one line?",
      answer: "Medicare's home health **payment** method: every 30 days the agency is paid based on the primary diagnosis group, how much help the patient needs (OASIS functional items), other diagnoses, where the patient came from, and whether it's an early or late period.",
      sources: [CMS_HH],
      volatile: { lastChecked: "2026-12-18" },
      verification: NOT_REACHED("PDGM factors as taught in the source material."),
    },
    {
      id: "db08", type: "qa", level: "Basic", tags: ["query"],
      title: "What is a \"query\"?",
      answer: "A written question to the nurse or doctor when the documentation is unclear or conflicting. It shows the facts and asks them to clarify. It must not suggest the answer or mention payment.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "db09", type: "qa", level: "Basic", tags: ["oasis", "coding"],
      title: "What is \"focus of care\"?",
      answer: "The main reason the patient is getting home health right now. It decides the **primary diagnosis** (OASIS item M1021), which can be different from the hospital's main diagnosis.",
      sources: [CMS_OASIS], verification: REVIEWED,
    },
  ],
};
