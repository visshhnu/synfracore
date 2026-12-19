# MIS Interview Prep – practice files

Go with the workbook at https://synfracore.com/prep/mis. Premium · Free during launch.

| File | Use |
|---|---|
| `mis_practice_load.sql` | Builds the practice database. Works in MySQL 8 and SQL Server. |
| `MIS_Practice_Dataset.xlsx` | The same data in one workbook (one sheet per table): Power BI and Excel. |
| `claims.csv`, `claim_payments.csv`, `policies.csv`, `insurers.csv`, `hospitals.csv`, `employees.csv` | The same data as CSV: Python (put your script or notebook in this folder). |
| `PQ_Practice_Daily_Claims_Dump_Oct2026.xlsx` | Messy daily dump: Power Query lab PQ1, Python task P02. |
| `PQ_Monthly_Files/` | Three monthly CSVs for "combine from folder": lab PQ2, Python task P10. |
| `PQ_Practice_Wide_Monthly_Counts.xlsx` | Wide month-wise sheet for unpivot: lab PQ3. |

## Load the SQL file

- MySQL: `CREATE DATABASE mis_practice; USE mis_practice;` then run the file.
- SQL Server: `CREATE DATABASE mis_practice; GO`, `USE mis_practice; GO`, then run the file.

In the Power Query code, change the folder path `C:\MIS\` to wherever you keep these files.

All hospitals, companies, names and figures are fictional practice data created by SynfraCore.
