// MIS practice files, served from public/downloads/prep/mis/ (Phase 3,
// 2026-12-19). Copied unchanged from
// docs/source-material/prep-workbooks/mis/practice-files/. `bytes` is the
// file size, checked by check:prep (which also keeps every file far under
// Cloudflare's 25 MiB per-asset limit and scans the text files against the
// personal-data denylist). All data is fictional.
export const MIS_DOWNLOAD_DIR = "/downloads/prep/mis";

export const misDownloads: { file: string; bytes: number; use: string }[] = [
  { file: "mis_practice_load.sql", bytes: 1163468, use: "Builds the practice database in MySQL 8 or SQL Server (SQL tasks)" },
  { file: "MIS_Practice_Dataset.xlsx", bytes: 560618, use: "The same data, one sheet per table (Power BI and Excel)" },
  { file: "claims.csv", bytes: 621489, use: "Claims table (Python tasks; one CSV per table)" },
  { file: "claim_payments.csv", bytes: 258748, use: "Bank payments, with 25 duplicate uploads on purpose" },
  { file: "policies.csv", bytes: 3614, use: "Policies table" },
  { file: "insurers.csv", bytes: 252, use: "Insurers table" },
  { file: "hospitals.csv", bytes: 2084, use: "Hospitals table" },
  { file: "employees.csv", bytes: 533, use: "Employees table (head → team leads → processors)" },
  { file: "PQ_Practice_Daily_Claims_Dump_Oct2026.xlsx", bytes: 11585, use: "Messy daily dump (Power Query lab PQ1, Python task P02)" },
  { file: "PQ_Practice_Wide_Monthly_Counts.xlsx", bytes: 6284, use: "Wide month-wise sheet for unpivot (lab PQ3)" },
  { file: "PQ_Monthly_Files/claims_2026-08.csv", bytes: 11392, use: "Monthly file 1 of 3 for \"combine from folder\" (lab PQ2, Python P10)" },
  { file: "PQ_Monthly_Files/claims_2026-09.csv", bytes: 11096, use: "Monthly file 2 of 3" },
  { file: "PQ_Monthly_Files/claims_2026-10.csv", bytes: 12139, use: "Monthly file 3 of 3" },
  { file: "README.md", bytes: 1214, use: "What each file is for, and how to load the SQL file" },
];

/** Facts about the practice data that the workbook states. Re-counted from
 * the downloadable CSVs on every build by scripts/test-prep-sql.mjs. */
export const MIS_DATASET_FACTS = {
  claims: 4799,
  firstReceived: "2024-04", // Apr 2024
  lastReceived: "2026-11", // Nov 2026
  policies: 42,
  insurers: 6,
  psuInsurers: 4,
  hospitals: 30,
  cities: 7,
  employees: 12, // 1 head, 2 team leads, 9 processors
  processors: 9,
  status: { Settled: 4235, Rejected: 476, Pending: 55, "Query Raised": 33 },
  duplicatePayments: 25,
};
