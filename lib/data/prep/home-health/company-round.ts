// Home Health — "Company round basics" (RCM, ICD vs CPT vs HCPCS, payers,
// modifiers, denials) + the short-forms table the Phase 2 spec adds
// ("HIPPS = payment code, HIPAA = privacy law"). Converted from
// docs/source-material/prep-workbooks/home-health/build/content_hh3.py
// (COMPANY), 2026-12-19; this file is now the source.
import type { PrepSection } from "../types";
import { authorReviewed, CMS_HH_PPS, needsCms } from "./sources";

export const companyRound: PrepSection = {
  slug: "company-round",
  title: "Company round basics (RCM, CPT, modifiers)",
  intro: "If the company also does billing or other specialties, these basics may come up. Keep the answers short.",
  items: [
    {
      id: "company-basics", type: "note", level: "Basic", tags: ["rcm", "billing", "cpt", "modifiers"],
      title: "RCM, code sets, payers, modifiers and denials",
      body: [
        {
          table: {
            columns: ["Topic", "What to say"],
            rows: [
              ["RCM (revenue cycle management)", "The steps to get paid: patient registration and insurance check → coding → charge entry → claim submission → payment posting → denial management → AR (accounts receivable) follow-up."],
              ["ICD-10-CM vs CPT vs HCPCS", "ICD-10-CM = **why** (the diagnosis). CPT = **what was done** by doctors and outpatient services (procedure codes). HCPCS Level II = supplies, equipment, some drugs and services."],
              ["How home health bills", "On the institutional claim (UB-04 / 837I) with ICD-10-CM codes and a **HIPPS** code from PDGM. Home health coders don't assign CPT codes for the claim."],
              ["Medicare / Medicaid / commercial", "Medicare: federal, mainly people aged 65+ or disabled. Medicaid: state and federal, for low income. Commercial: private insurance."],
              ["Common modifiers", "-26 professional component and -TC technical component (radiology reading vs machine) · -LT / -RT left / right · -50 bilateral · -25 separate significant E/M service on the same day · -59 distinct procedure · -76 / -77 repeat procedure by the same / another physician."],
              ["Denial", "The payer refuses a claim (missing information, wrong code, no authorization, not medically necessary). Fix the cause, then resubmit or appeal."],
            ],
          },
        },
      ],
      sources: [CMS_HH_PPS],
      verification: needsCms("General RCM basics from the source workbook. The home health claim format (UB-04/837I with a HIPPS code) is from the CMS billing manuals, not re-read."),
    },
    {
      id: "short-forms", type: "note", level: "Basic", tags: ["short-forms", "glossary"],
      title: "Short forms you will hear in the company round",
      body: [
        {
          table: {
            columns: ["Short form", "Full form", "In one line"],
            rows: [
              ["RCM", "Revenue cycle management", "Every step from registration to payment"],
              ["PDGM", "Patient-Driven Groupings Model", "Medicare's 30-day home health payment model"],
              ["HIPPS", "Health Insurance Prospective Payment System (code)", "The **payment code** on the home health claim"],
              ["HIPAA", "Health Insurance Portability and Accountability Act", "The US **privacy law** for patient information"],
              ["ICD-10-CM", "The US diagnosis code set: International Classification of Diseases, 10th Revision, Clinical Modification", "The codes for *why* the patient is treated"],
              ["CPT", "Current Procedural Terminology", "Procedure codes for doctors and outpatient services (the \"what\")"],
              ["HCPCS", "Healthcare Common Procedure Coding System", "Level II codes for supplies, equipment, some drugs and services"],
              ["CMS", "Centers for Medicare & Medicaid Services", "The US agency that runs Medicare"],
              ["OASIS", "Outcome and Assessment Information Set", "The home health assessment"],
              ["POC", "Plan of care", "The CMS-485 plan, signed by the doctor or allowed practitioner"],
              ["LUPA", "Low-utilization payment adjustment", "Too few visits → paid per visit"],
              ["SDOH", "Social determinants of health", "Life outside the body that affects health (Z55–Z65)"],
              ["AR", "Accounts receivable", "Money still owed; AR follow-up chases it"],
              ["EMR", "Electronic medical record", "The software the chart lives in"],
              ["QA", "Quality assurance", "The audit of your coding"],
              ["F2F", "Face-to-face encounter", "The visit that supports home health certification"],
              ["NOA", "Notice of Admission", "The agency tells Medicare a period has started"],
              ["RTP", "Return to provider", "A claim sent back with an error"],
              ["ADR", "Additional documentation request", "The payer asks for records"],
              ["CoP", "Conditions of Participation", "The federal home health rules (42 CFR Part 484)"],
            ],
          },
        },
        { md: "**Don't mix them up:** HIPPS = payment code, HIPAA = privacy law." },
      ],
      sources: [],
      verification: authorReviewed("Expansions of standard short forms; no facts that change."),
    },
  ],
};
