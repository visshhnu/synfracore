// Data Engineer workbook: Parquet and the open table formats (Delta Lake,
// Apache Iceberg). tf02 is re-run on every predeploy; tf04, tf05 and tf08
// were run once with delta-rs and pyiceberg.
import type { PrepSection } from "../types";
import { buildTask, checked, note, onceTask, qa, S } from "./sources";

const B = "/prep/data-engineer";

export const tableFormats: PrepSection = {
  slug: "table-formats",
  title: "Parquet, Delta Lake and Apache Iceberg",
  intro: "Why columnar files, how partitioning and file statistics skip data, and what a table format (Delta Lake, Apache Iceberg) adds on top of Parquet: transactions, updates, time travel, schema evolution and compaction. Runs use `pip install duckdb deltalake \"pyiceberg[sql-sqlite,pyarrow]\"`: no Spark, no cloud.",
  items: [
    qa("tf01", {
      level: "Basic", title: "Why are analytics files columnar?", tags: ["parquet", "columnar"],
      answer: "A row file (CSV, a row database page) stores all columns of one row together. A **columnar** file such as Parquet stores each column's values together, in chunks.\n\nFor analytics that wins three ways:\n\n1. A query reading 3 of 40 columns reads only those 3.\n2. Values of one column look alike, so they compress very well (dictionary and run-length encoding).\n3. Each chunk keeps **min/max statistics**, so a filter can skip chunks whose range cannot match.\n\nThe cost: writing or updating one row is expensive, which is why OLTP databases stay row-based.",
      sources: [S.parquet], v: checked("Parquet layout read in the Apache Parquet docs."),
    }),
    buildTask("tf02", {
      level: "Intermediate", title: "Partitioned Parquet: write it, prune it, read its statistics", tags: ["parquet", "partitioning", "duckdb", "task"],
      task: "Write the orders as Parquet partitioned by IST order date (Hive-style `order_date=…` folders), count 6 November's orders through the partition filter, and read the min/max statistics of one column from that day's file.",
      after: [{ md: "**Seven folders, one per day.** A filter on `order_date` reads one folder; the engine never opens the other six. Inside a file, row-group statistics (min `cancelled`, max `shipped` for `status`) let it skip row groups too. Partition by a low-cardinality column most queries filter on ([Foundations](" + B + "/foundations) f09); within a partition, sorting by another filter column makes the statistics tighter." }],
    }),
    qa("tf03", {
      level: "Intermediate", title: "What does a table format add on top of Parquet files?", tags: ["delta-lake", "iceberg", "lakehouse"],
      answer: "A folder of Parquet files has no idea which files belong to the table right now. A **table format** keeps a log or metadata tree that lists the table's files for each version (a **snapshot**). From that one idea come:\n\n- **ACID transactions:** a write is visible all at once or not at all; readers never see half a job.\n- **UPDATE, DELETE and MERGE** on files that are immutable (new files are written, old ones are dropped from the next version).\n- **Time travel:** read the table as of an older version.\n- **Schema evolution:** add or rename columns without rewriting old files.\n- **File-level statistics in metadata**, so planning a query does not have to list and open every file.\n\nThe two most used formats are **Delta Lake** (a transaction log in `_delta_log/`) and **Apache Iceberg** (a tree of metadata, manifest lists and manifests, tracked by a **catalog**).",
      sources: [S.delta, S.iceberg, S.icebergSpec], v: checked("Read in the Delta Lake and Apache Iceberg docs cited."),
    }),
    onceTask("tf04", {
      level: "Intermediate", title: "Delta Lake: write, update, time travel", tags: ["delta-lake", "time-travel", "task"],
      task: "With delta-rs (the `deltalake` Python package, no Spark), write the 8 November batch as a Delta table, update every `placed` order to `confirmed`, then read the current version and version 0.",
      sources: [S.delta, S.deltaUtil],
      after: [{ md: "The update made **version 1**; version 0 still shows 100 `placed` orders, because Delta wrote new files and only the log moved on. History lists `UPDATE` then `WRITE` (newest first). Old files stay until `VACUUM` removes files no longer needed by recent versions (default retention: 7 days), and after that you cannot time travel past the retention." }],
    }),
    onceTask("tf05", {
      level: "Intermediate", title: "Apache Iceberg: catalog, append, schema evolution, snapshots", tags: ["iceberg", "schema-evolution", "task"],
      task: "With pyiceberg and a local SQLite catalog, create an orders table from 100 rows, add a `channel` column, append the other 30 rows with the new column, then read the current table and the first snapshot.",
      sources: [S.iceberg, S.icebergSpec],
      after: [{ md: "**Adding a column rewrote nothing:** the 100 old rows simply read `channel` as null. Iceberg tracks columns by id, not by name or position, which is what makes renames and reorders safe too. The **catalog** (here a SQLite file; in production, for example, AWS Glue Data Catalog or a REST catalog service) holds the pointer to the table's current metadata; the commit that moves that pointer is the transaction." }],
    }),
    note("tf06", {
      level: "Intermediate", title: "Delta Lake vs Apache Iceberg (and where each is native)", tags: ["delta-lake", "iceberg", "comparison"],
      body: [
        { table: { columns: ["", "Delta Lake", "Apache Iceberg"], rows: [
          ["Metadata", "A transaction log (`_delta_log/`) of JSON commits with Parquet checkpoints", "Metadata file → manifest list → manifests, with a catalog holding the current pointer"],
          ["Native on", "Databricks; Microsoft Fabric OneLake (also stores Iceberg); Azure Databricks defaults to Delta", "AWS Athena and Glue, BigQuery (Apache Iceberg managed tables), Snowflake Iceberg tables"],
          ["Partitioning", "Partition columns, or liquid clustering (no fixed partitions)", "Hidden partitioning with transforms (for example `day(order_ts)`), and partition evolution"],
          ["Interoperability", "UniForm lets Iceberg clients read a Delta table (read-only from the Iceberg side)", "Readable by many engines through a shared catalog"],
        ] } },
        { md: "In an interview, avoid \"X is better\". Say which engines and catalogs the team already uses, and that both now read each other's tables in many places." },
      ],
      sources: [S.delta, S.iceberg, S.onelake, S.deltaAzure, S.athenaIceberg, S.bqIceberg, S.sfIceberg, S.uniform, S.deltaCluster],
      v: checked("Each support claim read on the product docs page cited."), volatile: true,
    }),
    qa("tf07", {
      level: "Advanced", title: "MERGE on a table format: what happens to the files?", tags: ["merge", "delta-lake", "iceberg"],
      answer: "Files are immutable, so an update cannot change a row in place. Two strategies:\n\n- **Copy-on-write:** every file holding a changed row is rewritten with the change. Reads stay fast; writes are costly when a few changes touch many files.\n- **Merge-on-read:** the write records which rows are deleted (Delta's **deletion vectors**, Iceberg's delete files) and writes the new versions separately; readers combine them. Writes are cheap; reads pay a little until compaction folds the changes in.\n\nTo keep MERGE fast: filter the target by partition or cluster key in the `ON` clause, so the engine only scans the files that can match.",
      sources: [S.deltaDv, S.icebergSpec], v: checked("Deletion vectors read in the Delta Lake docs; delete files in the Iceberg spec."),
    }),
    onceTask("tf08", {
      level: "Intermediate", title: "The small-files problem, and compaction", tags: ["small-files", "compaction", "delta-lake", "task"],
      task: "Append 4 rows at a time, 30 times (as a stream writing every minute would), then run compaction (`OPTIMIZE`). How many files are there before and after?",
      sources: [S.deltaUtil],
      after: [{ md: "**30 files became 1, with the same 120 rows.** Every query had been opening 30 files for 120 rows. Streaming and frequent micro-batches always create small files; plan a compaction job (Delta `OPTIMIZE`, Iceberg's `rewrite_data_files`) and then `VACUUM` (or Iceberg's snapshot expiry) to delete the files that are no longer referenced." }],
    }),
    qa("tf09", {
      level: "Advanced", title: "Partitioning vs clustering (Z-order, liquid clustering, BigQuery clustering)", tags: ["partitioning", "clustering"],
      answer: "**Partitioning** splits data into separate folders or partitions by a column's value: great pruning on that column, but each value is fixed in the layout, and too many values make tiny files.\n\n**Clustering** sorts or co-locates rows by one or more columns **inside** files, so min/max statistics become tight and filters skip files. Examples: Delta **liquid clustering** (since Delta 3.1.0, up to 4 clustering columns, can be changed later without rewriting the layout by hand), Z-ordering, and **BigQuery clustered tables** (up to 4 clustering columns; BigQuery partitions on a single column only).\n\nA common design: partition by date (or not at all, for small tables), cluster by the next most-filtered columns (customer, product).",
      sources: [S.deltaCluster, S.bqCluster, S.bqPartition], v: checked("Limits read in the Delta Lake clustering docs and the BigQuery partitioned and clustered table docs."), volatile: true,
    }),
    qa("tf10", {
      level: "Intermediate", title: "Time travel: what is it for, and what does it cost?", tags: ["time-travel", "recovery"],
      answer: "Reading a table as of an older version or timestamp. Uses:\n\n- **Undo a bad load:** restore or re-read the version before it.\n- **Reproduce a report** exactly as it was on a given day.\n- **Debug:** diff two versions to see what a job changed.\n\nThe cost is storage: old files are kept until cleaned up. Each product caps it: Delta keeps old files until `VACUUM` (default retention 7 days); Snowflake Time Travel defaults to 1 day and goes up to 90 days on Enterprise edition. Time travel is not a backup: when retention passes or the table is dropped, the history goes too.",
      sources: [S.deltaUtil, S.sfTimeTravel], v: checked("Retention defaults read in the Delta Lake utility docs and the Snowflake Time Travel docs."), volatile: true,
    }),
  ],
};
