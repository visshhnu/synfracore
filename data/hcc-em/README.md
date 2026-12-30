# PREP17 verification data (Risk Adjustment & E/M workbook)

Read by `scripts/test-prep-hcc-em.mjs` on every build. Nothing here is
hand-typed: each file is cut from an official file, and its provenance is
in `provenance.json`.

| File | What | Source |
|---|---|---|
| `icd10cm-order-2027-subset.txt` | The verbatim lines of the FY 2027 ICD-10-CM **order file** (`icd10cm-order-2027.txt`) for every code the workbook and its mock name (codes and the headers of dashed families), plus (PRAC1 C2) every code and category named in the `home-health-icd10-practice` and `oasis-poc-practice` sets — checked by `scripts/check-practice-icd-subset.mjs`. Fixed width: order number, code, billable flag (1/0), short description (60 chars), long description. | CDC/NCHS FY 2027 code descriptions zip (the same files CMS posts; cms.gov blocks automated downloads, so the CDC mirror was used) |
| `pfs2027-codes.json` | Every CPT/HCPCS code number the workbook names, with where it was found: the CY 2027 PFS final rule's full text, or the AMA's public 2023 E/M guideline PDF. | Federal Register / AMA |
| `v28-2027-midyear-final-subset.csv` | The 4 title/header rows and the verbatim data lines of CMS's **2027 Midyear_Final ICD-10-CM Mappings** CSV for every code the workbook and mock name (a code with two HCCs has two lines). The guard reads the `CMS-HCC Model Category V28` column; codes the workbook names that are not in the CMS file are listed in `provenance.json` `absentCodes`. Latin-1, CRLF, as in the CMS file. | CMS file via Internet Archive copy (owner-supplied; capture date, URL and SHA-256 in `provenance.json`) |
| `v28-labels-2024.tsv` | V28 (2024 CMS-HCC model) labels and disease hierarchies for the HCCs the workbook names, from Tables VIII-1 and VIII-4 of the CY 2024 Rate Announcement (the CY 2027 Rate Announcement continues the 2024 model for non-PACE plans). | CMS file via Internet Archive copy |

FY 2028 codes start 1 Oct 2027: when they are published, check the new
year's files and regenerate the subset.
