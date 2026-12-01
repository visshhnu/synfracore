# ICD-10-CM FY 2027 code lists

Source: CMS "2027 Code Descriptions in Tabular Order" ZIP
(https://www.cms.gov/files/zip/2027-code-descriptions-tabular-order.zip),
mirrored by CDC/NCHS at
https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Publications/ICD10CM/2027/icd10cm-code-descriptions-2027.zip
(CMS.gov blocks automated fetches; the CDC/NCHS mirror is the same official
file set and was used instead). Downloaded and parsed 1 December 2026.
Effective 1 Oct 2026 – 30 Sep 2027.

- `fy2027-billable-codes.tsv` — every code from `icd10cm-order-2027.txt`
  whose billable-indicator column is `1` (valid at full specificity), one
  per line as `code\tlong description`, dotted format (e.g. `I11.0`),
  sorted. The long description, not the (sometimes truncated/abbreviated)
  short description, since that's the one meant to be read, not just
  matched against.
- `fy2027-categories.tsv` — every distinct 3-character category present in
  the same file (billable or not — a category header like `A00` or `I11`
  is itself a real, citable category even though it's never billed alone),
  one per line as `category\tdescription`, sorted.

Parsed directly from the fixed-width order file (columns: 5-digit sequence,
code, billable-indicator digit, 60-char short description, long
description starting at byte offset 77) — not retyped or guessed.
74,879 billable codes, 1,921 categories. Spot-checked 16 codes' long
descriptions against known clinical meaning before trusting the parse
(e.g. `Z47.1` → "Aftercare following joint replacement surgery", `L89.153`
→ "Pressure ulcer of sacral region, stage 3").

Used by `scripts/validate-interview-bank.mjs`'s ICD-10-CM code check:
every code written in any bank (a token matching the `[A-Z]\d{2}(\.\w+)?`
shape) must appear in `fy2027-billable-codes.tsv` if it has a decimal
point, or in `fy2027-categories.tsv` if it's a bare 3-character category.
Wherever a code in bank text is immediately followed by a description
(the `CODE: description` pattern the home-health-coder bank's `code`
fields use), that description must match this file's long description
for that code exactly, case- and whitespace-insensitive — a mismatch
fails the build.
