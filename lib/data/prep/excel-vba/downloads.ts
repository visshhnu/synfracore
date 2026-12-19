// Excel & VBA practice files, served from public/downloads/prep/excel-vba/
// (Phase 4, 2026-12-19). Copied unchanged from
// docs/source-material/prep-workbooks/excel-vba/practice-files/, except that
// All_VBA_Macros.bas ships with CRLF line endings (the VBA editor's Import
// File expects them; owner review 2026-12-19). check:prep checks size and
// equality (text files after normalising line endings), that the .bas is
// CRLF-only, keeps every file far under Cloudflare's
// 25 MiB per-asset limit and scans the text files against the
// personal-data denylist). README.md is this site's own. All data is fictional.
export const EXCEL_VBA_DOWNLOAD_DIR = "/downloads/prep/excel-vba";

export const excelVbaDownloads: { file: string; bytes: number; use: string }[] = [
  { file: "VBA_Practice_Workbook.xlsx", bytes: 101568, use: "Claims_Data (1,342 claims) and the sheets every Excel task and VBA lab uses" },
  { file: "Monthly_Files/claims_2026-08.xlsx", bytes: 12080, use: "Monthly file 1 of 3 for Lab 7 (combine a folder)" },
  { file: "Monthly_Files/claims_2026-09.xlsx", bytes: 11888, use: "Monthly file 2 of 3" },
  { file: "Monthly_Files/claims_2026-10.xlsx", bytes: 12567, use: "Monthly file 3 of 3" },
  { file: "All_VBA_Macros.bas", bytes: 26749, use: "Every lab macro in one module: Alt+F11 → File → Import File" },
  { file: "README.md", bytes: 1160, use: "What each file is for, and how to set up before the first macro" },
];
