// MIS — "Start here" (3 reading notes): how to use the workbook, the
// practice dataset and the practice files.
// Converted 2026-12-19 from the source workbook's "How to use this workbook"
// and "The practice dataset" chapters (docs/source-material/prep-workbooks/
// mis/reference.html); this file is now the source. The dataset counts come
// from MIS_DATASET_FACTS, which scripts/test-prep-sql.mjs re-counts from the
// downloadable CSVs on every build.
import type { PrepSection } from "../types";
import { authorReviewed } from "./sources";
import { MIS_DATASET_FACTS as F, MIS_DOWNLOAD_DIR, misDownloads } from "./downloads";

const n = (x: number) => x.toLocaleString("en-IN");
const kb = (bytes: number) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
const href = (file: string) => `${MIS_DOWNLOAD_DIR}/${file.split("/").map(encodeURIComponent).join("/")}`;

export const startHere: PrepSection = {
  slug: "start-here",
  title: "Start here",
  intro: "How to use this workbook, what is in the practice database, and the files to download.",
  items: [
    {
      id: "how-to-use",
      type: "note",
      level: "Basic",
      tags: ["start"],
      title: "How to use this workbook",
      body: [
        {
          md: [
            "1. **Load the data once.** `mis_practice_load.sql` builds the database in MySQL 8 or SQL Server, `MIS_Practice_Dataset.xlsx` feeds Power BI and Excel, the CSVs feed Python, and the `PQ_…` files are the messy inputs for Power Query.",
            "2. **Try before you look.** Each task states the business question. Write your own query, measure or code first. Then open **Show solution** and compare with the tested answer and its real output.",
            "3. **Say answers aloud.** Interviews are spoken. Answer each question aloud in under 90 seconds, then open the answer. Tick the box only when you could say it without looking.",
            "4. **Cross-check numbers.** The same KPI is built in SQL, Python and DAX. For example: SLA **78.4%** cashless and **83.3%** reimbursement (FY 2025-26), and **92** claims open as on 27-Nov-2026. If your numbers match, your logic is right, and that is exactly what you would say in a senior interview.",
          ].join("\n"),
        },
        {
          md: "SQL and Python outputs on this site come from real runs (MariaDB 10.11 and pandas 3.0.5). Power Query M and DAX are written from Microsoft's documentation and are **not executed** here: build them yourself and compare your numbers with the SQL outputs.",
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "practice-dataset",
      type: "note",
      level: "Basic",
      tags: ["start", "dataset"],
      title: "The practice dataset",
      body: [
        {
          md: `${n(F.claims)} claims received Apr 2024 – Nov 2026 under ${F.policies} policy-years of ${F.insurers} insurers. Status mix: ${n(F.status.Settled)} Settled, ${n(F.status.Rejected)} Rejected, ${F.status.Pending} Pending, ${F.status["Query Raised"]} Query Raised. Open claims and duplicate payments were planted on purpose, for ageing and reconciliation practice. The data is shaped like real TPA operations, but all hospitals, companies, names and figures are fictional. The internal SLA of 10 days (cashless) and 21 days (reimbursement) is a practice rule.`,
        },
        {
          table: {
            columns: ["Table", "Grain", "Columns"],
            rows: [
              ["claims", "One row per claim", "claim_id (PK), policy_id, member_id, hospital_id, claim_type, diagnosis_group, admission_date, discharge_date, received_date, closed_date (NULL = open), claim_status, claimed_amount, approved_amount, settled_amount, processed_by → employees, rejection_reason"],
              ["policies", "One row per policy year", "policy_id (PK), insurer_id, corporate_name, policy_type, lives_covered, sum_insured, premium_amount, start_date, end_date"],
              ["insurers", `${F.insurers} insurers: ${F.psuInsurers} PSU, ${F.insurers - F.psuInsurers} private`, "insurer_id, insurer_name, insurer_type ('PSU' / 'Private')"],
              ["hospitals", `${F.hospitals} hospitals, ${F.cities} cities`, "hospital_id, hospital_name, city, state, network_flag (Y/N), hospital_tier"],
              ["employees", `Head → 2 team leads → ${F.processors} processors`, "emp_id, emp_name, designation, manager_id (self reference), join_date"],
              ["claim_payments", `Bank payments; ${F.duplicatePayments} duplicate uploads on purpose`, "payment_id, claim_id, payment_date, amount, utr_no, payment_mode"],
            ],
          },
        },
        {
          md: [
            "**Messy files for Power Query and Python**",
            "",
            "- `PQ_Practice_Daily_Claims_Dump_Oct2026.xlsx`: title rows, blank rows, a Grand Total row, 4 date formats, ₹ amounts as text, mixed-case status, 3 duplicate rows.",
            "- `PQ_Monthly_Files/`: three monthly CSVs, for \"combine from folder\".",
            "- `PQ_Practice_Wide_Monthly_Counts.xlsx`: one column per month, for unpivot.",
            "",
            "**Loading the SQL file**",
            "",
            "- MySQL Workbench: `CREATE DATABASE mis_practice; USE mis_practice;` → File → Open SQL Script → run.",
            "- SQL Server (SSMS): `CREATE DATABASE mis_practice; GO`, `USE mis_practice; GO` → open the file → Execute.",
            "",
            "The script uses only types and syntax that both accept.",
          ].join("\n"),
        },
      ],
      sources: [],
      verification: authorReviewed("Counts re-counted from the downloadable CSVs on every build (test:prep-sql)."),
    },
    {
      id: "practice-files",
      type: "note",
      level: "Basic",
      tags: ["start", "downloads"],
      title: "Practice files to download",
      body: [
        {
          md: "Premium · Free during launch. Fictional practice data created by SynfraCore. In the Power Query code, change the folder path `C:\\MIS\\` to wherever you keep these files.",
        },
        {
          table: {
            columns: ["File", "Size", "Use it for"],
            rows: misDownloads.map((d) => [`[${d.file}](${href(d.file)})`, kb(d.bytes), d.use]),
          },
        },
      ],
      sources: [],
      verification: authorReviewed("File sizes checked against the files by check:prep."),
    },
  ],
};
