// Data Engineer workbook: orchestration with Apache Airflow 3. The three DAG
// files were parsed and imported with Airflow (validated), never scheduled.
import type { PrepSection } from "../types";
import { checked, dagTask, note, qa, S } from "./sources";

const B = "/prep/data-engineer";
const af = checked("Read in the Airflow docs cited (stable docs, Airflow 3.4).");

export const orchestration: PrepSection = {
  slug: "orchestration",
  title: "Orchestration (Apache Airflow 3)",
  intro: "DAGs, schedules and data intervals, sensors, retries, backfills, XCom, assets and what changed in Airflow 3. Three SynfraMart DAG files come in `synframart_dags.zip`; they were **parsed and imported with Airflow 3.4.1** (the DAG and its task graph load), never scheduled or run. The site's [Airflow lessons](/academies/data/airflow) go deeper on setup.",
  items: [
    qa("or01", {
      level: "Basic", title: "What is a DAG, a task and a DAG run?", tags: ["airflow", "basics"],
      answer: "- A **DAG** (directed acyclic graph) is a pipeline: tasks plus the order they run in, with no loops. In Airflow it is a Python file that only *describes* the work.\n- A **task** is one step (run a SQL file, call an API, run `dbt build`), made from an operator or a `@task` function.\n- A **DAG run** is one execution of the DAG for one **logical date** (Airflow 3's name for what Airflow 2 called the execution date), and a **task instance** is one task inside one run.\n\nThe scheduler creates runs from the schedule; workers execute the task instances; the UI and API show their state.",
      sources: [S.afDags], v: af,
      mistake: ["Doing heavy work (database queries, API calls) at the top level of the DAG file.", "The DAG processor parses every file again and again. Keep the top level cheap; do the work inside tasks."],
    }),
    dagTask("or02", {
      level: "Intermediate", title: "A daily DAG: sensor, idempotent load, dbt", tags: ["airflow", "dag", "idempotency", "sensor", "task"],
      task: "Read the daily sales DAG: it waits for the export file, replaces one day of orders (delete, then insert, in one transaction), then runs `dbt build` for the mart. Which day does the run on 8 November load, and why is a retry safe?",
      sources: [S.afDagRun, S.afSensors, S.afUpgrade],
      why: "\"Walk me through a DAG you built\" is the most common Airflow question. Know why each setting is there.",
      after: [{ md: "**The 8 November run loads 7 November.** In Airflow 3, a bare cron string such as `\"30 2 * * *\"` runs on `CronTriggerTimetable`, whose data interval has zero width, so `{{ ds }}` would be the run's own date (8 November). `CronDataIntervalTimetable` gives each run the day before it: data interval 7 Nov 02:30 to 8 Nov 02:30 UTC, `ds = 2026-11-07`. **A retry is safe** because the load deletes that day before inserting it. `mode=\"reschedule\"` frees the worker slot between sensor checks, and `max_active_runs=1` stops two runs writing at once." }],
    }),
    dagTask("or03", {
      level: "Intermediate", title: "TaskFlow: an hourly DAG that publishes an asset", tags: ["airflow", "taskflow", "assets", "task"],
      task: "Read the hourly clickstream DAG, written with `@dag` and `@task`. How does the run know which hour to process, and what does `outlets=[HOURLY]` do?",
      sources: [S.afAssets, S.afXcom],
      after: [{ md: "The run reads `data_interval_start` and `data_interval_end` from the context, so re-running 14:00 processes 14:00 to 15:00 again, not \"the last hour from now\". The `extract` task returns a small dict: TaskFlow passes it to `aggregate` through **XCom**, which is for small values only (ids, paths, counts), never the data itself. When `aggregate` succeeds, Airflow records an update to the `HOURLY` **asset** (Airflow 2 called these datasets)." }],
    }),
    dagTask("or04", {
      level: "Intermediate", title: "Run on data, not on the clock: an asset-scheduled DAG", tags: ["airflow", "assets", "task"],
      task: "The funnel DAG has `schedule=[Asset(...)]`. When does it run?",
      sources: [S.afAssets],
      after: [{ md: "It runs each time the hourly DAG updates the asset, so the funnel is never built from an hour that has not landed yet, and it doesn't run when nothing new arrived. Schedule on data when one pipeline feeds another; schedule on time when the input arrives at a known time from outside Airflow." }],
    }),
    qa("or05", {
      level: "Intermediate", title: "Logical date and data interval: which day does a run process?", tags: ["airflow", "scheduling"],
      answer: "Every run has a **logical date** and a **data interval** (`data_interval_start`, `data_interval_end`). Templates such as `{{ ds }}` come from the logical date. In Airflow 3:\n\n- A bare cron string (`\"@daily\"`, `\"30 2 * * *\"`) uses `CronTriggerTimetable` by default (the setting `[scheduler] create_cron_data_intervals` is now `False`). Its data interval is a point: start and end are the same, so `ds` is the date the run starts.\n- `CronDataIntervalTimetable` (or `create_cron_data_intervals = True`) gives back-to-back intervals and runs at the **end** of each one, so the run on the 8th processes the 7th: the Airflow 2 behaviour.\n\nIn an interview: \"each run processes its own data interval, never `now()`; that's what makes backfills and retries correct.\"",
      sources: [S.afUpgrade, S.afDagRun], v: af, volatile: true,
      mistake: ["Filtering on `datetime.now()` or \"yesterday\" inside a task.", "A retry or backfill then processes the wrong day. Use the run's data interval or `ds`."],
    }),
    qa("or06", {
      level: "Intermediate", title: "Catchup and backfill", tags: ["airflow", "backfill"],
      answer: "**Catchup:** when a DAG's start date is in the past, should the scheduler create a run for every interval it missed? In Airflow 3 the default is **off** (`catchup_by_default` is `False`), so set `catchup=True` only when you want that.\n\n**Backfill** is running past intervals on purpose, for example after fixing a bug in a transform. Airflow 3 does it through the scheduler, from the UI or the CLI:\n\n```\nairflow backfill create --dag-id synframart_daily_sales \\\n  --from-date 2026-11-01 --to-date 2026-11-07\n```\n\nA backfill is only safe if each run is idempotent and processes only its own interval (or02).",
      sources: [S.afDagRun, S.afUpgrade], v: af, volatile: true,
    }),
    qa("or07", {
      level: "Basic", title: "Sensors: poke vs reschedule, and deferrable operators", tags: ["airflow", "sensors"],
      answer: "A **sensor** waits for something (a file, a partition, another DAG) before the next task runs.\n\n- `mode=\"poke\"` holds a worker slot for the whole wait, checking every `poke_interval`. Fine for waits of seconds or a few minutes.\n- `mode=\"reschedule\"` releases the slot between checks. Use it for long waits.\n- **Deferrable** operators and sensors hand the wait to the triggerer process and free the worker completely, which scales best when many tasks wait at once.\n\nAlways set a `timeout`, so a missing file fails loudly instead of waiting forever.",
      sources: [S.afSensors], v: af,
    }),
    qa("or08", {
      level: "Intermediate", title: "Retries, timeouts and alerts: what do you set on a production task?", tags: ["airflow", "reliability"],
      answer: "- `retries` and `retry_delay` (and `retry_exponential_backoff`) for temporary failures; never rely on them for logic bugs.\n- `execution_timeout`, so a hung task fails instead of running all night.\n- Failure callbacks or notifiers to the on-call channel, with the DAG, task, run and log link.\n- For \"must be ready by 08:00\": Airflow 3 **removed SLAs**. Their replacement is **Deadline Alerts** (new in Airflow 3.1, marked experimental): an alert when a run hasn't finished by a deadline you define.\n\nPut idempotency first: retries are only safe if a second attempt cannot double the data.",
      sources: [S.afDeadline, S.afUpgrade], v: af, volatile: true,
    }),
    qa("or09", {
      level: "Intermediate", title: "How do you pass data between tasks?", tags: ["airflow", "xcom"],
      answer: "Don't pass the data; pass a **pointer** to it. Task A writes its output to storage (a table, a Parquet path for the run's interval) and returns the path or row count through **XCom**; task B reads from that path.\n\nXCom is stored in Airflow's metadata database and is meant for small values. Pushing a DataFrame through XCom slows the scheduler's database and breaks on large data. (Custom XCom back-ends can store values in object storage, but the pattern of passing references stays the best default.)",
      sources: [S.afXcom], v: af,
    }),
    qa("or10", {
      level: "Advanced", title: "A DAG works locally but its tasks fail on the cluster. What do you check?", tags: ["airflow", "troubleshooting"],
      answer: "1. **Read the task log first**, not the DAG list: the real error is there.\n2. **Dependencies:** the package is installed on your machine but not in the workers' image or environment.\n3. **Paths and files:** a local path that doesn't exist on the worker; use object storage or a shared volume.\n4. **Connections and secrets:** names that exist locally but not in the cluster's connections or secrets backend.\n5. **Time zone and dates:** the cluster's default time zone or the data interval differs from what you tested.\n6. **Resources:** the task is killed for memory (often shown as a lost task or a zombie).\n7. **Airflow 3 specifics:** tasks no longer access the metadata database directly; code that imported Airflow models to query it must use the API or the task SDK instead.",
      sources: [S.afUpgrade], v: af,
    }),
    note("or11", {
      level: "Intermediate", title: "Airflow 2 to 3: what changed (and what old tutorials still show)", tags: ["airflow", "airflow-3", "migration"],
      body: [
        { table: { columns: ["Airflow 2 (old tutorials)", "Airflow 3"], rows: [
          ["`from airflow import DAG`; `airflow.operators.python`", "`from airflow.sdk import DAG, dag, task, Asset`; common operators from the standard provider (`airflow.providers.standard...`)"],
          ["`schedule_interval=`", "`schedule=` (the old argument is gone)"],
          ["`execution_date`", "`logical_date`; `execution_date` and several related keys (`prev_ds`, `next_ds`, `yesterday_ds` …) were removed from the task context"],
          ["Cron string: daily intervals (CronDataIntervalTimetable)", "Cron string: CronTriggerTimetable by default (zero-width interval); use CronDataIntervalTimetable for the old behaviour"],
          ["`catchup` default True", "`catchup_by_default` is False"],
          ["Datasets", "Assets"],
          ["SLAs (`sla=`)", "Removed; Deadline Alerts (Airflow 3.1, experimental)"],
          ["`airflow webserver`", "`airflow api-server` (the UI is served by the API server); Simple Auth is the default auth manager"],
          ["`airflow dags backfill`", "`airflow backfill create`, run by the scheduler"],
          ["Tasks may use the metadata database directly", "Tasks talk to the API server through the task SDK, not the database"],
        ] } },
        { md: "Airflow 3.0.0 was released on 22 April 2025; the latest release when this page was checked was 3.4.1 (11 December 2026). If a job description says \"Airflow 2\", expect a migration project." },
      ],
      sources: [S.afUpgrade, S.afReleases, S.afAssets, S.afDeadline], v: af, volatile: true,
    }),
    qa("or12", {
      level: "Intermediate", title: "Airflow alternatives: when would you pick something else?", tags: ["orchestration", "tools"],
      answer: "Name the trade-off, not a favourite:\n\n- **Asset-first orchestrators** (for example Dagster) model tables as first-class objects with lineage, which suits teams that think in tables more than tasks.\n- **Python-first workflow tools** (for example Prefect) make dynamic, code-driven flows easy with little set-up.\n- **Managed cloud schedulers** (Data Factory in Microsoft Fabric, Google Cloud's Managed Airflow, Databricks Lakeflow Jobs) remove the platform work and tie you closer to one cloud.\n- **dbt's own job scheduler** is enough when the pipeline is only SQL transforms in the warehouse.\n- **cron** is fine for one script with no dependencies.",
      sources: [S.composer, S.lakeflowJobs, S.fabric], v: checked("Managed service names read on the docs pages cited; the other tools are named as examples only, with no claims about their current features."),
    }),
  ],
};
