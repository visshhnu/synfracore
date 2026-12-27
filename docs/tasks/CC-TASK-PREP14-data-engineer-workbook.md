# CC TASK — PREP14: Data Engineer Interview Prep workbook

Branch `feat/prep14-data-engineer` from main (after LESSON10 is merged). Follow `docs/PREP-WORKBOOK-METHOD.md` and the PREP9–PREP13 pattern, including the run-record rule: no "Run by the SynfraCore team" label without a stored run record, and definitions are never run-verified. Save this file as `docs/tasks/CC-TASK-PREP14-data-engineer-workbook.md` in the first commit. The owner deploys; STOP for tech-lead review before merge.

**Why:** in the owner-approved market review (`claude/synfracore-market-review-workbooks-2027.md`), Data Engineer is the largest single role in live Indian tech postings: 7.7% (PrepNPlaced, Sep 2026, via Careers360, 27 Oct 2026). Only 4.3% of postings are entry-level, so this workbook serves career switchers (MIS, BI, SQL developers, backend developers) and people with 2–6 years' experience.

## Rules
- **Source:** SynfraCore's own content first: the MIS workbook (SQL, Python, Excel), `public/content/**` on Python, SQL, Kafka, the cloud lessons, and the Cloud and AI-DevOps workbooks. Link to them instead of repeating them. Rewrite, never copy.
- **Facts that change:** check every one against official docs, with the date you read it. That covers versions, product names, retirements and exam codes:
  - Apache Spark, Airflow, Kafka, Iceberg and Delta docs; dbt docs; DuckDB docs; pandas and Polars docs;
  - AWS (Glue, EMR, Redshift, Kinesis, MSK), Azure (Fabric, Synapse status, Data Factory, Databricks on Azure), Google Cloud (BigQuery, Dataflow, Pub/Sub, Dataproc), Snowflake and Databricks docs;
  - cert pages: Databricks Data Engineer Associate/Professional, Google Professional Data Engineer, AWS data engineer cert (current code and status), Microsoft Fabric data engineer cert (current code), SnowPro. Give each exam's current code and, if any, its retirement date.

  Anything unchecked is labelled "needs verification".
- **Data:** synthetic data only: a fictional e-commerce company ("SynfraMart"), with orders, customers, products, clickstream and payments. No real people or companies. No salary or job-market numbers without a named, dated source.
- **Docker:** no Docker; it is unreliable on the owner's laptop. Everything that runs must run with pip/npm packages, offline.

## Sections (about 185 items + 40-Q mock, about 24 h, Intermediate)
| # | Section | Items |
|---|---|---|
| 1 | One-hour plan + doubts (DE vs DA vs analytics engineer vs ML engineer; batch vs streaming; which cloud first; certs vs projects) | 1 + 8 |
| 2 | Foundations: OLTP vs OLAP, ETL vs ELT, data warehouse / lake / lakehouse, star and snowflake schemas, SCD types 1/2, partitioning, idempotency | 12 |
| 3 | SQL for data engineering: window functions, CTEs, deduplication, gaps and islands, incremental loads with MERGE, reading query plans, common anti-patterns | 20 |
| 4 | Python for pipelines: pandas vs Polars, chunked reads, typing and validation, retries, logging, packaging | 12 |
| 5 | Spark: execution model (driver, executors, stages, shuffles), DataFrames, joins and skew, partitioning, caching, AQE, small-files problem | 16 |
| 6 | Orchestration: Airflow (DAGs, operators, sensors, backfills, idempotent tasks, SLAs) and a short note on alternatives | 12 |
| 7 | dbt and analytics engineering: models, refs, tests, incremental models, snapshots, docs, CI | 12 |
| 8 | Table formats and lakehouse: Parquet, Iceberg, Delta (ACID, time travel, schema evolution, compaction) | 10 |
| 9 | Streaming: Kafka concepts (topics, partitions, consumer groups, offsets, delivery semantics), CDC, windowing, late data | 12 |
| 10 | Data quality and observability: contracts, tests, freshness, volume and schema checks, lineage | 10 |
| 11 | Cloud data platforms: AWS, Azure/Fabric and GCP service maps; a warehouse comparison (BigQuery, Snowflake, Redshift, Databricks SQL); cost and governance basics | 12 |
| 12 | Troubleshooting scenarios: "the job is 10× slower today", "duplicates after a re-run", "the dashboard is missing yesterday", "the Spark job runs out of memory on one task", "the Kafka consumer lag keeps growing" | 15 |
| 13 | Interview Q&A, answered the practical way ("in our pipeline we…") | 35 |
| 14 | System design rounds: design a daily sales pipeline, a clickstream pipeline, a CDC-to-lakehouse flow (diagrams in text, trade-offs) | 5 |
| 15 | HR / manager round | 8 |
| 16 | Mock: `/practice/prep-data-engineer-mock`, 40 MCQ, balanced answer positions, premium label (free during launch) | 40 |
| 17 | 4-week study plan | 4 |

