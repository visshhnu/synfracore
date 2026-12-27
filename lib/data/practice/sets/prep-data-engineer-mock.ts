// Data Engineer prep workbook: the 40-question mock test (PREP14,
// 2026-12-27). Original questions written with Claude for this workbook from
// its own sections; not real exam questions, not from any vendor/course
// material or exam dump. Domains: Foundations 4, SQL 7, Python 4, Spark 5,
// Orchestration 4, dbt 4, Table formats 4, Streaming 4, Data quality 2,
// Cloud platforms 2. Questions on the practice data match the workbook's run
// records (lib/data/prep/data-engineer/runs); changing facts were read in the
// official sources below on 2026-12-27. RAW keeps the correct option first
// for review; balanceAnswerPositions spreads the positions.
// Premium option B (owner, 2026-12-18): label only, no gating.
import type { PracticeQuestion, PracticeSet } from "../types";
import { balanceAnswerPositions } from "../balanceAnswerPositions";

const q = (n: number, domain: string, question: string, options: string[], explanation: string): PracticeQuestion => ({
  id: `prep-data-engineer-mock-${String(n).padStart(2, "0")}`, domain, question, options, correct: 0, explanation,
});

const RAW: PracticeQuestion[] = [
  q(1, "Foundations", "Which workload is OLAP rather than OLTP?", ["Revenue per category per day for the whole month", "Inserting one new order", "Updating one order's status to shipped", "Reading one customer's address at checkout"], "OLAP scans many rows and few columns to answer questions. OLTP handles many small single-row reads and writes."),
  q(2, "Foundations", "A fact table's grain is \"one row per order line\". What can you safely sum?", ["Line revenue (quantity × unit price)", "The order header total on every line", "The count of rows, as a count of orders", "The customer's lifetime value on every line"], "At line grain, the header total repeats once per line. Summing it overstates revenue, and row counts are lines, not orders."),
  q(3, "Foundations", "What does SCD type 2 do when a customer moves city?", ["Closes the old row and adds a new row with its own valid-from date", "Overwrites the city in place", "Deletes the customer and inserts them again", "Adds a column called previous_city"], "Type 2 keeps history, so old orders can show the city at order time. Type 1 overwrites and loses history."),
  q(4, "Foundations", "Which load is idempotent?", ["Delete the run's day, then insert it again, in one transaction", "INSERT the whole file every run", "Append the file and deduplicate next month", "Insert only if the job has not failed before"], "Replacing the partition gives the same result however many times it runs. A plain insert doubles the rows on a retry."),
  q(5, "SQL", "orders.csv has 2,065 rows, 2,040 distinct rows and 2,000 order ids. What does SELECT DISTINCT leave?", ["2,040 rows: exact copies go, older versions of an order stay", "2,000 rows, one per order", "2,065 rows", "25 rows"], "DISTINCT removes identical rows only. Keeping one version per order needs row_number() over the order id, newest first."),
  q(6, "SQL", "Three products tie for second place. Which function gives 1, 2, 2, 2, 3?", ["dense_rank()", "rank()", "row_number()", "ntile(3)"], "rank() would give 1, 2, 2, 2, 5. row_number() breaks ties arbitrarily."),
  q(7, "SQL", "Why did NOT IN return zero customers while NOT EXISTS returned 115?", ["The subquery returned NULL customer ids, and x NOT IN a list containing NULL is never true", "NOT IN is slower", "NOT EXISTS ignores duplicates", "DuckDB does not support NOT IN"], "Guest events have no customer_id. Use NOT EXISTS or an anti join when the subquery column can be NULL."),
  q(8, "SQL", "A MERGE updates matched rows with no extra condition. What can go wrong?", ["An older or repeated batch overwrites newer data", "New rows are never inserted", "The MERGE fails on the second run", "Indexes are dropped"], "Add a condition such as target.updated_at < source.updated_at, so only newer versions replace a row."),
  q(9, "SQL", "A 3-row moving average spans 1, 2, 3 and 5 November because the 4th failed to load. Which frame fixes it?", ["RANGE BETWEEN INTERVAL 2 DAY PRECEDING AND CURRENT ROW", "ROWS BETWEEN 2 PRECEDING AND CURRENT ROW", "ROWS UNBOUNDED PRECEDING", "No frame clause at all"], "ROWS counts rows, so a missing day stretches the window. RANGE uses the date values, so it covers exactly 3 calendar days."),
  q(10, "SQL", "Orders between 00:00 and 05:30 IST appear on the previous day in a report. Why?", ["The report groups by UTC date, and India is UTC+05:30", "The orders were cancelled", "The database clock is wrong", "Window functions shift dates"], "Pick the reporting time zone once, in one model, and use it everywhere."),
  q(11, "SQL", "In a query plan, the filter status = 'delivered' appears inside the orders scan. What does that mean?", ["The filter was pushed down, so fewer rows reach the join", "The filter runs after the join", "The filter is ignored", "The table is scanned twice"], "Pushing filters into the scan is one of the optimiser's main tools. Fewer rows enter the expensive steps."),
  q(12, "Python", "In pandas 3, df[\"city\"].fillna(\"Unknown\", inplace=True) leaves the NULL in place. Why?", ["Copy-on-Write: the chained call changes a temporary copy, not df", "fillna was removed", "inplace only works on numbers", "The column is read-only"], "Assign the result back: df[\"city\"] = df[\"city\"].fillna(\"Unknown\")."),
  q(13, "Python", "What does a Polars lazy plan's \"PROJECT 5/7 COLUMNS\" line tell you?", ["The scan will read only the 5 columns the query uses", "Five rows were sampled", "Two columns failed to parse", "The query ran 5 of 7 steps"], "Lazy plans let the engine push column choices and filters down into the file scan."),
  q(14, "Python", "Reading a file bigger than memory in chunks, what should you keep between chunks?", ["A small running result, such as units per product", "Every chunk, to concatenate at the end", "Nothing: process only the last chunk", "A copy of the file in memory"], "Concatenating all chunks loads the whole file anyway. Reduce each chunk, then combine the small results."),
  q(15, "Python", "Which errors should a retry wrapper retry?", ["Temporary ones such as timeouts, with backoff and jitter", "Every error, immediately", "Only \"bad request\" errors", "None: retries hide bugs"], "Bad requests fail the same way every time. Temporary errors may succeed later, so wait longer each time and stop after a limit."),
  q(16, "Spark", "What starts a Spark job?", ["An action such as count, write or collect", "Calling filter", "Creating a SparkSession", "Defining a schema"], "Transformations only build a plan. An action makes Spark optimise and run it."),
  q(17, "Spark", "Which operation does NOT cause a shuffle?", ["filter", "groupBy with an aggregate", "a sort-merge join", "distinct"], "filter is narrow: each partition is processed on its own. The others move rows by key across the cluster."),
  q(18, "Spark", "On the flash-sale day one product has 26 times the median key's lines. What do you expect in a shuffle on that key?", ["One task runs far longer than the others", "All tasks speed up", "The job skips that key", "Spark broadcasts the key automatically"], "All rows of a key go to one task. Fix it with AQE skew handling, broadcasting, or salting the hot key."),
  q(19, "Spark", "What is the default of spark.sql.autoBroadcastJoinThreshold?", ["10 MB", "1 GB", "200 MB", "Broadcasting is off by default"], "Below that size Spark can broadcast a join side. With AQE it can also switch to a broadcast join at run time."),
  q(20, "Spark", "Which Java versions does Spark 4.3.0 run on?", ["Java 17, 21 or 25", "Java 8 or 11", "Java 11 only", "Any Java from 8 onwards"], "Spark 4 dropped Java 8 and 11. Old setup guides that install Java 8 are out of date."),
  q(21, "Orchestration", "In Airflow 3, a DAG has schedule=\"30 2 * * *\". What is {{ ds }} for the run on 8 November at 02:30 UTC?", ["2026-11-08, because cron strings use CronTriggerTimetable with a zero-width interval", "2026-11-07, as in Airflow 2", "Empty: ds was removed", "2026-11-09"], "Use CronDataIntervalTimetable when each run must process the day before it."),
  q(22, "Orchestration", "A sensor waits up to two hours for a file. Which mode frees the worker slot between checks?", ["reschedule", "poke", "eager", "blocking"], "poke holds the slot the whole time. Deferrable sensors free it completely."),
  q(23, "Orchestration", "What should a task pass to the next task through XCom?", ["A small value such as a file path or a row count", "The whole DataFrame", "The database connection", "Nothing: tasks cannot share values"], "XCom lives in the metadata database and is for small values. Pass a pointer to the data, not the data."),
  q(24, "Orchestration", "Airflow 3 removed SLAs. What replaces them?", ["Deadline Alerts", "Datasets", "Pools", "Sensors"], "Deadline Alerts arrived in Airflow 3.1, marked experimental. Datasets were renamed Assets."),
  q(25, "dbt", "What does dbt build do that dbt run does not?", ["Runs models, tests, snapshots and seeds in DAG order, testing each model before its children", "Deploys to production", "Loads raw data from sources", "Creates the warehouse"], "A failing test on a parent stops its children, so bad data does not flow downstream."),
  q(26, "dbt", "An incremental model filters updated_at > max(updated_at). What does it miss?", ["Late updates whose timestamp is older than the newest row loaded", "New orders", "Rows with NULL customer ids", "Nothing"], "Re-process a look-back window and let the unique key replace rows, or full-refresh on a schedule."),
  q(27, "dbt", "Snapshots ran on 1 and 7 November; a customer changed twice in between. What does the snapshot show?", ["Only the first and last states: the middle change is lost", "All three states", "Only the last state", "An error"], "A snapshot records the state when it runs. To keep every change, read the source's change log (CDC)."),
  q(28, "dbt", "Which is not one of dbt's four built-in generic tests?", ["freshness_window", "unique", "relationships", "accepted_values"], "The four are unique, not_null, accepted_values and relationships. Source freshness is configured separately."),
  q(29, "Table formats", "What does Delta Lake or Apache Iceberg add on top of Parquet files?", ["A log or metadata tree of each version's files: ACID commits, MERGE and time travel", "Row-based storage", "A new compression codec", "A query engine"], "The files stay Parquet. The table format tracks which files make up each version of the table."),
  q(30, "Table formats", "After an UPDATE, version 0 of the Delta table still shows the old values. Why?", ["Delta wrote new files and kept the old ones until VACUUM removes them", "The UPDATE failed", "Version 0 is cached", "Delta updates rows in place"], "Time travel reads older versions from files that the log still lists. The default VACUUM retention is 7 days."),
  q(31, "Table formats", "Thirty tiny appends made 30 files. What fixes the read cost?", ["Compaction (OPTIMIZE), then VACUUM or snapshot expiry", "More partitions", "A bigger cluster", "Converting to CSV"], "Compaction rewrote the 30 files into 1 with the same 120 rows. Cleanup removes unreferenced files later."),
  q(32, "Table formats", "Adding a column to an Iceberg table rewrote no files. How do old rows read the new column?", ["As NULL, because Iceberg tracks columns by id", "As an empty string", "The read fails", "As the column's default from the file footer"], "Column ids also make renames and reorders safe."),
  q(33, "Streaming", "What does Kafka guarantee about ordering?", ["Order within a partition only", "Order across the whole topic", "Order across all topics", "No ordering at all"], "Key events by the entity whose order matters, so they land in one partition."),
  q(34, "Streaming", "A new consumer group starts with default settings. Where does it begin reading?", ["At the end: auto.offset.reset defaults to latest", "At the oldest kept event", "At offset 0 always", "It fails until configured"], "Set earliest for a loader that needs the history."),
  q(35, "Streaming", "With a 30-minute watermark, 76 late events were dropped. What is the trade-off of a longer watermark?", ["More late events kept, but windows and state stay open longer", "Fewer events kept", "Lower latency", "Exactly-once delivery"], "Choose the watermark from measured lateness and send dropped events to a correction path."),
  q(36, "Streaming", "Applying CDC events in arrival order left one order with an old version. What is the fix?", ["Apply changes in the source's log order (lsn), keyed by primary key", "Apply them in random order", "Ignore update events", "Apply only snapshot events"], "Arrival order can differ from commit order. The log position is the source of truth."),
  q(37, "Data quality", "At 09:00 the clickstream's newest event is nearly 9 hours old, against a 2-hour limit. Every job succeeded. What failed?", ["Freshness: the feed stopped, though the jobs ran", "Schema", "Uniqueness", "Nothing"], "Measure freshness on the data's own timestamp, not on the job's last success."),
  q(38, "Data quality", "Why compare a day's volume to a trailing median rather than an average?", ["One unusual day moves the median much less", "Medians are faster", "Averages need more data", "Medians ignore zeros"], "A robust baseline keeps the check from firing on normal swings or after a single odd day."),
  q(39, "Cloud platforms", "Where does Microsoft Fabric keep its data?", ["OneLake, which stores tables as Delta Parquet or Iceberg", "ADLS Gen1", "Each workload's own private copy", "Azure SQL Database only"], "One copy serves Spark, the SQL engine and Power BI. ADLS Gen1 is retired."),
  q(40, "Cloud platforms", "Which certification is current for data engineers on Microsoft Fabric?", ["DP-700", "DP-203", "AZ-900", "DAS-C01"], "DP-203 retired on 31 March 2025. DAS-C01 is a retired AWS exam."),
];

