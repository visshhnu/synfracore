// Data Engineer Interview Prep workbook (PREP14, 2026-12-27): written from
// this site's data, SQL, Python, Kafka and cloud lessons, the MIS, Cloud and
// AI-DevOps workbooks, and official docs (dates in sources.ts). SQL, pandas,
// Polars and PyArrow tasks re-run on every predeploy against the synthetic
// SynfraMart files (scripts/test-prep-data-engineer.mjs); dbt, delta-rs and
// pyiceberg runs were done once and are stored; Airflow DAGs are parsed and
// imported, not run; Spark is reviewed against its docs, not executed (no
// full Java runtime on the build machine); Kafka and cloud services are
// reviewed, not executed.
// Section and item ids are stored in lesson_progress: never rename them.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { foundations } from "./foundations";
import { sql } from "./sql";
import { python } from "./python";
import { spark } from "./spark";
import { orchestration } from "./orchestration";
import { dbt } from "./dbt";
import { tableFormats } from "./table-formats";
import { streaming } from "./streaming";
import { dataQuality } from "./data-quality";
import { cloudPlatforms } from "./cloud-platforms";
import { troubleshooting } from "./troubleshooting";
import { interviewQuestions } from "./interview-questions";
import { systemDesign } from "./system-design";
import { hrRound } from "./hr-round";
import { studyPlan } from "./study-plan";

export const dataEngineer: PrepWorkbook = {
  slug: "data-engineer",
  title: "Data Engineer Interview Prep",
  tagline: "SQL, Spark, Airflow, dbt, lakehouse tables and streaming on one synthetic shop's data.",
  summary: "Intermediate data engineering: warehouse and lakehouse foundations, SQL (window functions, dedup, MERGE, query plans), Python with pandas 3, Polars and PyArrow, Spark, Airflow 3, dbt, Parquet, Delta Lake and Apache Iceberg, Kafka and CDC, data quality, and the cloud platforms (AWS, Microsoft Fabric and Azure, Google Cloud, Snowflake, Databricks), as tasks on one week of SynfraMart data, then 15 troubleshooting scenarios, 35 interview questions, 5 system designs, an HR round, a 4-week plan and a 40-question mock test.",
  banner: "SynfraMart is a fictional e-commerce company: its customers are ids with example.com addresses, and every row is synthetic. SQL, pandas, Polars and PyArrow tasks re-run on every build; the dbt, Delta Lake and Iceberg tasks were run once and stored; Airflow DAGs are parsed and imported, not scheduled; Spark code is reviewed against the Spark 4.3.0 docs, not executed; Kafka and cloud items are reviewed against the vendors' docs, not executed. Everything runs on a laptop with pip packages: no Docker, no cloud account.",
  color: "#0EA5E9",
  domains: ["Tech"],
  roles: ["Data Engineer", "Analytics Engineer"],
  level: "Intermediate",
  links: [
    { label: "SQL lessons", href: "/academies/data/sql" },
    { label: "Spark lessons", href: "/academies/data/spark" },
    { label: "Airflow lessons", href: "/academies/data/airflow" },
    { label: "dbt lessons", href: "/academies/data/dbt" },
    { label: "Data Engineer roadmap", href: "/roadmaps/data-engineer" },
    { label: "Data Engineer path", href: "/paths/data-engineer" },
    { label: "MIS workbook (the step before)", href: "/prep/mis" },
  ],
  mockTest: { setSlug: "prep-data-engineer-mock", title: "Mock test: 40 questions across data engineering" },
  downloads: [
    { file: "orders.csv", bytes: 173448, use: "Orders 1–7 Nov with re-sent versions and duplicate rows (SQL, Python, Spark)" },
    { file: "order_items.csv", bytes: 108238, use: "Order lines: product, quantity, unit price (f04, sq04, sq12, py04, sp07)" },
    { file: "customers.csv", bytes: 34123, use: "400 customers: city, state, segment (f04, f08, sq09)" },
    { file: "customer_updates.csv", bytes: 1747, use: "Customer moves and segment changes for SCD type 2 (f08, db07)" },
    { file: "products.csv", bytes: 2320, use: "48 products in 6 categories (f04, sq04, sp06)" },
    { file: "payments.csv", bytes: 129472, use: "Payment attempts by method (sq18)" },
    { file: "orders_2026-11-08.csv", bytes: 10803, use: "The next day's batch: new orders and updates (sq10, sq11, py06, db06, tf04, tf05)" },
    { file: "clickstream.jsonl", bytes: 1027978, use: "App and web events for 7 Nov, with late and repeated events (sq07, sq08, py05, st09–st11, dq03, dq06)" },
    { file: "cdc_orders.jsonl", bytes: 4066, use: "Change events from the orders database, in arrival order (st08)" },
    { file: "synframart_dbt.zip", bytes: 8801, use: "A small dbt project for dbt-core + dbt-duckdb (db04, db06, db07)" },
    { file: "synframart_dags.zip", bytes: 5556, use: "Three Airflow 3 DAG files (or02–or04)" },
    { file: "README.md", bytes: 1278, use: "What each file is" },
  ],
  // Parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "foundations", title: "Part 1: Plan, doubts and foundations", sections: ["one-hour-plan", "doubts", "foundations"] },
    { slug: "sql", title: "Part 2: SQL", sections: ["sql"] },
    { slug: "python-spark", title: "Part 3: Python and Spark", sections: ["python", "spark"] },
    { slug: "orchestration-dbt", title: "Part 4: Orchestration and dbt", sections: ["orchestration", "dbt"] },
    { slug: "tables-streaming", title: "Part 5: Table formats and streaming", sections: ["table-formats", "streaming"] },
    { slug: "quality-cloud", title: "Part 6: Data quality and cloud platforms", sections: ["data-quality", "cloud-platforms"] },
    { slug: "interview", title: "Part 7: Troubleshooting and interview questions", sections: ["troubleshooting", "interview-questions"] },
    { slug: "design-plan", title: "Part 8: System design, HR round and study plan", sections: ["system-design", "hr-round", "study-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, foundations, sql, python, spark, orchestration, dbt, tableFormats, streaming,
    dataQuality, cloudPlatforms, troubleshooting, interviewQuestions, systemDesign, hrRound, studyPlan,
  ],
};
