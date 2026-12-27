// Data Engineer workbook: Python for pipelines (pandas 3, Polars, PyArrow and
// the standard library). Tasks run on the practice files.
import type { PrepSection } from "../types";
import { buildTask, checked, note, qa, S } from "./sources";

const B = "/prep/data-engineer";

export const python: PrepSection = {
  slug: "python",
  title: "Python for pipelines",
  intro: "The Python a data engineer writes every week: typed loads with pandas, lazy queries with Polars, chunked reads of big files, JSON Lines, row validation, retries, structured logs, Parquet and a load manifest. All tasks run on the practice files with `pip install duckdb pandas polars pyarrow`. For Python basics, see the site's [Python lessons](/academies/data/python-mis).",
  items: [
    note("py01", {
      level: "Basic", title: "pandas, Polars, DuckDB or Spark: which one for which job?", tags: ["tools", "choice"],
      body: [
        { table: { columns: ["Tool", "Runs on", "Good for", "Watch out for"], rows: [
          ["pandas", "One machine, in memory, mostly one CPU core", "Small to medium data, the widest set of libraries, notebooks", "Memory: a frame often needs several times the file size"],
          ["Polars", "One machine, all cores; lazy plans", "Medium data, fast transforms, a query optimiser in Python", "A different API from pandas; fewer integrations"],
          ["DuckDB", "One machine, in process, SQL", "SQL over CSV and Parquet files without a server; larger-than-memory queries", "Single writer; not a shared multi-user database"],
          ["Spark", "A cluster (or local mode)", "Data too big for one machine, and the platforms built on it (Databricks, EMR, Fabric)", "Start-up cost and shuffle tuning; overkill for small data"],
        ] } },
        { md: "A good interview answer starts from the size of the data and where it lives, not from a favourite tool. Many teams use DuckDB or Polars for anything that fits on one machine and Spark only above that." },
      ],
      sources: [S.polarsLazy, S.sparkHome],
      v: checked("Each tool's scope read on the docs cited."),
    }),
    buildTask("py02", {
      level: "Basic", title: "Load a CSV with explicit types in pandas, then deduplicate", tags: ["pandas", "dtypes", "dedup", "task"],
      task: "Read `orders.csv` with a type for each column (string ids, category for low-cardinality text, parsed timestamps), keep the newest version of each order, and total the non-cancelled orders by channel.",
      why: "Letting pandas guess types is how ids lose leading zeros and how a column of numbers becomes text after one bad row. Explicit types also save memory.",
      after: [{ md: "The timestamps keep their `+05:30` offset (`UTC+05:30` in the dtype). Sorting by `updated_at` and keeping the last row per `order_id` is the pandas form of [SQL](" + B + "/sql) sq02." }],
    }),
    buildTask("py03", {
      level: "Intermediate", title: "The same job in Polars, lazily: read the plan", tags: ["polars", "lazy", "task"],
      task: "Write the same dedup and channel totals with `pl.scan_csv` (lazy), print the optimised plan's scan lines, then collect the result.",
      sources: [S.polarsLazy],
      after: [{ md: "`PROJECT 5/7 COLUMNS`: the optimiser saw that two columns are never used and will not read them. A lazy plan lets the engine push filters and column choices down to the scan, which an eager `read_csv` cannot do. The totals match py02 exactly." }],
    }),
    buildTask("py04", {
      level: "Intermediate", title: "A file bigger than memory: read in chunks and aggregate as you go", tags: ["pandas", "chunks", "memory", "task"],
      task: "Read `order_items.csv` 1,000 rows at a time and keep a running total of units per product, as if the file did not fit in memory. Show the top 5 products.",
      mistake: ["Appending every chunk to a list and calling `pd.concat` at the end.", "That loads the whole file anyway. Reduce each chunk to a small result (here, units per product) and combine the small results."],
      after: [{ md: "P017 (the flash-sale kurta) is far ahead: the same skew [Spark](" + B + "/spark) sp07 measures per partition. For files much bigger than this, the next step is DuckDB or Polars streaming, which do the chunking for you." }],
    }),
    buildTask("py05", {
      level: "Intermediate", title: "JSON Lines with Polars: parse, drop repeated events, count", tags: ["polars", "json", "clickstream", "task"],
      task: "Read `clickstream.jsonl`, count lines and unique `event_id`s, then count events by type and by device after removing repeats.",
      after: [{ md: "40 events arrived twice: mobile apps retry when a request times out, so **at-least-once** delivery is normal. Deduplicate on an event id the sender creates, never on the arrival time. [Streaming](" + B + "/streaming) st11 does the same inside a streaming window." }],
    }),
    buildTask("py06", {
      level: "Intermediate", title: "Validate rows before loading: reject with a reason, keep going", tags: ["validation", "data-quality", "task"],
      task: "Check every row of the 8 November batch (status from a fixed list, a positive total, a parseable timestamp). Load the valid rows, and write each bad row with its line number and reason instead of stopping the whole load.",
      why: "One bad row should not stop a whole day's load, and it must not disappear silently either. A reject file with reasons gives the source team something to fix.",
      after: [{ md: "Two rows fail: a typo in the status and a negative total. In a real pipeline the rejects go to a quarantine table with the run id, and an alert fires when the reject count passes a threshold ([Data quality](" + B + "/data-quality))." }],
    }),
    buildTask("py07", {
      level: "Intermediate", title: "Retries with exponential backoff and jitter", tags: ["retries", "api", "task"],
      task: "Wrap a flaky API call so that it retries up to 4 times, waiting about 0.5 s, 1 s, 2 s … with random jitter, and only for errors worth retrying (timeouts, not \"bad request\").",
      mistake: ["Retrying every error at once, in a tight loop.", "Retry only temporary errors, wait longer each time, add jitter so many clients don't retry together, and stop after a limit. Make the call itself safe to repeat (idempotent)."],
      after: [{ md: "The seed is fixed, so the waits are the same on every run. Orchestrators also retry whole tasks (Airflow's `retries` and `retry_delay`); retry inside the code for one call, and in the orchestrator for the whole step." }],
    }),
    buildTask("py08", {
      level: "Basic", title: "Structured logs: one JSON object per line, with the run id", tags: ["logging", "observability", "task"],
      task: "Log the load's steps as JSON lines, each with a `run_id`, so a log search can show one run's whole story.",
      after: [{ md: "`rows: 65` is 25 exact copies plus 40 older versions (sq01). Counts in logs are how you notice a quiet change in the data before anyone asks." }],
    }),
    buildTask("py09", {
      level: "Intermediate", title: "pandas 3: why chained `inplace` changes stopped working", tags: ["pandas", "copy-on-write", "task"],
      task: "Fill a missing city with `df[\"city\"].fillna(\"Unknown\", inplace=True)`, count missing values, then do it again by assigning the result back.",
      sources: [S.pandas3],
      mistake: ["`df[\"col\"].fillna(..., inplace=True)` or `df[\"col\"][mask] = value` in pandas 3.", "Under Copy-on-Write (the default since pandas 3.0) these change a temporary copy, and the frame stays the same. Assign back: `df[\"col\"] = df[\"col\"].fillna(...)`, or use `df.loc[mask, \"col\"] = value`."],
      after: [{ md: "Old tutorials (and some lessons written before 2026) still use the chained form. Also gone or changed in recent pandas: `fillna(method=\"ffill\")` (use `ffill()`) and `DataFrame.applymap` (renamed `DataFrame.map` in 2.1). Check the release notes for the version you run." }],
    }),
    qa("py10", {
      level: "Intermediate", title: "CSV, JSON, Parquet, Avro: which format for which job?", tags: ["formats", "parquet", "avro"],
      answer: "- **CSV:** human-readable and universal, but no types, no schema, and quoting bugs. Fine for small exports and hand-offs.\n- **JSON / JSON Lines:** nested data and events; self-describing but large and slow to parse.\n- **Parquet:** columnar, compressed, typed, with min/max statistics per row group, so engines read only the columns and row groups they need. The default for analytics files and for Delta Lake and Iceberg tables.\n- **Avro:** row-based with an embedded schema and good schema-evolution rules. Common for Kafka messages and row-at-a-time writes.\n\nRule of thumb: Avro (or Protobuf) on the wire, Parquet at rest.",
      sources: [S.parquet],
      v: checked("Parquet layout (row groups, column chunks, statistics) read in the Apache Parquet docs."),
    }),
    buildTask("py11", {
      level: "Intermediate", title: "Write Parquet with row groups, then read only the metadata", tags: ["parquet", "pyarrow", "task"],
      task: "Convert `orders.csv` to Parquet with zstd compression and 500-row row groups. Without reading the data, print the row count, the schema and the min/max statistics of one column in the first row group.",
      sources: [S.parquet],
      after: [{ md: "**Two things to notice.** PyArrow inferred the types and converted the `+05:30` timestamps to UTC (`tz=UTC`): the instant is the same, the display is not, which is why sq19 picks the reporting time zone in one place. And the min/max statistics are what lets an engine skip a row group whose range cannot match the filter." }],
    }),
    buildTask("py12", {
      level: "Intermediate", title: "Load each file once: a manifest of file name and checksum", tags: ["idempotency", "manifest", "task"],
      task: "Keep a manifest of loaded files (name plus SHA-256). Run the loader twice, then append a row to one file and run it again: only new or changed files should load.",
      after: [{ md: "The second run loads nothing, so re-running after a failure is safe. A changed checksum means the source re-sent a file: decide whether that is a correction (replace that file's rows) or an error (stop and alert). Many managed loaders keep the same kind of file-level load history for you; the idea is the same." }],
    }),
  ],
};
