// Data Engineer workbook: the one-hour plan and the practice setup (no
// Docker, no cloud account, no server: pip packages on the downloadable
// SynfraMart files).
import type { PrepSection } from "../types";
import { note } from "./sources";

const B = "/prep/data-engineer";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "One-hour plan",
  intro: `Interview tomorrow? Use this page. More time? Start with the [4-week plan](${B}/study-plan) and come back here the evening before.`,
  items: [
    note("plan-1h", {
      level: "Basic", title: "One hour before the interview, and the practice setup", tags: ["plan", "setup"],
      body: [
        { table: { columns: ["Minutes", "Do this", "Where"], rows: [
          ["0–10", "Say your introduction and one pipeline story aloud, twice", `[HR round](${B}/hr-round): h01, h03`],
          ["10–20", "ETL vs ELT, star schema grain, SCD type 2, idempotency", `[Foundations](${B}/foundations): f02, f05, f07, f10`],
          ["20–30", "Write the dedup query (latest version per key) and a MERGE from memory", `[SQL](${B}/sql): sq02, sq10`],
          ["30–40", "Shuffles, skew and the small-files problem in plain words", `[Spark](${B}/spark): sp02, sp07, sp12`],
          ["40–50", "Draw the daily sales pipeline: sources, layers, orchestration, checks", `[System design](${B}/system-design): sd01`],
          ["50–60", "One troubleshooting scenario, then two questions for the interviewer", `[Troubleshooting](${B}/troubleshooting): t02; [HR round](${B}/hr-round): h08`],
        ] } },
        { md: `**The practice setup.** Download the [practice files](/downloads/prep/data-engineer/README.md) into one folder and unzip the two zips there. They are one week (1–7 November 2026) at **SynfraMart**, a fictional Indian e-commerce company: orders, order lines, customers and their changes, products, payments, the next day's batch, a day of app and website clickstream, and change events from the orders database. The files are made from a fixed seed, so your numbers match the ones on these pages. Customers are ids with example.com addresses; no real person or company appears.` },
        { md: "**What you need:** Python 3 and `pip install duckdb pandas polars pyarrow` for most tasks; `pip install dbt-core dbt-duckdb` for the dbt tasks; `pip install deltalake \"pyiceberg[sql-sqlite,pyarrow]\"` for the table-format tasks; Node.js for one SQLite task. No Docker, cloud account, database server or paid tool. Spark tasks need a Java 17, 21 or 25 runtime as well: they are marked \"not executed\" here because the build machine had none, so read them and run them on your own laptop if you can." },
        { md: "**How to read the labels.** \"Run by the SynfraCore team on … (date)\" means the output shown came from running that exact code on these files. \"Parsed and imported\" (the Airflow DAGs) means the file loads and its task graph is right, not that it ran. \"Reviewed against … docs, not executed\" means read against the official page on the date shown. Cloud and certification facts change: each one shows the date it was last checked." },
      ],
    }),
  ],
};
