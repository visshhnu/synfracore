// Home Health — "How the work flows". Converted from
// docs/source-material/prep-workbooks/home-health/build/content_hh.py
// (WORKFLOW), 2026-12-19; this file is now the source.
import type { PrepSection } from "../types";
import { authorReviewed, CFR_484_55, sourceChecked } from "./sources";

export const workflow: PrepSection = {
  slug: "workflow",
  title: "How the work flows",
  intro: "This guide is for a home health coder or OASIS and Plan of Care (POC) reviewer working for US home health agencies from India. First, how one chart moves through a coding team, and the numbers your manager tracks.",
  items: [
    {
      id: "wf-chart-flow", type: "note", level: "Basic", tags: ["workflow", "oasis", "poc"],
      title: "How one chart moves through a coding team",
      body: [
        {
          table: {
            columns: ["Step", "Who", "What happens"],
            rows: [
              ["1. Referral", "Agency intake", "The referral packet arrives: physician order, discharge summary, H&P, medication list, face-to-face (F2F) note."],
              ["2. SOC visit", "RN or therapist (US)", "Start-of-care visit; the clinician completes the comprehensive assessment and the OASIS."],
              ["3. Coding", "**Coder**", "Reads all documents, assigns and sequences ICD-10-CM codes (M1021 primary, M1023 others) and lists the codes for the POC."],
              ["4. OASIS review", "**Coder / OASIS reviewer**", "Checks that the OASIS answers agree with each other and with the notes, and sends findings to the clinician. Only the clinician changes assessment answers."],
              ["5. POC review", "**Coder / POC reviewer**", "Checks the CMS-485 Plan of Care against the OASIS, the orders and the medications."],
              ["6. Query", "Coder → clinician / physician", "If documentation conflicts or is unclear, raises a compliant (non-leading) query and waits for the answer."],
              ["7. QA", "QA reviewer", "Audits a sample of charts, or all of them, and returns errors with reasons."],
              ["8. Lock / bill", "Agency", "Corrections done, POC signed, the claim goes out. PDGM payment uses the codes and the OASIS functional items."],
            ],
          },
        },
        { md: "The SOC comprehensive assessment must be finished no later than **5 calendar days** after the start of care (42 CFR 484.55(b)(1))." },
      ],
      sources: [CFR_484_55],
      verification: sourceChecked("The 5-day SOC deadline read against 42 CFR 484.55(b)(1); the team steps are the usual agency workflow (agencies differ)."),
    },
    {
      id: "wf-metrics", type: "note", level: "Basic", tags: ["workflow", "qa"],
      title: "Numbers that run the job (what QA and managers track)",
      body: [
        {
          md: [
            "- **Accuracy %**: usually measured per code or per chart. Primary diagnosis errors weigh the most.",
            "- **Productivity**: charts per day, by chart type. SOC, ROC and recertification charts take longer than visit coding.",
            "- **TAT (turnaround time)**: hours from chart assignment to completion. Agencies often want SOC charts within 24–48 hours.",
            "- **Query rate and return rate**: how often charts go back.",
          ].join("\n"),
        },
        { md: "Practice charts in this workbook are fictional. Rule references point to the ICD-10-CM Official Guidelines (FY 2027), the CMS OASIS-E2 Guidance Manual and 42 CFR Part 484. Always confirm against the current books at work." },
      ],
      sources: [],
      verification: authorReviewed("Typical agency targets; they differ by employer and are not set by any rule."),
    },
  ],
};
