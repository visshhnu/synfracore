// Home Health — "Plan of Care (CMS-485) review". Converted from
// docs/source-material/prep-workbooks/home-health/build/content_hh.py
// (POC), 2026-12-19; this file is now the source. Changes from the source:
// - 484.60(a)(2) list re-read on govinfo and worded as the rule lists it
//   (risk of emergency department visits AND re-admission; education to
//   facilitate timely discharge; "signed by a doctor … or allowed
//   practitioner", 484.60(a)(1)).
// - Verbal orders: worded as 484.60(b)(4) says.
import type { PrepSection } from "../types";
import { authorReviewed, CFR_424_22, CFR_484_55, CFR_484_60, CHECKED, CMS_485, needsCms, sourceChecked } from "./sources";

export const planOfCare: PrepSection = {
  slug: "plan-of-care",
  title: "Plan of Care (CMS-485) review",
  intro: "What the plan of care must contain, the CMS-485 boxes a reviewer checks, the dates to check, and how to write a POC finding.",
  items: [
    {
      id: "poc-contents", type: "note", level: "Basic", tags: ["poc", "regulation"],
      title: "What the plan of care must contain (42 CFR 484.60)",
      body: [
        { md: "The plan of care is established, periodically reviewed and **signed by the doctor (MD, DO or podiatrist) or allowed practitioner** (484.60(a)(1)). Under 484.60(a)(2) the individualized plan of care must include:" },
        {
          md: [
            "1. All pertinent diagnoses",
            "2. Mental, psychosocial and cognitive status",
            "3. Types of services, supplies and equipment required",
            "4. Frequency and duration of visits",
            "5. Prognosis",
            "6. Rehabilitation potential",
            "7. Functional limitations",
            "8. Activities permitted",
            "9. Nutritional requirements",
            "10. All medications and treatments",
            "11. Safety measures to protect against injury",
            "12. The patient's risk for emergency department visits and hospital re-admission, and the interventions for it",
            "13. Patient and caregiver education and training to support a timely discharge",
            "14. Patient-specific interventions and education; measurable outcomes and goals",
            "15. Information related to any advance directives",
            "16. Any additional items the agency or the doctor / allowed practitioner chooses to include",
          ].join("\n"),
        },
      ],
      sources: [CFR_484_60],
      verification: sourceChecked("Read against 42 CFR 484.60(a)(1)–(2), 2024 CFR edition."),
    },
    {
      id: "poc-locators", type: "note", level: "Intermediate", tags: ["poc", "cms-485"],
      title: "The CMS-485 boxes a reviewer checks (locators 10–22)",
      body: [
        {
          table: {
            columns: ["Locator", "Content", "Typical error"],
            rows: [
              ["10", "Medications: dose, frequency, route (N = new, C = changed)", "A drug on the discharge list is missing; no route; PRN without a reason"],
              ["11", "Principal diagnosis (ICD-10-CM)", "Different from OASIS M1021"],
              ["12", "Surgical procedure", "Joint replacement / ORIF not listed"],
              ["13", "Other pertinent diagnoses", "Order differs from M1023; diagnoses with no treatment or impact listed"],
              ["14", "DME and supplies", "OASIS says walker, the POC has none; oxygen not listed"],
              ["15", "Safety measures", "Fall precautions missing for a fall-risk patient; bleeding precautions missing for an anticoagulant"],
              ["16", "Nutritional requirements", "Diabetic / renal / fluid restriction not stated"],
              ["17", "Allergies", "Blank instead of \"NKDA\"; an allergy on the referral is missing"],
              ["18A / 18B", "Functional limitations / activities permitted", "Do not match the OASIS ADLs (e.g. \"independent\" when the OASIS shows the patient needs help)"],
              ["19", "Mental status", "\"Oriented\" when the OASIS cognition items show impairment"],
              ["20", "Prognosis", "Blank"],
              ["21", "Orders for disciplines and treatments", "Frequency without duration (\"SN 2x/week\" – for how many weeks?); wound care without product or frequency"],
              ["22", "Goals, rehab potential, discharge plans", "Goals not measurable (\"patient will improve\")"],
            ],
          },
        },
        { md: "Other boxes: 1–9 patient and agency details, with the SOC date (2) and the certification period (3); 23 nurse's signature and date of the verbal SOC; 24 the doctor's or allowed practitioner's name and address; 25 date the agency received the signed plan; 26 certification statement; 27 signature of the doctor or allowed practitioner, and date. Check the box numbering against your agency's current form." },
      ],
      sources: [CMS_485],
      volatile: { lastChecked: CHECKED },
      verification: needsCms("Locator numbers and contents are from the source workbook (CMS-485 form)."),
    },
    {
      id: "poc-dates", type: "note", level: "Intermediate", tags: ["poc", "dates", "f2f"],
      title: "Dates a reviewer checks",
      body: [
        {
          md: [
            "- **Certification period** = 60 days starting on the SOC date. SOC 10 Jan → the period ends 10 Mar (in a year that is not a leap year). The recertification assessment falls in the last 5 days (484.55(d)(1)).",
            "- **Face-to-face (F2F) encounter**: no more than **90 days before** or **within 30 days after** the SOC, related to the primary reason for home care, by an allowed doctor or practitioner (42 CFR 424.22(a)(1)(v)).",
            "- **Homebound status** and the need for skilled services must be certified for Medicare home health (424.22(a)(1)).",
            "- **Verbal orders**: the nurse (or other qualified practitioner) writes them in the clinical record and signs, dates and times them; the doctor or allowed practitioner then authenticates and dates them (484.60(b)(4)).",
          ].join("\n"),
        },
      ],
      sources: [CFR_424_22, CFR_484_55, CFR_484_60],
      verification: sourceChecked("Read against 42 CFR 424.22(a)(1), 484.55(d)(1) and 484.60(b)(4), 2024 CFR edition."),
    },
    {
      id: "poc-finding-format", type: "note", level: "Basic", tags: ["poc", "review"],
      title: "Write a POC finding like this",
      body: [
        { md: "> Locator 14: OASIS M1860 and the PT evaluation state the patient uses a front-wheeled walker; DME on the POC shows \"None\". Please review and update Locator 14 if the walker is in use." },
        { md: "Item → what it shows → what the other document shows → your request. No blame, no guessing." },
      ],
      sources: [],
      verification: authorReviewed("Writing format; no changing facts."),
    },
  ],
};