## Verification (runnable offline, no Docker)
- **SQL:** run against DuckDB (pip `duckdb`) on the synthetic data. Where an item is about SQLite or Postgres syntax, use `node:sqlite` as in the MIS workbook, or label it "reviewed".
- **Python:** pandas and Polars tasks run on the practice files. Store the run records and re-check them byte for byte on every predeploy.
- **Spark:** `pyspark` in local mode, if a JDK is available on the machine. If not, label the items "Reviewed against Spark <version> docs, not executed" and report that.
- **dbt:** `dbt-core` + `dbt-duckdb` on a small project that ships as a download. `dbt build` (models + tests) must pass, with the run record stored.
- **Table formats:** `deltalake` (delta-rs) and `pyiceberg` with a local SQLite catalog: write, update, time-travel read. Run them, or label them reviewed if a package can't install.
- **Airflow:** parse the example DAGs with Python's `ast` module plus the Airflow import, if `apache-airflow` installs cleanly. Otherwise label them "Reviewed against Airflow <version> docs".
- **Kafka:** concepts plus "Example output" only; no broker.
- **Cloud services:** "Reviewed against <docs page, date>, not executed".
- **Downloads:** the practice files (CSV/Parquet/JSONL, the dbt project, the DAG files) are generated by a deterministic script and checked by the test, as in PREP13.

## Also
- **Register the workbook:** domain Tech; roles Data Engineer / Analytics Engineer; level Intermediate.
- **Entry points:**
  - `/roadmaps/data-analyst` (as the next step after it) and the data academy pages;
  - `/interview` and `/prep`;
  - a new learning path, "Data Engineer", at `/paths/data-engineer`;
  - the MIS workbook's end ("next step: Data Engineer").
- **Deprecation scan first:** scan the data, SQL, Python, Kafka and cloud data lessons for retired or renamed products and old versions. For example: Azure Synapse vs Fabric status, AWS Data Pipeline end of life, old Airflow 1.x syntax, Spark 2 APIs, `pandas.append`, Kafka ZooKeeper vs KRaft. **Report the list first.** Fix it in `fix/lesson11-data` after the workbook, with `check:lesson-facts` rules.
- **Guard:** add `test:prep-data-engineer` to predeploy.
- **Pages:** print in parts; every page under the homepage weight; budgets for the new pages only.
- **Docs:** update OPS-GUIDE and `docs/PREP-WORKBOOK-METHOD.md`.
- **Off-limits:** never read, export or change the question-bank tables.
- **Before running predeploy, stage new files.**

## Report, then STOP
1. Counts per section, plus verification counts (run / validated / reviewed / source-checked / needs verification).
2. Tool versions that actually ran (DuckDB, pandas, Polars, Spark, dbt, delta-rs, pyiceberg, Airflow).
3. Every source with the date you read it, plus the cert codes with their dates.
4. Page sizes.
5. The deprecation-scan list.
6. Screenshots (390/1280, dark/light).

Run predeploy, push, and STOP before merge. No deploy.
