# ICD-10-CM FY 2027 code lists

Source: CMS "2027 Code Descriptions in Tabular Order" ZIP
(https://www.cms.gov/files/zip/2027-code-descriptions-tabular-order.zip),
mirrored by CDC/NCHS at
https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Publications/ICD10CM/2027/icd10cm-code-descriptions-2027.zip
(CMS.gov blocks automated fetches; the CDC/NCHS mirror is the same official
file set and was used instead). Downloaded and parsed 1 December 2026.
Effective 1 Oct 2026 – 30 Sep 2027.

- `fy2027-billable-codes.txt` — every code from `icd10cm-order-2027.txt`
  whose billable-indicator column is `1` (valid at full specificity), in
  dotted format (e.g. `I11.0`), one per line, sorted.
- `fy2027-categories.txt` — every distinct 3-character category present in
  the same file (billable or not — a category header like `A00` or `I11`
  is itself a real, citable category even though it's never billed alone),
  one per line, sorted.

Parsed directly from the fixed-width order file (columns: 5-digit sequence,
code, billable-indicator digit, short description, long description) —
not retyped or guessed. 74,879 billable codes, 1,921 categories.

Used by `scripts/validate-interview-bank.mjs`'s ICD-10-CM code check: every
code written in any bank (a token matching the `[A-Z]\d{2}(\.\w+)?` shape)
must appear in `fy2027-billable-codes.txt` if it has a decimal point, or in
`fy2027-categories.txt` if it's a bare 3-character category.
