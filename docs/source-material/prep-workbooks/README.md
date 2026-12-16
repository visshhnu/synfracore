# Synfracore prep-workbook source material

Three finished, tested interview-prep workbooks to rebuild as Synfracore modules.
Everything here is the founder's own original material (written with Claude), fictional practice data only. No personal data: names, employers and salaries were removed.

**All hospitals, companies, names and figures are fictional practice data created by SynfraCore.**
Hospitals, insurers, corporates and the TPA carry the SynfraCore brand plus a number (e.g. "SynfraCore City Hospital 23", "SynfraCore Assurance 01 Ltd"); employees/processors are a first name + one-letter initial (e.g. "Kiran T."). The home-health HR round uses a fictional sample candidate and `<your …>` placeholders.

| Folder | Module | Source of truth | Visual reference |
|---|---|---|---|
| `mis/` | MIS: SQL, Power Query, Power BI & DAX, Python, Senior MIS round | `build/*.py` + `build/sql_results.json` + `build/py_results.json` | `reference.html` |
| `excel-vba/` | Excel for MIS + Macros & VBA | `build/content_vba.py`, `build/vba_blocks.json`, `build/answers.json`, `practice-files/All_VBA_Macros.bas` | `reference.html` |
| `home-health/` | Home health coding: OASIS, Plan of Care (CMS-485), coding rules, SDOH, PDGM | `build/content_hh.py`, `content_hh2.py`, `content_hh3.py` | `reference.html` |

## How the content was verified (keep this standard)
- SQL: every query in `mis/build/sql_tasks.py` was run on MariaDB 10.11 (MySQL-compatible) against `practice-files/mis_practice_load.sql`; real outputs are in `sql_results.json` (`run_sql.py` re-runs them).
- Python: every task in `py_tasks.py` was run on pandas 3.0.5 against the CSVs; outputs in `py_results.json` (`run_py.py`).
- Excel/VBA: expected answers computed from the data (`answers.json`). VBA code reviewed line by line but NOT executed in Excel.
- Power Query (M) and DAX: written from Microsoft documentation, NOT executed.
- Rebuild 2026-12-16 (SynfraCore-branded names): all generators re-run (pandas 3.0.5, MariaDB 10.11.20). After mapping old names → new, every CSV and the .sql load file are byte-identical, `py_results.json` and `answers.json` are identical, and `sql_results.json` is identical except S10 (same rows, ordered by the renamed insurers). P12 keeps its original log text (only timestamps and the OS path separator differ on re-run). `excel-vba/build/build_vba.py` imports `h.py` — copy it from `mis/build/` when re-running.
- Home health: every ICD-10-CM code was validated with the `simple-icd-10-cm` code list; OASIS facts from the CMS OASIS-E2 item set (effective 1 Apr 2026); rules from 42 CFR 484.55 / 484.60. Not yet reviewed by a certified coder.

## Item counts (parity targets – nothing may be dropped)
- MIS: 27 SQL tasks (S01–S26 + S11b), 24 SQL Q&A, 5 Power Query labs, 13 PQ Q&A, Power BI model + date table + measure sets, 22 PBI Q&A, 14 Python tasks, 15 Python Q&A, KPI table, 12 senior scenarios, 40 MCQ, 4-week plan, MySQL vs SQL Server table, SQL→pandas table.
- Excel & VBA: 15 Excel tasks, macro-recorder lesson + 8 basics, 16 labs (incl. UserForm Lab 12 and events Lab 14), 28 Q&A, 10 scenarios, 30 MCQ, 3-week plan.
- Home health: 1-hour plan, 9 doubts, glossary (6 groups, 55 terms), workflow, OASIS page, POC/485 page, 15 coding rules, SDOH section, 10 OASIS item cards, 10 practice charts with answer keys, 22 OASIS & PDGM Q&A, 22 interview Q&A, 9 generic HR items (incl. the fictional sample candidate), company-round table, 40 MCQ, 2-week plan.
