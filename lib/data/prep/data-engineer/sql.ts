// Data Engineer workbook: SQL for data engineering. Tasks run on DuckDB
// (one on node:sqlite) against the practice files.
import type { PrepSection } from "../types";
import { buildTask, checked, qa, S } from "./sources";

const B = "/prep/data-engineer";

export const sql: PrepSection = {
  slug: "sql",
  title: "SQL for data engineering",
  intro: "Window functions, CTEs, deduplication, gaps and islands, incremental loads with MERGE, reading query plans and the common traps, on one week of SynfraMart orders. Every task runs in DuckDB (`pip install duckdb`), reading the CSV and JSON files directly. The [MIS workbook](/prep/mis) covers SQL basics if you need them first.",
  items: [
    buildTask("sq01", {
      level: "Basic", title: "Count exact duplicates before you trust a file", tags: ["dedup", "task"],
      task: "How many rows of `orders.csv` are exact copies of another row, and how many distinct orders does the file really hold?",
      why: "\"How do you find duplicates?\" is the most common SQL question in data engineering rounds. Always count first, then decide what a duplicate means.",
      after: [{ md: "**Two kinds of repeat.** 2,065 rows hold 2,040 distinct rows: 25 rows are exact copies (a retried page of the export). But there are only 2,000 orders: 40 more rows are **older versions** of an order, with an earlier status and `updated_at`. `SELECT DISTINCT` removes the first kind only; the next task removes both." }],
    }),
    buildTask("sq02", {
      level: "Basic", title: "Keep the latest version of each order (QUALIFY row_number)", tags: ["dedup", "window-functions", "qualify", "task"],
      task: "Make a view with exactly one row per `order_id`: the version with the newest `updated_at`. Check the count, then count orders by status.",
      sources: [S.duckdbQualify],
      mistake: ["Deduplicating with `GROUP BY order_id` and `MAX()` on every column.", "MAX() of each column can mix values from different versions. Rank the rows with row_number() and keep rank 1, so all columns come from the same version."],
      after: [{ md: "`QUALIFY` filters on a window function, like `HAVING` does for aggregates. Databases without it (older SQL Server, MySQL) need a subquery: `select * from (select *, row_number() over (...) as rn from orders) where rn = 1`." }],
    }),
    buildTask("sq03", {
      level: "Basic", title: "Daily revenue and a running total", tags: ["window-functions", "task"],
      task: "Revenue per day in IST (cancelled orders excluded, one row per order), and the running total for the week.",
      after: [{ md: "`sum(sum(total_inr)) over (order by order_date)`: the inner `sum` is the GROUP BY aggregate, the outer one is the window over those daily totals. Note the low 5 November: [Data quality](" + B + "/data-quality) dq04 turns that dip into an alert." }],
    }),
    buildTask("sq04", {
      level: "Intermediate", title: "Top 3 products per category (DENSE_RANK and ties)", tags: ["window-functions", "ranking", "task"],
      task: "For each category, the top 3 products by units sold, letting ties share a rank.",
      mistake: ["Using `row_number()` for a \"top N\" question when ties are possible.", "row_number() breaks ties at random; rank() leaves gaps after a tie; dense_rank() does not. Say which one the business wants."],
      after: [{ md: "Grocery, Home and Kitchen have ties at rank 2, so they show 4 rows each. Ask the interviewer whether \"top 3\" means three rows or three rank values: that question is part of a good answer." }],
    }),
    buildTask("sq05", {
      level: "Basic", title: "Day-over-day change with LAG: find the bad day", tags: ["window-functions", "lag", "task"],
      task: "Orders per day, the change from the previous day, and each day as a percentage of the week's average.",
      after: [{ md: "5 November has under half the usual orders. A dip that size on one day is usually a pipeline problem (a missing file, a failed partition) before it is a business problem: check the load first. Here the generator dropped most of that afternoon to simulate an upstream outage." }],
    }),
    buildTask("sq06", {
      level: "Advanced", title: "Gaps and islands: each customer's streak of consecutive order days", tags: ["gaps-and-islands", "window-functions", "task"],
      task: "For every customer, find runs of consecutive days with at least one order. Show runs of 3 days or more, longest first.",
      why: "Gaps and islands is a classic senior-level SQL question. The trick (date minus row number is constant inside a run) is worth knowing by heart.",
      after: [{ md: "**The trick:** within one run of consecutive days, `d - row_number()` gives the same date for every row, so it works as a group key. A gap of one day changes it. The output is cut by DuckDB's own display (8 rows of 133 shown), which is fine for checking the pattern." }],
    }),
    buildTask("sq07", {
      level: "Advanced", title: "Sessionise clickstream: a new session after 30 minutes of quiet", tags: ["sessionization", "window-functions", "clickstream", "task"],
      task: "Ignore the app's `session_id`. For signed-in customers, start a new session whenever more than 30 minutes pass between two events. How many sessions are there?",
      after: [{ md: "**The pattern:** mark the first event of each session with `lag()` (1 if the gap is over 30 minutes or there is no earlier event), then a running `sum()` of that marker numbers the sessions. Repeated events are removed first with `distinct event_id`, or they would inflate the event count." }],
    }),
    buildTask("sq08", {
      level: "Intermediate", title: "Conversion funnel with FILTER", tags: ["funnel", "clickstream", "task"],
      task: "For 7 November, how many sessions viewed a product, added to cart, started checkout and purchased? What is the conversion rate?",
      after: [{ md: "`count(*) filter (where …)` counts several conditions in one pass. On databases without FILTER, use `sum(case when … then 1 else 0 end)`." }],
    }),
    buildTask("sq09", {
      level: "Basic", title: "CTEs as named steps", tags: ["cte", "task"],
      task: "Average order value by customer segment, written as three named steps: one row per order, the business rule (no cancelled or returned orders), then the join to customers.",
      why: "Interviewers read your SQL. Named steps make each rule easy to check and to change.",
      after: [{ md: "Orders for the made-up customer `C9999` drop out at the inner join (sq13). Whether that is right is a business question: an inner join silently removes rows, so say so when you use one." }],
    }),
    buildTask("sq10", {
      level: "Intermediate", title: "Incremental load with MERGE, run twice", tags: ["merge", "incremental", "idempotency", "task"],
      task: "Load the deduplicated orders into a table, then MERGE the 8 November batch: update an order only if the batch version is newer, insert new orders. Run the MERGE a second time and check nothing changes.",
      sources: [S.duckdbMerge],
      why: "MERGE is the standard answer to \"how do you load only the changes?\" Running it twice is how you prove it is idempotent.",
      mistake: ["`WHEN MATCHED THEN UPDATE` with no condition.", "An older or repeated batch would overwrite newer data. Add `AND s.updated_at > t.updated_at`."],
    }),
    buildTask("sq11", {
      level: "Intermediate", title: "The same idea in SQLite: INSERT … ON CONFLICT DO UPDATE", tags: ["upsert", "sqlite", "task"],
      task: "Upsert `orders.csv` and then the 8 November batch into a SQLite table keyed on `order_id`, keeping the newest version, and show that loading the batch twice changes nothing. (SQLite and PostgreSQL write upserts this way; DuckDB supports both forms.)",
      after: [{ md: "`excluded` is the row you tried to insert. The `where excluded.updated_at > orders.updated_at` guard plays the same role as the MERGE condition in sq10: it also handles the duplicate and older rows inside `orders.csv`, in any order." }],
    }),
    buildTask("sq12", {
      level: "Intermediate", title: "Reconcile header totals against order lines", tags: ["reconciliation", "data-quality", "task"],
      task: "List orders whose `total_inr` differs from the sum of quantity × unit price of their lines.",
      after: [{ md: "Five orders are off by exactly ₹100: in real life, look for a shipping fee or coupon that one system adds and the other doesn't, before calling it a bug. The dbt project runs this as a singular test set to warn ([dbt](" + B + "/dbt) db04)." }],
    }),
    buildTask("sq13", {
      level: "Basic", title: "Orphans: facts with no matching dimension row", tags: ["anti-join", "data-quality", "task"],
      task: "Which orders point at a customer that does not exist? Are there orders with no lines?",
      after: [{ md: "`ANTI JOIN` keeps the rows of the left side with no match. Elsewhere write `LEFT JOIN … WHERE right.key IS NULL` or `NOT EXISTS`. Do not drop orphans silently: send them to a quarantine table and tell the source team, or map them to an \"unknown customer\" row so the totals still add up." }],
    }),
    buildTask("sq14", {
      level: "Intermediate", title: "Read a query plan", tags: ["explain", "performance", "task"],
      task: "Show the plan for \"units by channel for delivered orders\" (a join of orders and lines). Where is the filter applied, and what do the `~413` and `~601 rows` mean?",
      sources: [S.duckdbExplain],
      after: [{ md: "**Read it bottom up.** The two scans run first; the `status = 'delivered'` filter is pushed into the orders scan (it reads only `order_id` and `channel`), so only about 413 of 2,000 orders reach the join. The hash join builds a table from one side and probes it with the other. Numbers with `~` are the optimiser's **estimates**; `EXPLAIN ANALYZE` runs the query and shows real counts and times. A large gap between the two often explains a bad plan." }],
    }),
    qa("sq15", {
      level: "Intermediate", title: "Name five SQL anti-patterns you fix in pipelines", tags: ["anti-patterns", "performance"],
      answer: "1. **`SELECT *` in production models.** Reads every column (costly in column stores) and breaks when the source adds one. Name the columns.\n2. **A function on the filtered column:** `where date(order_ts) = '2026-11-06'` can stop partition pruning or index use. Filter on a range: `order_ts >= … and order_ts < …`.\n3. **Joining before reducing:** join two big tables, then aggregate. Aggregate or filter first, then join.\n4. **`DISTINCT` to hide a bad join.** If a join creates duplicates, the join key or the grain is wrong; fix that.\n5. **`NOT IN` on a column that can be NULL** (next task).\n\nBonus: implicit type casts in joins (text id = number id), and `ORDER BY` inside a view or CTE that nothing needs.",
    }),
    buildTask("sq16", {
      level: "Intermediate", title: "The NOT IN trap with NULLs", tags: ["null", "not-in", "task"],
      task: "Count customers with no clickstream events, once with `NOT IN` and once with `NOT EXISTS`. Why do the answers differ?",
      mistake: ["Using `NOT IN (subquery)` where the subquery can return NULL.", "`x NOT IN (…, NULL)` is never true, so the query returns nothing. Use `NOT EXISTS` or an anti join."],
      after: [{ md: "Guest visitors have no `customer_id`, so the subquery returns NULLs and `NOT IN` returns 0 rows. `NOT EXISTS` gives the right answer. This is a favourite trick question." }],
    }),
    qa("sq17", {
      level: "Intermediate", title: "COUNT(DISTINCT) on billions of rows: what are your options?", tags: ["performance", "approximate"],
      answer: "Exact distinct counts need every value in memory or a big shuffle, so they get slow and costly at scale. Options:\n\n- **Approximate counts** (HyperLogLog: `approx_count_distinct` in Spark and DuckDB, `APPROX_COUNT_DISTINCT` in BigQuery and Snowflake), with a small, known error. Fine for dashboards, not for billing.\n- **Pre-aggregate** at a coarser grain on load (daily distinct users per page), and keep HLL sketches if you need to combine days later.\n- **Filter first** to the range the question really needs.\n\nSay which numbers must be exact (money, compliance) and which may be approximate.",
    }),
    buildTask("sq18", {
      level: "Basic", title: "Pivot payments by method with FILTER", tags: ["pivot", "task"],
      task: "Successful payment amount per day (IST), one column per payment method.",
      after: [{ md: "Cash on delivery is recorded two days after the order, and only once the order is delivered. So there is none on 1 and 2 November (the file starts on the 1st) and none on 7 November (orders from the 5th are not delivered yet). A pivot makes such patterns visible. Decide how to show NULL: a dashboard should say 0 or \"no COD yet\"." }],
    }),
    buildTask("sq19", {
      level: "Intermediate", title: "Time zones: the same orders by UTC date and by IST date", tags: ["timezone", "task"],
      task: "Count orders on 1 and 2 November by UTC date and by IST date. Why do the numbers differ?",
      why: "\"The dashboard and the finance report disagree by a few hundred orders\" is often a time-zone bug. India is UTC+05:30, so anything between midnight and 05:30 IST falls on the previous UTC date.",
      after: [{ md: "Store timestamps with their offset (or in UTC), and decide **once**, in one model, which date the business reports by. SynfraMart reports by IST date." }],
    }),
    buildTask("sq20", {
      level: "Advanced", title: "Moving averages: ROWS vs RANGE when a day is missing", tags: ["window-functions", "frames", "task"],
      task: "A 3-day moving average of daily orders, when 4 November failed to load. Compare a ROWS frame (the last 3 rows) with a RANGE frame (the last 3 calendar days).",
      mistake: ["Using a ROWS frame for \"last 3 days\" on data that can have missing days.", "ROWS counts rows, so a missing day silently stretches the window to 4 days. Use RANGE with an interval, or fill missing days with a calendar table first."],
      sources: [S.duckdbQualify],
    }),
  ],
};