export const prepDataEngineerMock: PracticeSet = {
  slug: "prep-data-engineer-mock",
  title: "Data Engineer Interview Mock Test (Prep Workbook)",
  academy: "data",
  technology: "spark",
  level: "Intermediate",
  premiumLabel: true,
  lastVerified: "2026-12-27",
  sources: [
    { label: "DuckDB docs: MERGE INTO statement", url: "https://duckdb.org/docs/stable/sql/statements/merge_into" },
    { label: "pandas: what's new in 3.0.0", url: "https://pandas.pydata.org/docs/whatsnew/v3.0.0.html" },
    { label: "Spark docs: performance tuning", url: "https://spark.apache.org/docs/latest/sql-performance-tuning.html" },
    { label: "Spark docs: overview", url: "https://spark.apache.org/docs/latest/" },
    { label: "Airflow docs: upgrading to Airflow 3", url: "https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html" },
    { label: "Airflow docs: timetables", url: "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/timetable.html" },
    { label: "Airflow docs: sensors", url: "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/sensors.html" },
    { label: "Airflow docs: Deadline Alerts", url: "https://airflow.apache.org/docs/apache-airflow/stable/howto/deadline-alerts.html" },
    { label: "dbt docs: dbt build", url: "https://docs.getdbt.com/reference/commands/build" },
    { label: "dbt docs: data tests", url: "https://docs.getdbt.com/docs/build/data-tests" },
    { label: "dbt docs: snapshots", url: "https://docs.getdbt.com/docs/build/snapshots" },
    { label: "Delta Lake docs: table utility commands", url: "https://docs.delta.io/delta-utility/" },
    { label: "Apache Iceberg docs", url: "https://iceberg.apache.org/docs/latest/" },
    { label: "Apache Kafka 4.4 docs: design", url: "https://kafka.apache.org/44/design/design/" },
    { label: "Apache Kafka 4.4 docs: consumer configs", url: "https://kafka.apache.org/44/configuration/consumer-configs/" },
    { label: "Microsoft Learn: OneLake", url: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview" },
    { label: "Microsoft Learn: Fabric Data Engineer Associate", url: "https://learn.microsoft.com/en-us/credentials/certifications/fabric-data-engineer-associate/" },
    { label: "Microsoft Learn: Azure Data Engineer Associate (retired)", url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-data-engineer/" },
  ],
  questions: balanceAnswerPositions(RAW, "prep-data-engineer-mock"),
};
