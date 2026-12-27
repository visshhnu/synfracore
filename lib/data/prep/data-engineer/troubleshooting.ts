// Data Engineer workbook: troubleshooting scenarios. Each links to the task
// that shows the cause on the practice files, where there is one.
import type { PrepSection } from "../types";
import { qa } from "./sources";

const B = "/prep/data-engineer";

export const troubleshooting: PrepSection = {
  slug: "troubleshooting",
  title: "Troubleshooting scenarios",
  intro: "Fifteen incidents of the kind interviewers ask about (\"the dashboard is wrong, what do you do?\"). Each answer gives the order to check things in, the likely causes and the fix. Many link to a task where you can see the cause on the SynfraMart files.",
  items: [
    qa("t01", {
      level: "Intermediate", title: "Revenue on the dashboard doubled overnight", tags: ["duplicates", "incident"],
      answer: "1. **Count rows per key** in the fact table for the affected day: `count(*)` vs `count(distinct order_id)`.\n2. If keys repeat: did a job run twice, or a retry append again? Check the orchestrator's runs for that interval. A plain `INSERT` load is not idempotent ([Foundations](" + B + "/foundations) f10).\n3. Did the source re-send a file or old versions ([SQL](" + B + "/sql) sq01)?\n4. Did a new join fan out rows (a dimension with two current rows per key, [Foundations](" + B + "/foundations) f05)?\n\n**Fix:** remove the duplicates for that interval (replace the partition), make the load idempotent (delete+insert or MERGE), and add a `unique` test on the key so it fails loudly next time.",
    }),
    qa("t02", {
      level: "Intermediate", title: "Yesterday's orders are missing from the report", tags: ["freshness", "incident"],
      answer: "Work backwards from the report:\n\n1. Is the **report** filtering the right date and time zone ([SQL](" + B + "/sql) sq19)?\n2. Is the **mart** built for that date? Check the dbt run and its tests.\n3. Did the **load** run, and did it load rows (logged counts, [Python](" + B + "/python) py08)?\n4. Did the **source file** arrive? A sensor may have timed out, or the run processed the wrong data interval ([Orchestration](" + B + "/orchestration) or05).\n\nTell the users early (\"orders for 7 Nov are delayed, ETA 10:00\"), fix, then backfill that interval only. Add a freshness check (dq03) so you hear about it before they do.",
    }),
    qa("t03", {
      level: "Intermediate", title: "A daily count is far below normal, but every job succeeded", tags: ["volume", "silent-failure"],
      answer: "A green pipeline with too little data usually means the **input** was short: a partial file, an upstream outage, a filter that changed, or a source that switched time zone or format. Compare the source's own count for the day with what landed; check the file size and row count logged at arrival.\n\nThat is exactly 5 November in the practice data ([Data quality](" + B + "/data-quality) dq04): 141 orders against a median near 300. Volume checks exist for this: a job's success tells you the code ran, not that the data is complete.",
    }),
    qa("t04", {
      level: "Advanced", title: "A Spark job that took 20 minutes now takes 3 hours", tags: ["spark", "performance"],
      answer: "1. **Spark UI first:** which stage got slow? Inside it, is one task far longer than the median? That is **skew** ([Spark](" + B + "/spark) sp07, sp08).\n2. Did the **input grow** or change shape (a new big customer, a flash sale, a join key that is now null for many rows)?\n3. Did the **plan change**: a broadcast join that became sort-merge because a table grew past the threshold, or lost statistics?\n4. **Small files:** did a source start writing thousands of tiny files ([Table formats](" + B + "/table-formats) tf08)?\n5. **Spills and GC:** too few partitions for the data, so tasks spill to disk.\n6. The cluster itself: fewer executors, spot nodes lost, a noisy neighbour.\n\nCompare with a good run's UI or event log, change one thing at a time, and write down what fixed it.",
    }),
    qa("t05", {
      level: "Intermediate", title: "An Airflow task is stuck in queued or running", tags: ["airflow", "incident"],
      answer: "- **Queued for long:** no free worker slots or pool slots, `max_active_runs` or concurrency limits reached, or the workers are down. Check the pools page and the worker logs.\n- **Running forever:** a sensor in `poke` mode waiting for a file that will never come (add a `timeout`, use `reschedule` or deferrable, [Orchestration](" + B + "/orchestration) or07), or a query with no `execution_timeout`.\n- **Running in the UI, dead on the worker:** the process was killed (memory, node restart); the scheduler will mark it failed after the heartbeat timeout.\n\nFix the cause, then clear the task instance so it re-runs; because the task is idempotent, a re-run is safe.",
    }),
    qa("t06", {
      level: "Intermediate", title: "A load fails after the source added a column", tags: ["schema-drift", "incident"],
      answer: "Positional loads (`INSERT … SELECT *`, `COPY` by column order) break or, worse, put values in the wrong column when the source adds or reorders columns. Check the schema against the contract on arrival ([Data quality](" + B + "/data-quality) dq05).\n\n**Fix:** load by column **name**, not position; decide per contract whether new columns are ignored, added (schema evolution in Delta or Iceberg, [Table formats](" + B + "/table-formats) tf05) or rejected; tell the producer team. A renamed column is worse than an added one: it must fail, not load as nulls.",
    }),
    qa("t07", {
      level: "Intermediate", title: "The warehouse and the finance report disagree by a few hundred orders", tags: ["reconciliation", "timezone"],
      answer: "Before calling it a bug, list the usual reasons, in order:\n\n1. **Time zone / cut-off:** the warehouse groups by UTC date and finance by IST, or by order time vs payment time ([SQL](" + B + "/sql) sq19 shows 290 vs 302 on the same day).\n2. **Status rules:** are cancelled, returned or test orders included on both sides?\n3. **Late updates:** finance ran before the last changes landed.\n4. **Duplicates or orphans** on one side (sq01, sq13).\n\nReconcile at a shared grain (per day, per status) to find which bucket differs, then document the rule both sides agree on ([Data quality](" + B + "/data-quality) dq09).",
    }),
    qa("t08", {
      level: "Advanced", title: "An incremental model keeps missing some updates", tags: ["dbt", "incremental", "late-data"],
      answer: "The filter `updated_at > max(updated_at)` misses rows whose timestamp is **older** than the newest row already loaded: late updates, clock skew between source servers, or a backfill in the source.\n\n**Fixes:** re-process a look-back window (for example the last 3 days) and let the unique key replace rows; filter on the loaded-at time of the raw table instead of the business timestamp; or run a scheduled `--full-refresh`. Confirm with a reconciliation query between the source and the model ([dbt](" + B + "/dbt) db06).",
    }),
    qa("t09", {
      level: "Intermediate", title: "Kafka consumer lag keeps growing", tags: ["kafka", "lag"],
      answer: "1. **All partitions or one?** One partition growing points at a hot key or a stuck consumer ([Streaming](" + B + "/streaming) st06); all partitions point at the consumer being too slow overall.\n2. **A poison message:** one event that makes the consumer crash and restart at the same offset. Check the logs for repeating errors; send such events to a dead-letter topic.\n3. **Rebalancing loops:** consumers take too long per batch and get kicked out of the group, so nobody makes progress.\n4. **Too few consumers:** add consumers up to the number of partitions; beyond that, add partitions or speed up processing.\n5. **The sink is slow:** batch the writes to the warehouse.",
    }),
    qa("t10", {
      level: "Intermediate", title: "Streaming hourly counts are lower than the batch counts for the same hours", tags: ["streaming", "late-data"],
      answer: "Usually **late events dropped by the watermark**: the stream closed the window before they arrived, the batch job counted them later ([Streaming](" + B + "/streaming) st10: 76 of 4,771 events). Other causes: the stream windows by arrival time while batch uses event time (st09), or the batch counts repeats the stream deduplicated (st11).\n\nDecide which number is the official one (usually batch, as the corrected figure), show the streaming number as provisional, and send late events to a correction path instead of dropping them.",
    }),
    qa("t11", {
      level: "Intermediate", title: "A cloud warehouse bill jumped this month", tags: ["cost", "cloud"],
      answer: "1. Find **which** queries, users or jobs grew: every warehouse has query history with bytes scanned or credits used.\n2. Common causes: a dashboard refreshing every minute; `SELECT *` on a wide table; a lost partition filter (a function on the partition column); an incremental model running as a full refresh; a warehouse or cluster left running.\n3. Fix the top few, then add guards: per-query byte limits, auto-suspend, budgets and alerts, and partitioning and clustering on the columns most filtered ([Cloud platforms](" + B + "/cloud-platforms) cp08).\n\nIn interviews, show you look at the data first, not at a guess.",
    }),
    qa("t12", {
      level: "Intermediate", title: "The job ran out of memory on the biggest day of the year", tags: ["memory", "scale"],
      answer: "The data shape changed, not the code: a sale day multiplies one key (skew) or the whole volume.\n\n- **pandas:** process in chunks or move the step to DuckDB or Polars, which handle larger-than-memory data ([Python](" + B + "/python) py04).\n- **Spark:** check skew first, then partitions, then memory settings ([Spark](" + B + "/spark) sp13).\n- **Everywhere:** test with a copy of last year's peak day before the next one, and set alerts on input size so you know before the job does.",
    }),
    qa("t13", {
      level: "Intermediate", title: "A dbt test started failing in production", tags: ["dbt", "tests"],
      answer: "1. **Run the test's compiled SQL** (dbt prints its path) to see the failing rows.\n2. Did the **data** change (a new status value, orphans after a source change) or the **code** (a recent merge)? Check the last deploy and the source's recent rows.\n3. If it is a real data problem, decide with the owner: fix the source, quarantine the rows, or, if it is known and harmless, change the test to `warn` with a note and an owner ([dbt](" + B + "/dbt) db04).\n\nNever just delete a failing test to get the job green.",
    }),
    qa("t14", {
      level: "Intermediate", title: "The same customer shows up with two cities in one report", tags: ["scd", "modelling"],
      answer: "A slowly changing dimension join without the time condition. If `dim_customer` is SCD type 2, a customer who moved has two rows; joining on `customer_id` alone duplicates every order ([Foundations](" + B + "/foundations) f07, f08).\n\n**Fix:** join on the customer and the order time between `valid_from` and `valid_to` (the city at order time), or filter `is_current` (today's city), depending on the question. Add a test that each customer has exactly one current row.",
    }),
    qa("t15", {
      level: "Advanced", title: "After a backfill, last month's numbers changed. Is that a problem?", tags: ["backfill", "governance"],
      answer: "It depends on **why** they changed. If the backfill fixed a bug, the new numbers are correct, but people relied on the old ones: announce it before running it, list which tables and dates change and by how much, and keep the old version (time travel or a snapshot) for comparison.\n\nIf nobody expected a change, the pipeline is not deterministic for past dates: it reads `now()`, the current dimension values instead of the values at the time, or source data that was updated since. Fix that, because a backfill should give the same answer every time for unchanged inputs ([Orchestration](" + B + "/orchestration) or05, or06).",
    }),
  ],
};
