// Data Engineer workbook: system design, five worked designs on SynfraMart.
import type { PrepSection } from "../types";
import { note } from "./sources";

const B = "/prep/data-engineer";

export const systemDesign: PrepSection = {
  slug: "system-design",
  title: "System design",
  intro: "Five data system designs at interview depth, all for SynfraMart. Each follows the same order you should use aloud: requirements and numbers first, then the design, then failure modes and trade-offs. Draw the boxes as you speak.",
  items: [
    note("sd01", {
      level: "Intermediate", title: "Daily sales mart, ready by 08:00 IST", tags: ["design", "batch"],
      body: [
        { md: "**Requirements.** Category managers need yesterday's sales by category, channel and city by 08:00 IST. About 2,000 orders and 5,000 lines a day now; plan for 10 times that. Finance must be able to reconcile the totals." },
        { table: { columns: ["Layer", "Choice", "Why"], rows: [
          ["Ingest", "Nightly export of changed orders to object storage, plus a file-arrival sensor", "The order system's team owns the export; the sensor decouples us from its timing"],
          ["Raw (bronze)", "Files kept as received, partitioned by load date", "Re-processing and audits need the original"],
          ["Clean (silver)", "Deduplicated orders (latest version per id), typed, IST dates", "One place for the dedup rule (SQL sq02, dbt stg_orders)"],
          ["Marts (gold)", "`fct_orders` incremental; `mart_daily_sales` table", "Small enough to rebuild the mart daily; the fact grows"],
          ["Orchestration", "One daily DAG: sensor → load (replace the day) → dbt build", "Idempotent by day; retries and backfills are safe (or02)"],
          ["Quality", "Freshness, volume, key and reconciliation checks; block on key failures", "Bad money figures are worse than late ones"],
        ] } },
        { md: "**Failure modes.** Export late (deadline alert at 07:00, not 08:00); partial file (volume check, dq04); duplicate versions (dedup); time-zone mistakes (one IST date column, sq19). **Trade-off to mention:** a daily batch is simpler and cheaper than streaming, and fresh enough for this need ([Streaming](" + B + "/streaming) st01)." },
      ],
    }),
    note("sd02", {
      level: "Advanced", title: "Real-time stock levels during a flash sale", tags: ["design", "streaming"],
      body: [
        { md: "**Requirements.** During a flash sale (like P017 on 6 November) the app must stop selling a product within seconds of it running out. Peaks of thousands of orders a minute on one product." },
        { md: "**Design.** The order service writes stock reservations to its database; **CDC** streams every change into a Kafka topic keyed by `product_id`, so each product's events stay in order ([Streaming](" + B + "/streaming) st03, st08). A stream processor keeps a running stock count per product in its state and writes it to a low-latency store the app reads. The warehouse gets the same topic for analytics later.\n\n**Hard parts.** The hot key: one product is one partition, so one consumer must keep up; measure it ([Spark](" + B + "/spark) sp07) and keep that consumer's work tiny. Repeats under at-least-once: apply each change once by log position (st11). The source of truth stays the order database: the stream is a fast view, and the checkout still confirms against the database.\n\n**Trade-off.** Exactly-once inside the processor is possible; end-to-end, design for idempotent writes ([Streaming](" + B + "/streaming) st04)." },
      ],
    }),
    note("sd03", {
      level: "Intermediate", title: "Clickstream analytics: from app events to a funnel dashboard", tags: ["design", "clickstream"],
      body: [
        { md: "**Requirements.** Product managers want hourly funnels (view → cart → checkout → purchase) by device. Millions of events a day at scale; events arrive late from phones and some are sent twice." },
        { table: { columns: ["Step", "Design", "Linked task"], rows: [
          ["Collect", "App sends JSON events with a client `event_id` and `event_ts` to a collector, into a topic", "py05"],
          ["Land", "Micro-batches to object storage as Parquet, partitioned by event date; compact small files", "tf02, tf08"],
          ["Clean", "Deduplicate by `event_id`; keep both event time and arrival time", "st11"],
          ["Model", "Sessions (30-minute gap) and the funnel per session", "sq07, sq08"],
          ["Serve", "Hourly funnel table, recomputed for the last few hours to absorb late events", "st10"],
        ] } },
        { md: "**Say why:** event time, not arrival time ([Streaming](" + B + "/streaming) st09); re-compute a look-back window instead of trusting the first hourly number; guests have no customer id, so don't join funnels to customers with `NOT IN` (sq16)." },
      ],
    }),
    note("sd04", {
      level: "Advanced", title: "Moving from a nightly full copy to CDC into a lakehouse", tags: ["design", "cdc", "lakehouse"],
      body: [
        { md: "**Today.** Every night a job copies whole tables from the production database: slow, heavy on the source, misses deletes and in-between changes.\n\n**Target.** A CDC connector reads the database log and publishes changes per table; a job applies them with **MERGE** into Delta or Iceberg tables (by primary key, in log order), so the lakehouse mirrors the source within minutes ([Streaming](" + B + "/streaming) st08, [Table formats](" + B + "/table-formats) tf07). Deletes become deletes (or soft-delete flags for history). Compaction runs on a schedule.\n\n**Migration plan.** Take an initial snapshot (the connector's `r` events), run CDC and the old copy side by side, reconcile counts and sums daily until they match, then retire the old job. **Risks:** schema changes in the source (contract and checks, dq05), the log being retained too briefly, and large backfills after a connector outage." },
      ],
    }),
    note("sd05", {
      level: "Advanced", title: "A data platform for a growing team: what do you build first?", tags: ["design", "platform"],
      body: [
        { md: "**Context.** SynfraMart has a few analysts, scripts on laptops, and a growing list of reports nobody trusts.\n\n**Order of work.**\n\n1. **One warehouse or lakehouse** as the single place for analytics data, with raw, clean and mart layers ([Foundations](" + B + "/foundations) f03).\n2. **Version control and dbt** for every transform, with tests on keys ([dbt](" + B + "/dbt)).\n3. **An orchestrator** with alerts, so failures are seen ([Orchestration](" + B + "/orchestration)).\n4. **Data quality checks** and owners for the top ten tables ([Data quality](" + B + "/data-quality)).\n5. **Access control** and handling of personal data from day one.\n6. Only then: streaming, ML features, self-service tools.\n\n**The interview point:** start with trust and reliability on a small number of important tables, measure (freshness, failures, cost), and grow from demand, not from a list of tools." },
      ],
    }),
  ],
};
