// Data Engineer workbook: foundations. Two tasks run on the practice files.
import type { PrepSection } from "../types";
import { buildTask, checked, glossary, note, qa, S } from "./sources";

const B = "/prep/data-engineer";

export const foundations: PrepSection = {
  slug: "foundations",
  title: "Foundations",
  intro: "The words and ideas every other section uses: OLTP and OLAP, ETL and ELT, warehouse, lake and lakehouse, star schemas, slowly changing dimensions, partitioning and idempotency.",
  items: [
    qa("f01", {
      level: "Basic", title: "OLTP vs OLAP: what is the difference, with SynfraMart examples?", tags: ["oltp", "olap"],
      answer: "**OLTP (online transaction processing)** is the app's own database. It handles many small reads and writes, one order at a time: \"insert order O102045\", \"set its status to shipped\". It is built for fast, safe single-row changes, so its tables are normalised (no repeated data).\n\n**OLAP (online analytical processing)** is where you ask questions across many rows: \"revenue per category per day this month\". It reads millions of rows but only a few columns, so analytical stores keep data by column and are often denormalised (star schemas).\n\nData engineering is mostly the road between the two: copy data out of OLTP systems without slowing them down, and reshape it for OLAP. Never run heavy reports on the production OLTP database.",
      why: "This question opens many interviews. Use a concrete example from your own work, not a textbook definition.",
    }),
    qa("f02", {
      level: "Basic", title: "ETL vs ELT: when is each the right choice?", tags: ["etl", "elt"],
      answer: "**ETL (extract, transform, load):** transform the data on the way in, on a separate engine, then load the finished result. Good when the target is small or expensive, when raw data must not be stored (for example, personal data that must be masked first), or when the source needs heavy cleaning.\n\n**ELT (extract, load, transform):** load the raw data first, then transform it inside the warehouse or lakehouse with SQL (often dbt). Good when storage is cheap and the warehouse is strong, because you keep the raw copy and can rebuild any table later.\n\nMost modern teams do ELT for analytics, with a little transformation on the way in (types, masking). Say which you used and why.",
      mistake: ["Saying ELT is always better.", "Say when ETL still wins: data that must be masked before it lands, or a target that can't afford to store raw history."],
    }),
    note("f03", {
      level: "Basic", title: "Warehouse, lake and lakehouse", tags: ["warehouse", "lake", "lakehouse"],
      body: [
        { table: { columns: ["", "Data warehouse", "Data lake", "Lakehouse"], rows: [
          ["Stores", "Tables with a fixed schema", "Files of any kind (CSV, JSON, Parquet, images)", "Files in an open table format (Delta Lake, Apache Iceberg) on object storage"],
          ["Updates", "SQL INSERT, UPDATE, MERGE with transactions", "Rewrite files; no transactions by default", "Transactions, MERGE and time travel on the files"],
          ["Good for", "BI and reporting with strong SQL", "Cheap raw storage, ML, anything not yet modelled", "Both, on one copy of the data"],
          ["Examples", "BigQuery, Snowflake, Redshift, Fabric Data Warehouse", "S3, ADLS Gen2, Cloud Storage", "Databricks, Fabric OneLake, Iceberg tables in Athena, BigQuery or Snowflake"],
        ] } },
        { md: "The **medallion** naming many teams use: **bronze** = raw as received, **silver** = cleaned and deduplicated, **gold** = business tables for reports. It is a convention, not a product feature." },
      ],
      sources: [S.delta, S.iceberg, S.onelake, S.athenaIceberg, S.bqIceberg, S.sfIceberg],
      v: checked("Table-format support read on each product's docs page cited."), volatile: true,
    }),
    buildTask("f04", {
      level: "Intermediate", title: "Build a small star schema and ask a question across it", tags: ["star-schema", "duckdb", "task"],
      task: "Make a fact table of order lines (grain: one row per order line, cancelled orders excluded) and three dimensions: product, customer and date. Then show revenue by category for 6 November.",
      why: "Interviewers often ask you to sketch a star schema on a whiteboard. Building one once makes the words \"grain\", \"fact\" and \"dimension\" concrete.",
      after: [{ md: "**Read the result.** Fashion leads on 6 November because of the flash sale on one kurta (product P017): you will meet it again as the skewed key in [Spark](" + B + "/spark) sp07. The fact table has numbers you add up (quantity, revenue); dimensions have the words you group and filter by." }],
    }),
    qa("f05", {
      level: "Basic", title: "What does \"grain\" mean, and why decide it first?", tags: ["grain", "modelling"],
      answer: "The **grain** is what one row of a fact table means: \"one row per order line\", \"one row per order\", \"one row per customer per day\". Decide it before choosing columns, because it fixes what you can add up safely.\n\nIf the grain is one row per order line, summing `revenue_inr` is right but counting rows counts lines, not orders. If you mix grains in one table (some rows per order, some per line), every total becomes wrong in a way that is hard to see.",
      mistake: ["Joining a per-order table to a per-line table and then summing the order total.", "Each order's total is repeated once per line. Aggregate lines to the order grain first, or sum line revenue instead."],
    }),
    qa("f06", {
      level: "Basic", title: "Star schema vs snowflake schema", tags: ["star-schema", "snowflake-schema"],
      answer: "In a **star schema** each dimension is one wide table: `dim_product` holds product name, category and brand together. Queries need one join per dimension, which is simple and fast in column stores.\n\nIn a **snowflake schema** dimensions are normalised into more tables: `dim_product` points at `dim_category`, which points at `dim_department`. It saves a little storage and keeps one place to change a category name, but every query needs more joins.\n\nFor analytics, star schemas are the usual default. A snowflake schema is fine when a sub-dimension is large or shared by many dimensions. (Do not confuse it with Snowflake, the company.)",
    }),
    note("f07", {
      level: "Intermediate", title: "Slowly changing dimensions: type 1 and type 2", tags: ["scd", "modelling"],
      body: [
        { md: "A customer moves from Chennai to Kochi. What should yesterday's orders say?" },
        { table: { columns: ["Type", "What it does", "Yesterday's order shows", "Use when"], rows: [
          ["Type 1", "Overwrite the old value", "Kochi (history lost)", "Corrections, or when only today's value matters"],
          ["Type 2", "Close the old row (valid_to) and add a new row (valid_from, is_current)", "Chennai: the city at order time", "You must report by the value at the time of the event"],
        ] } },
        { md: "Type 2 makes the dimension's key per **version**, not per customer: facts store the version key (or you join on the customer id and the order time between valid_from and valid_to). The next task builds a type 2 table from `customer_updates.csv`; [dbt](" + B + "/dbt) db07 does the same with a dbt snapshot." },
      ],
    }),
    buildTask("f08", {
      level: "Intermediate", title: "Build an SCD type 2 customer table with window functions", tags: ["scd", "duckdb", "window-functions", "task"],
      task: "Stack the original customer rows and every change in `customer_updates.csv`, then give each version a `valid_from`, a `valid_to` (the next version's start) and `is_current`. Check the counts and show one customer who changed twice.",
      why: "SCD type 2 is one of the most asked modelling questions. Being able to write it with LEAD() shows you understand it, not just the name.",
      after: [{ md: "**Check it the way an interviewer would:** there must be exactly one current row per customer (400 of 400), and no gap or overlap between versions: each `valid_to` equals the next `valid_from`." }],
    }),
    qa("f09", {
      level: "Basic", title: "What is partitioning, and how do you choose the column?", tags: ["partitioning"],
      answer: "Partitioning stores a table in separate pieces by the value of one column, usually a date: all of 6 November in one place, 7 November in another. A query that filters on that column reads only the matching pieces (partition pruning), and a daily job can replace one day without touching the rest.\n\nChoose a column that most queries filter on and that has a modest number of values: the event date is the usual choice. Avoid high-cardinality columns such as customer id: you get millions of tiny files and slower queries. [Table formats](" + B + "/table-formats) tf02 shows pruning on Parquet files.",
      mistake: ["Partitioning by a column queries rarely filter on, or by hour when a day holds little data.", "Partition by the date most queries use; if a partition would be tiny, use a coarser one (day or month) and sort or cluster inside it."],
    }),
    qa("f10", {
      level: "Basic", title: "What does idempotent mean for a pipeline, and how do you make a load idempotent?", tags: ["idempotency"],
      answer: "A step is **idempotent** when running it twice gives the same result as running it once. Pipelines fail and get retried, and backfills re-run old days, so every load must survive a second run without doubling rows.\n\nThree common ways:\n\n1. **Replace the partition:** delete the run's day, then insert it again, in one transaction (the [daily sales DAG](" + B + "/orchestration) or02 does this).\n2. **MERGE (upsert) on a key:** update rows that exist, insert the new ones ([SQL](" + B + "/sql) sq10).\n3. **Track what was loaded:** a manifest of file names and checksums ([Python](" + B + "/python) py12).\n\nPlain `INSERT` of a whole file is not idempotent.",
      why: "Expect this word in almost every data engineering interview, usually as \"what happens if your job runs twice?\"",
    }),
    glossary("f11", {
      level: "Basic", title: "Plain-English glossary", tags: ["glossary"],
      terms: [
        { term: "Batch", meaning: "Processing a bounded chunk of data (a file, a day) at a time." },
        { term: "Streaming", meaning: "Processing events continuously as they arrive." },
        { term: "CDC (change data capture)", meaning: "Reading every insert, update and delete from a database's log, so other systems can copy the changes." },
        { term: "Backfill", meaning: "Running a pipeline for past dates, to fill gaps or rebuild after a fix." },
        { term: "Data interval", meaning: "The slice of time one pipeline run is responsible for (for example, all of 7 November)." },
        { term: "Upsert / MERGE", meaning: "Update a row if its key exists, insert it if not." },
        { term: "Schema evolution", meaning: "Changing a table's columns (adding, renaming, widening types) without breaking readers." },
        { term: "Partition pruning", meaning: "Skipping partitions a query's filter rules out." },
        { term: "Shuffle", meaning: "Moving rows between machines so that rows with the same key end up together (Spark)." },
        { term: "Skew", meaning: "One key holding far more rows than the others, so one task does most of the work." },
        { term: "Watermark", meaning: "How long a streaming job waits for late events before it closes a time window." },
        { term: "Data contract", meaning: "An agreement with a source team on columns, types, meaning and freshness." },
        { term: "Lineage", meaning: "Which tables and jobs a table was built from, and which depend on it." },
        { term: "SLA / SLO", meaning: "A promised (SLA) or targeted (SLO) level, for example \"sales table ready by 08:00 IST\"." },
      ],
    }),
    qa("f12", {
      level: "Intermediate", title: "What is the difference between a view, a table and a materialized view?", tags: ["modelling", "sql"],
      answer: "- A **view** stores only the query. Every read runs it again: always current, but slow if the query is heavy.\n- A **table** stores the result. Reads are fast, but it is only as fresh as its last rebuild.\n- A **materialized view** stores the result and the database keeps it up to date for you (fully or incrementally), within the limits each product documents.\n\nIn dbt the same choice is the model's `materialized` setting: the SynfraMart project uses views for staging models and tables for marts ([dbt](" + B + "/dbt) db08).",
    }),
  ],
};
