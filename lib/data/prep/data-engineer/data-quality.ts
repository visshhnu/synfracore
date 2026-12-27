// Data Engineer workbook: data quality and observability. dq03-dq06 run on
// the practice files.
import type { PrepSection } from "../types";
import { buildTask, note, qa } from "./sources";

const B = "/prep/data-engineer";

export const dataQuality: PrepSection = {
  slug: "data-quality",
  title: "Data quality and observability",
  intro: "What to check (freshness, volume, schema, distribution, keys), where to check it, what to do when a check fails, and data contracts. The four tasks run plain DuckDB SQL on the practice files, so you can copy the checks into any warehouse.",
  items: [
    note("dq01", {
      level: "Basic", title: "Five checks that catch most data incidents", tags: ["data-quality", "observability"],
      body: [
        { table: { columns: ["Check", "Question", "SynfraMart example"], rows: [
          ["Freshness", "Is the newest row recent enough?", "Clickstream must be under 2 hours old at 09:00 IST (dq03)"],
          ["Volume", "Is today's row count normal?", "5 November had 141 orders against a median near 300 (dq04)"],
          ["Schema", "Are the columns and types what we agreed?", "`total_inr` renamed to `amount_inr` upstream (dq05)"],
          ["Validity / distribution", "Are values in range and in the allowed set?", "A status `shiped`, a negative total (Python py06)"],
          ["Keys and relationships", "Unique keys, no orphans, totals reconcile", "Duplicate versions, C9999, the ₹100 mismatches (SQL sq01, sq12, sq13)"],
        ] } },
        { md: "Run the cheap ones (freshness, volume, schema) on every load; run profiling and reconciliation daily. dbt tests ([dbt](" + B + "/dbt) db05) cover keys and validity inside the warehouse." },
      ],
    }),
    qa("dq02", {
      level: "Intermediate", title: "A check fails at 3 a.m.: block the pipeline or let it through?", tags: ["data-quality", "incident"],
      answer: "Decide **per check, in advance**, with the data's owners:\n\n- **Block** (fail the task, keep yesterday's table) when bad data would cause real harm: wrong money figures, a broken primary key, a missing day in finance data.\n- **Warn and continue** when the issue is known and limited: a few orphan rows, a late but small source. Tag the affected rows and tell the owner.\n- **Quarantine** bad rows into a side table and load the rest when one source row can be bad without spoiling the others (py06).\n\nEvery alert needs an owner and a runbook line: what it means, who to call, how to re-run. An alert nobody acts on trains people to ignore alerts.",
    }),
    buildTask("dq03", {
      level: "Basic", title: "Freshness check", tags: ["freshness", "task"],
      task: "At 09:00 IST on 8 November, are the orders (allowed: 12 hours) and the clickstream (allowed: 2 hours) fresh enough?",
      after: [{ md: "**Clickstream fails:** its newest event is nearly 9 hours old, so the clickstream feed stopped around midnight. Orders pass, with the newest about 9 hours old against a 12-hour limit. Measure freshness on the data's own timestamp, not on when the load job last ran: a job can succeed every hour while loading nothing new." }],
    }),
    buildTask("dq04", {
      level: "Intermediate", title: "Volume check against a trailing median", tags: ["volume", "anomaly", "task"],
      task: "Flag any day whose order count is below 60% of the median of the 3 days before it.",
      after: [{ md: "Only 5 November is flagged. A **median** of recent days is more robust than an average (one odd day doesn't move it much), and comparing with the same weekday of past weeks handles weekly patterns. Tune the threshold on history so the check fires on real problems, not on every quiet Sunday." }],
    }),
    buildTask("dq05", {
      level: "Intermediate", title: "Schema check against a contract", tags: ["schema", "data-contract", "task"],
      task: "Compare the 8 November batch's columns and types with the agreed contract, then simulate the upstream team renaming `total_inr` to `amount_inr`.",
      after: [{ md: "The rename shows up as one missing and one unexpected column. Without this check, a `select *` load might succeed and fill a null revenue column. Fail on missing or retyped columns; for a new extra column, warn and let the contract owners decide." }],
    }),
    buildTask("dq06", {
      level: "Basic", title: "Profile a source before you trust it", tags: ["profiling", "task"],
      task: "Profile the clickstream: rows, nulls in the key columns, distinct sessions and event types, and the time range.",
      after: [{ md: "**Read each number as a question.** 2,039 null `customer_id`s: guests, which is fine, but it explains sq16's NOT IN trap. 3,414 null `product_id`s: page views have no product, which is expected. The time range ends at 18:32 UTC (00:02 IST): the freshness failure in dq03." }],
    }),
    qa("dq07", {
      level: "Intermediate", title: "What is a data contract?", tags: ["data-contract", "governance"],
      answer: "A written, versioned agreement between the team that produces data and the teams that use it: the columns, types and meanings, the keys, allowed values, freshness (\"orders by 06:00 IST\"), who owns it, and how changes are announced.\n\nIn practice: a schema file in the producer's repository, checks in their CI that block breaking changes, and the same checks on the consumer side (dq05). The point is to catch a renamed column in the producer's pull request, not in tomorrow's broken dashboard.",
    }),
    qa("dq08", {
      level: "Intermediate", title: "Lineage: why does it matter, and where does it come from?", tags: ["lineage", "governance"],
      answer: "**Lineage** shows which sources and jobs a table was built from, and which tables and dashboards depend on it. You need it to answer \"which dashboards break if this source is late?\" and \"where did this wrong number come from?\".\n\nIt comes from the tools: dbt builds it from `ref()` and `source()`; orchestrators know task dependencies; catalogs (for example Unity Catalog, Microsoft Purview, Dataplex) collect it across systems, often from query logs. Column-level lineage is the most useful and the hardest to get complete.",
    }),
    qa("dq09", {
      level: "Advanced", title: "Reconciliation: proving the warehouse matches the source", tags: ["reconciliation", "finance"],
      answer: "Compare the warehouse with the source system on **counts and sums**, by a shared grain (day, store, payment method), and explain every difference.\n\nFor SynfraMart: orders per IST day and revenue per day in the warehouse vs the order system's own daily report; successful payments vs the payment gateway's settlement file. Expected differences (time zones, cut-off times, refunds posted later, the ₹100 header/line gaps of sq12) should be listed and explained, not hidden. Finance trusts a pipeline that reconciles every day, with the gaps written down.",
    }),
    qa("dq10", {
      level: "Basic", title: "Where in the pipeline should checks run?", tags: ["data-quality", "design"],
      answer: "At every boundary, each layer catching its own problems:\n\n1. **On arrival (bronze):** schema, freshness, volume: is this the file we expected?\n2. **After cleaning (silver):** keys unique, values valid, no orphans.\n3. **Before publishing (gold):** business rules and reconciliation: does revenue match finance's numbers?\n\nCheck early to stop bad data cheaply, and check late because transforms can introduce bugs. Write-audit-publish (build into a staging table, test it, then swap it in) means a failed check never reaches the dashboard.",
    }),
  ],
};
