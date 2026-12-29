# PREP17 verification data (Risk Adjustment & E/M workbook)

Read by `scripts/test-prep-hcc-em.mjs` on every build. Nothing here is
hand-typed: each file is cut from an official file, and its provenance is
in `provenance.json`.

| File | What | Source |
|---|---|---|
| `icd10cm-order-2027-subset.txt` | The verbatim lines of the FY 2027 ICD-10-CM **order file** (`icd10cm-order-2027.txt`) for every code the workbook and its mock name (codes and the headers of dashed families). Fixed width: order number, code, billable flag (1/0), short description (60 chars), long description. | CDC/NCHS FY 2027 code descriptions zip (the same files CMS posts; cms.gov blocks automated downloads, so the CDC mirror was used) |
| `pfs2027-codes.json` | Every CPT/HCPCS code number the workbook names, with where it was found: the CY 2027 PFS final rule's full text, or the AMA's public 2023 E/M guideline PDF. | Federal Register / AMA |
| `v28-2027-subset.tsv` | **Not yet committed.** The V28 column of the CMS 2027 ICD-10-to-HCC mapping file for the codes in `lib/data/prep/hcc-em/hcc.ts`. Waiting for the owner's download of the CMS file. Until it exists the guard reports every HCC claim as unchecked and requires the items that state them to be "needs-verification". | CMS (owner download) |

FY 2028 codes start 1 Oct 2027: when they are published, check the new
year's files and regenerate the subset.
