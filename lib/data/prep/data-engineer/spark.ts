// Data Engineer workbook: Apache Spark. Spark could not run on the build
// machine (no full Java runtime), so Spark code is reviewed against the Spark
// 4.3.0 docs, not executed. sp07 measures skew with DuckDB, and is run.
import type { PrepSection } from "../types";
import { buildTask, checked, CHECKED, note, qa, S, sparkTask } from "./sources";

const B = "/prep/data-engineer";
const sparkDocs = checked("Read in the Spark 4.3.0 docs cited.");

export const spark: PrepSection = {
  slug: "spark",
  title: "Apache Spark",
  intro: "How Spark runs a job (driver, executors, stages, tasks), lazy evaluation, shuffles, joins, skew, partitions and small files, caching and Adaptive Query Execution. The code is PySpark for Spark 4.3.0; it was **reviewed against the Spark docs, not executed** (no full Java runtime on the build machine), and each task says what result to expect from the matching DuckDB run. To run it: `pip install pyspark` plus a Java 17, 21 or 25 runtime.",
  items: [
    qa("sp01", {
      level: "Basic", title: "Driver, executors, jobs, stages and tasks: how does Spark run your code?", tags: ["architecture"],
      answer: "- The **driver** runs your program, builds the plan and hands out work.\n- **Executors** are worker processes on the cluster's machines; each has cores (task slots) and memory.\n- An **action** (`count`, `write`, `collect`) starts a **job**.\n- Spark splits the job into **stages** at every shuffle (a point where rows must move between machines).\n- Each stage runs as many **tasks** as it has partitions, one task per partition, in parallel on the executors' cores.\n\nSo \"why is my job slow?\" usually means \"which stage is slow, and is one of its tasks much slower than the rest?\": the Spark UI shows exactly that.",
      sources: [S.sparkCluster], v: sparkDocs,
    }),
    qa("sp02", {
      level: "Basic", title: "Transformations vs actions, and lazy evaluation", tags: ["lazy", "basics"],
      answer: "**Transformations** (`select`, `filter`, `join`, `groupBy`) return a new DataFrame and do no work yet; Spark only records them in a plan. **Actions** (`count`, `show`, `collect`, `write`) make Spark optimise the whole plan and run it.\n\nBecause it is lazy, Spark can push filters down to the scan, drop unused columns and choose join strategies for the whole query. The cost: each action runs the plan again from the source unless you cache. Calling `count()` after every step \"to check\" can run the job many times.",
      mistake: ["Calling `df.count()` or `df.show()` between steps in a production job.", "Each one is a full job. Check counts once, at the end, or log them from the written output."],
    }),
    qa("sp03", {
      level: "Intermediate", title: "What is a shuffle, and which operations cause one?", tags: ["shuffle", "performance"],
      answer: "A **shuffle** moves rows across the network so that rows with the same key land in the same partition. It writes to disk on one side and reads over the network on the other, so it is usually the slowest part of a job.\n\nWide operations shuffle: `groupBy`/aggregations, `join` (unless one side is broadcast), `distinct`, `orderBy`, `repartition`, window functions with `partitionBy`. Narrow operations do not: `select`, `filter`, `withColumn`, `union`, `coalesce` (to fewer partitions).\n\nThe number of partitions after a shuffle is set by `spark.sql.shuffle.partitions` (default 200); with Adaptive Query Execution on, Spark can merge small shuffle partitions at run time.",
      sources: [S.sparkTuning], v: sparkDocs,
    }),
    sparkTask("sp04", {
      level: "Intermediate", title: "Read with a schema, deduplicate with a window, write partitioned Parquet", tags: ["pyspark", "dedup", "partitioning", "task"],
      task: "In PySpark: read `orders.csv` with an explicit schema (no `inferSchema`), keep the newest version of each order with `row_number()`, add the IST order date, and write Parquet partitioned by that date.",
      docs: "DataFrameReader.csv, Window, DataFrameWriter.partitionBy",
      sources: [S.sparkHome],
      code: `from pyspark.sql import SparkSession, functions as F, Window
from pyspark.sql.types import StructType, StructField, StringType, LongType, TimestampType

spark = SparkSession.builder.appName("synframart-orders").master("local[*]").getOrCreate()
spark.conf.set("spark.sql.session.timeZone", "Asia/Kolkata")

schema = StructType([
    StructField("order_id", StringType()), StructField("customer_id", StringType()),
    StructField("order_ts", TimestampType()), StructField("channel", StringType()),
    StructField("status", StringType()), StructField("total_inr", LongType()),
    StructField("updated_at", TimestampType()),
])
orders = spark.read.csv("orders.csv", header=True, schema=schema)

latest_first = Window.partitionBy("order_id").orderBy(F.col("updated_at").desc())
latest = (orders.withColumn("rn", F.row_number().over(latest_first))
                .filter("rn = 1").drop("rn")
                .withColumn("order_date", F.to_date("order_ts")))

print(orders.count(), latest.count())
latest.groupBy("status").count().orderBy(F.desc("count")).show()
latest.write.mode("overwrite").partitionBy("order_date").parquet("out/orders")`,
      expected: "Two counts, `2065 2000`, then the same status counts as [SQL](" + B + "/sql) sq02 (delivered 1094, shipped 451, placed 295, cancelled 114, returned 46), and an `out/orders` folder with one `order_date=…` sub-folder per day (7 folders, as in [Table formats](" + B + "/table-formats) tf02).",
      mistake: ["`inferSchema=True` in a production job.", "It reads the file an extra time and guesses types from the data, so a bad day can change a column's type. Give a schema."],
      after: [{ md: "`spark.sql.session.timeZone` decides how timestamps are shown and which date `to_date` gives. Set it once for the job, so dates match the business's time zone (here IST, as in sq19)." }],
    }),
    qa("sp05", {
      level: "Intermediate", title: "Join strategies: broadcast hash, shuffle hash and sort-merge", tags: ["joins", "broadcast", "performance"],
      answer: "- **Broadcast hash join:** the small side is copied to every executor and no shuffle is needed for the big side. Spark picks it automatically when a side is smaller than `spark.sql.autoBroadcastJoinThreshold` (10 MB by default), or when you add a `broadcast()` hint.\n- **Sort-merge join:** both sides are shuffled by the key and sorted, then merged. The default for two big tables; it can spill to disk, so it is safe but slower.\n- **Shuffle hash join:** both sides are shuffled, and a hash table is built from the smaller side per partition. No sort, but each partition's hash table must fit in memory.\n\nWith Adaptive Query Execution, Spark can switch a sort-merge join to a broadcast join at run time when a side turns out small after filters.",
      sources: [S.sparkTuning], v: sparkDocs,
      mistake: ["Broadcasting a table because it is a \"dimension\" without checking its size.", "A broadcast side must fit in the driver's and every executor's memory. Check the size after filters, not the name."],
    }),
    sparkTask("sp06", {
      level: "Intermediate", title: "Broadcast the small dimension and check the plan", tags: ["pyspark", "broadcast", "explain", "task"],
      task: "Join order lines to the 48-row products table with a broadcast hint, total revenue by category, and print the physical plan to confirm the join type.",
      docs: "join hints, DataFrame.explain, spark.sql.autoBroadcastJoinThreshold",
      sources: [S.sparkTuning],
      code: `from pyspark.sql import SparkSession, functions as F

spark = SparkSession.builder.master("local[*]").getOrCreate()
items = spark.read.csv("order_items.csv", header=True, inferSchema=True)      # fine for a small practice file
products = spark.read.csv("products.csv", header=True, inferSchema=True)

by_category = (items.join(F.broadcast(products), "product_id")
                    .groupBy("category")
                    .agg(F.sum(F.col("quantity") * F.col("unit_price_inr")).alias("revenue_inr"))
                    .orderBy(F.desc("revenue_inr")))
by_category.explain(mode="formatted")
by_category.show()`,
      expected: "The formatted plan shows a `BroadcastHashJoin` with a `BroadcastExchange` on the products side and no shuffle (`Exchange hashpartitioning`) on the order-lines side before the join; the only shuffle is for the `groupBy`. Then six rows, one per category.",
    }),
    buildTask("sp07", {
      level: "Intermediate", title: "Measure skew before Spark meets it", tags: ["skew", "duckdb", "task"],
      task: "Count order lines per product for 6 November (the flash-sale day). How many lines does the biggest key have, compared with the median key?",
      why: "In a Spark join or groupBy on `product_id`, each key's rows go to one task. Measuring the key distribution first tells you whether a slow stage is skew or something else.",
      tryIn: "Python 3 with `pip install duckdb`, in the folder with the practice files (Spark is not needed: this measures the data a Spark job would get).",
      after: [{ md: "P017 has 26 times the lines of the median product. After a shuffle on `product_id`, one task gets all of P017's rows and runs far longer than the others: in the Spark UI that is one long bar in the task timeline, and a max task time far above the median. The next item shows the fixes." }],
    }),
    sparkTask("sp08", {
      level: "Advanced", title: "Fix the skewed key: AQE skew join, then salting", tags: ["pyspark", "skew", "salting", "aqe", "task"],
      task: "Join the 6 November order lines to a per-product table on `product_id`. First rely on AQE's skew-join handling; then, for an aggregation AQE cannot split, salt the hot key into 8 pieces and aggregate in two steps.",
      docs: "Adaptive Query Execution: spark.sql.adaptive.skewJoin.enabled; functions.rand, functions.floor",
      sources: [S.sparkTuning],
      code: `from pyspark.sql import SparkSession, functions as F

spark = (SparkSession.builder.master("local[*]")
         .config("spark.sql.adaptive.enabled", "true")            # on by default since Spark 3.2.0
         .config("spark.sql.adaptive.skewJoin.enabled", "true")   # splits oversized join partitions
         .getOrCreate())

lines = spark.read.csv("order_items.csv", header=True, inferSchema=True)

# Two-step aggregation with a salt: spread the hot key over 8 partial groups.
SALT = 8
salted = lines.withColumn("salt", F.floor(F.rand(seed=7) * SALT).cast("int"))
partial = salted.groupBy("product_id", "salt").agg(F.sum("quantity").alias("units"))
units = partial.groupBy("product_id").agg(F.sum("units").alias("units"))
units.orderBy(F.desc("units")).show(5)`,
      expected: "The same top products as [Python](" + B + "/python) py04 (P017 424, P018 297, P038 155, P016 151, P006 147): salting changes how the work is spread, never the totals. In the Spark UI the first aggregation stage no longer has one task far longer than the rest.",
      mistake: ["Salting every key, or salting a join without copying the other side.", "Salt only the hot keys if you can. For a salted join, the small side must be repeated once per salt value, or rows go missing."],
    }),
    qa("sp09", {
      level: "Intermediate", title: "Adaptive Query Execution: what does it change at run time?", tags: ["aqe", "performance"],
      answer: "AQE re-plans a query between stages, using the real sizes of the shuffle output instead of estimates. It has been on by default since Spark 3.2.0. Its three main features:\n\n1. **Coalesce shuffle partitions:** merges many small post-shuffle partitions, so 200 tiny tasks become a few right-sized ones.\n2. **Switch join strategy:** turns a sort-merge join into a broadcast join when one side turns out small.\n3. **Skew join:** splits an oversized partition of a sort-merge join into smaller tasks.\n\nAQE cannot fix skew in a plain aggregation, a bad partition column on write, or a UDF that is slow per row.",
      sources: [S.sparkTuning], v: sparkDocs, volatile: true,
    }),
    qa("sp10", {
      level: "Intermediate", title: "repartition vs coalesce, and the small-files problem", tags: ["partitions", "small-files"],
      answer: "- `repartition(n)` or `repartition(n, col)` shuffles all rows into `n` new partitions: even sizes, but a full shuffle.\n- `coalesce(n)` only merges existing partitions, with no shuffle: cheap, but sizes can be uneven, and it can reduce the parallelism of the steps before it.\n\n**Small files:** writing with `partitionBy(\"date\")` from 200 shuffle partitions can create up to 200 files per date. Thousands of tiny files slow every later read (each file has fixed open and list costs). Fixes: `repartition(\"order_date\")` before the write so each date is written by one task, a target file size in the table format, or a regular compaction job ([Table formats](" + B + "/table-formats) tf08).",
    }),
    qa("sp11", {
      level: "Intermediate", title: "cache and persist: when do they help, and when do they hurt?", tags: ["cache", "memory"],
      answer: "`cache()` (or `persist(level)`) keeps a DataFrame after the first action that computes it, so later actions reuse it instead of re-reading the source. It helps when the same expensive intermediate result is used by **several actions** (for example, written to two tables).\n\nIt hurts when the data is used once (you pay to store it for nothing), when it is too big for executor memory (it spills or evicts other data), or when you forget `unpersist()` in a long job. Cache after the expensive filter and join, not the raw input.",
    }),
    qa("sp12", {
      level: "Intermediate", title: "Python UDFs vs built-in functions", tags: ["udf", "performance"],
      answer: "A plain Python UDF moves each row from the JVM to a Python worker and back, and the optimiser cannot see inside it, so it is often much slower than a built-in function. Order of preference:\n\n1. **Built-in functions** in `pyspark.sql.functions` (`when`, `regexp_extract`, `date_trunc` and many more).\n2. **Pandas (vectorised) UDFs**, which move data in Arrow batches, when no built-in function fits.\n3. A plain Python UDF only for small data or logic nothing else can express.\n\nIn an interview, say you check the built-in function list before writing a UDF.",
      sources: [S.sparkHome], v: sparkDocs,
    }),
    qa("sp13", {
      level: "Advanced", title: "An executor keeps dying with out-of-memory errors. What do you check?", tags: ["oom", "troubleshooting"],
      answer: "1. **Which stage and how many tasks fail?** If one task fails repeatedly, it is skew (one huge partition): see sp07 and sp08.\n2. **`collect()` or `toPandas()` on a big DataFrame** pulls everything into the driver: driver OOM, not executor.\n3. **Broadcast too large:** a table broadcast by hint or by a stale size estimate.\n4. **Too few partitions** for the data, so each task holds too much: raise the shuffle partitions or let AQE size them.\n5. **Wide rows or exploded arrays** that multiply the data mid-job.\n6. Only then raise executor memory or memory overhead (Python workers and off-heap memory live outside the JVM heap).\n\nFix the cause first; more memory only hides it until the data grows.",
    }),
    note("sp14", {
      level: "Intermediate", title: "Spark 4: what changed that interviews ask about", tags: ["spark-4", "versions"],
      body: [
        { md: "- **Java:** Spark 4.3.0 runs on Java 17, 21 or 25; Java 8 and 11 are no longer supported. **Python:** 3.11 or newer for PySpark 4.3.0.\n- **Spark Connect:** a thin client talks to a remote Spark server over gRPC, so applications can run apart from the cluster.\n\nAnswers written for Spark 2 or 3 often say \"Java 8\" or \"`spark-submit` only\": update them." },
      ],
      sources: [S.sparkHome, S.sparkConnect, S.sparkDownloads],
      v: checked("Java and Python versions read on the Spark 4.3.0 overview page; Spark Connect on its overview page."), volatile: true,
    }),
    sparkTask("sp15", {
      level: "Intermediate", title: "Spark SQL: the same funnel as a SQL query", tags: ["spark-sql", "clickstream", "task"],
      task: "Register the clickstream as a temporary view and write the funnel of [SQL](" + B + "/sql) sq08 in Spark SQL.",
      docs: "DataFrameReader.json, createOrReplaceTempView, aggregate FILTER clause",
      sources: [S.sparkHome],
      code: `from pyspark.sql import SparkSession

spark = SparkSession.builder.master("local[*]").getOrCreate()
spark.read.json("clickstream.jsonl").createOrReplaceTempView("events")

spark.sql("""
  with steps as (
    select session_id,
           bool_or(event_type = 'product_view')   as viewed,
           bool_or(event_type = 'add_to_cart')    as carted,
           bool_or(event_type = 'checkout_start') as checkout,
           bool_or(event_type = 'purchase')       as purchased
    from events group by session_id
  )
  select count(*) as sessions,
         count(*) filter (where viewed)    as viewed_product,
         count(*) filter (where carted)    as added_to_cart,
         count(*) filter (where checkout)  as started_checkout,
         count(*) filter (where purchased) as purchased,
         round(100.0 * count(*) filter (where purchased) / count(*), 1) as conversion_pct
  from steps
""").show()`,
      expected: "One row with the same numbers as the DuckDB run in sq08: 900 sessions, 900 viewed a product, 318 added to cart, 186 started checkout, 129 purchased, conversion 14.3%. Spark SQL accepts the same `FILTER (WHERE …)` clause; `bool_or()` stands in for the boolean `max()` sq08 uses in DuckDB. The query barely changes between engines.",
    }),
    note("sp16", {
      level: "Intermediate", title: "Where Spark runs in the cloud (managed services)", tags: ["cloud", "managed-spark"],
      body: [
        { table: { columns: ["Platform", "Managed Spark (names as on the docs pages, read " + CHECKED + ")"], rows: [
          ["AWS", "AWS Glue (Glue 6.1 runs Spark 4.1.3; Glue 6.0 is the default), Amazon EMR on EC2 or EKS, EMR Serverless"],
          ["Azure / Microsoft", "Azure Databricks; Spark in Microsoft Fabric (Data Engineering); Azure Synapse Spark pools"],
          ["Google Cloud", "Managed Service for Apache Spark on clusters (the docs' current name for Dataproc)"],
          ["Databricks", "Databricks on AWS, Azure and Google Cloud, with Lakeflow Jobs and Spark Declarative Pipelines on Lakeflow"],
        ] } },
        { md: "Versions move fast: before an interview at a company, check which runtime version its platform runs, and say \"I'd check the runtime's Spark version\" rather than naming one from memory." },
      ],
      sources: [S.glueVersions, S.emr, S.emrServerless, S.databricksAzure, S.fabric, S.dataproc, S.lakeflowJobs, S.lakeflowPipelines],
      v: checked("Product names and Glue versions read on each docs page cited."), volatile: true,
    }),
  ],
};
