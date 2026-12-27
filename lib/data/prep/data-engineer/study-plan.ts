// Data Engineer workbook: the 4-week study plan.
import type { PrepSection } from "../types";
import { note } from "./sources";

const B = "/prep/data-engineer";

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "4-week study plan",
  intro: "About 1 hour a day, six days a week: roughly 24 hours in all. The seventh day is for rest or catching up. Every day ends with you saying one answer aloud, as in an interview.",
  items: [
    note("plan-week-1", { level: "Basic", title: "Week 1: foundations and SQL", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[One-hour plan](${B}/one-hour-plan), [Common doubts](${B}/doubts); install DuckDB, pandas, Polars, PyArrow; download the practice files`, "Explain what a data engineer does, with one example"],
        ["2", `[Foundations](${B}/foundations) f01–f06 (run f04)`, "Draw SynfraMart's star schema and state its grain"],
        ["3", "Foundations f07–f12 (run f08)", "Explain SCD type 2 and idempotency"],
        ["4", `[SQL](${B}/sql) sq01–sq07`, "Write the dedup query from memory"],
        ["5", "SQL sq08–sq14", "Explain why the MERGE in sq10 is safe to run twice"],
        ["6", "SQL sq15–sq20", "Explain the NOT IN trap and ROWS vs RANGE"],
      ] } }] }),
    note("plan-week-2", { level: "Intermediate", title: "Week 2: Python and Spark", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[Python](${B}/python) py01–py06`, "Choose a tool for 1 GB, 100 GB and 10 TB, and say why"],
        ["2", "Python py07–py12", "Explain the load manifest and why pandas 3 changed `inplace`"],
        ["3", `[Spark](${B}/spark) sp01–sp05`, "Explain jobs, stages, tasks and shuffles"],
        ["4", "Spark sp06–sp10 (run sp07; with Java installed, try sp04)", "Find and fix the skewed key"],
        ["5", "Spark sp11–sp16", "Answer \"my executor keeps dying\" step by step"],
        ["6", "Review: redo three tasks you found hard", "Explain one of them aloud without notes"],
      ] } }] }),
    note("plan-week-3", { level: "Intermediate", title: "Week 3: orchestration, dbt, table formats and streaming", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[Orchestration](${B}/orchestration) or01–or06`, "Explain which day a run processes in Airflow 3"],
        ["2", "Orchestration or07–or12", "List five Airflow 2 → 3 changes"],
        ["3", `[dbt](${B}/dbt) db01–db07 (run db04 and db06 with dbt-duckdb)`, "Explain the incremental filter and its blind spot"],
        ["4", `dbt db08–db12, then [Table formats](${B}/table-formats) tf01–tf05`, "Explain what Delta or Iceberg adds to Parquet"],
        ["5", `Table formats tf06–tf10, then [Streaming](${B}/streaming) st01–st06`, "Explain ordering and delivery guarantees in Kafka"],
        ["6", "Streaming st07–st12", "Explain watermarks with the st10 numbers"],
      ] } }] }),
    note("plan-week-4", { level: "Intermediate", title: "Week 4: quality, cloud, design and the interview", tags: ["plan"],
      body: [{ table: { columns: ["Day", "Study", "Finish with"], rows: [
        ["1", `[Data quality](${B}/data-quality) dq01–dq10`, "Name the five checks and when you block"],
        ["2", `[Cloud platforms](${B}/cloud-platforms) cp01–cp12 (focus on the cloud of your target job)`, "Map your pipeline onto that cloud"],
        ["3", `[Troubleshooting](${B}/troubleshooting) t01–t15`, "Two incident stories with the method"],
        ["4", `[System design](${B}/system-design) sd01–sd05`, "Design sd01 aloud in ten minutes"],
        ["5", `[Interview questions](${B}/interview-questions) q01–q35, aloud`, "Record yourself on five; fix the weakest"],
        ["6", `[HR round](${B}/hr-round), then the [mock test](/practice/prep-data-engineer-mock)`, "Review every wrong answer's section"],
      ] } }] }),
  ],
};
