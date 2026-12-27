// Data Engineer workbook: dbt. The SynfraMart project (synframart_dbt.zip)
// was built with dbt-core and dbt-duckdb; three runs are stored.
import type { PrepSection } from "../types";
import { checked, code, note, onceTask, qa, S } from "./sources";

const B = "/prep/data-engineer";
const dbtDocs = checked("Read in the dbt docs cited.");

export const dbt: PrepSection = {
  slug: "dbt",
  title: "dbt (data build tool)",
  intro: "Sources and refs, staging and marts, materializations, tests, incremental models, snapshots and CI. The practice project `synframart_dbt.zip` runs on your laptop with `pip install dbt-core dbt-duckdb` (DuckDB is the warehouse, a single file). Three runs below are stored; their logs include timings, so yours will differ in the seconds only. See also the site's [dbt lessons](/academies/data/dbt).",
  items: [
    qa("db01", {
      level: "Basic", title: "What does dbt do, and what does it not do?", tags: ["dbt", "basics"],
      answer: "dbt turns `select` statements into tables and views in your warehouse, in the right order. Each **model** is one SQL file; `{{ ref('stg_orders') }}` points at another model, so dbt knows the dependency graph and builds parents first. It also runs **tests**, writes **documentation** and shows **lineage**.\n\ndbt does the **T** of ELT only: it does not extract or load data (another tool lands the raw tables), and it does not process data itself; the warehouse runs the SQL. Mentioning that boundary is what interviewers look for.",
      sources: [S.dbtBuild], v: dbtDocs,
    }),
    note("db02", {
      level: "Basic", title: "Sources, staging and marts: how the SynfraMart project is laid out", tags: ["dbt", "project-structure"],
      body: [
        { md: "- **Sources** (`models/sources.yml`) name the raw tables: here the CSV and JSON practice files, read in place by DuckDB.\n- **Staging** models (`stg_*`, views) do one job each: rename, cast types, deduplicate. Nothing else reads raw data.\n- **Marts** (`fct_orders`, `mart_daily_sales`, `funnel`, tables) hold the business logic and are what dashboards read.\n\nThe staging model for orders is the dedup from [SQL](" + B + "/sql) sq02, written once, in one place:" },
        { code: code("sql", "models/staging/stg_orders.sql", `select
    order_id,
    customer_id,
    cast(order_ts as timestamptz) as order_ts,
    channel,
    status,
    cast(total_inr as integer) as total_inr,
    cast(updated_at as timestamptz) as updated_at
from {{ source('raw', 'orders') }}
qualify row_number() over (partition by order_id order by updated_at desc) = 1`) },
      ],
    }),
    qa("db03", {
      level: "Basic", title: "Materializations: view, table, incremental, ephemeral", tags: ["dbt", "materializations"],
      answer: "- **view:** only the query is stored; always fresh, re-computed on every read. Good for light staging models.\n- **table:** rebuilt in full on every run. Simple and right for small and medium marts.\n- **incremental:** the first run builds the table, later runs only process new or changed rows (db06). For large fact tables.\n- **ephemeral:** not built at all; dbt inlines it as a CTE into the models that use it.\n\n(Many adapters also offer **materialized view**.) Start with view and table; move a model to incremental only when its full rebuild is too slow or too costly.",
      sources: [S.dbtIncremental], v: dbtDocs,
    }),
    onceTask("db04", {
      level: "Intermediate", title: "dbt build: models, snapshot and tests in one run", tags: ["dbt", "build", "task"],
      task: "Unzip the project next to the practice files and run `dbt build`. How many nodes ran, which tests warned, and why does the run still succeed?",
      sources: [S.dbtBuild, S.dbtTests],
      after: [{ md: "**18 nodes: 8 models, 1 snapshot, 9 data tests.** `dbt build` runs each model and then that model's tests before its children, so a failing test on `stg_orders` would stop `fct_orders` from building on bad data. Two tests are set to `severity: warn`: the 5 header/line mismatches ([SQL](" + B + "/sql) sq12) and the 3 orders for an unknown customer (sq13). Known issues that don't block the load go to warn, with an owner; everything else should be `error`." }],
    }),
    note("db05", {
      level: "Intermediate", title: "Tests: generic, singular and what to test first", tags: ["dbt", "tests", "data-quality"],
      body: [
        { md: "dbt ships four **generic tests**: `unique`, `not_null`, `accepted_values` and `relationships`. They are declared under `data_tests:` in YAML (older projects and tutorials say `tests:`; the docs now name the property `data_tests:`). A **singular test** is a SQL file that returns the bad rows; zero rows means pass." },
        { code: code("yaml", "models/schema.yml (part)", `  - name: stg_orders
    columns:
      - name: order_id
        data_tests: [unique, not_null]
      - name: customer_id
        data_tests:
          - relationships:
              arguments:
                to: ref('stg_customers')
                field: customer_id
              config:
                severity: warn`) },
        { md: "**Test first:** the primary key of every model (`unique` + `not_null`), the foreign keys that feed joins (`relationships`), and the status or type columns that drive business logic (`accepted_values`). Packages such as dbt-utils and dbt-expectations add more, and dbt **unit tests** (db11) check the logic on fixed inputs." },
      ],
      sources: [S.dbtTests, S.dbtTestsProp], v: dbtDocs, volatile: true,
    }),
    onceTask("db06", {
      level: "Intermediate", title: "An incremental model: run it, add a batch, run it again", tags: ["dbt", "incremental", "task"],
      task: "Build `fct_orders` (incremental, `delete+insert` on `order_id`), append the 8 November batch to the raw orders, and run it again. How many rows does the second run process?",
      sources: [S.dbtIncremental, S.dbtStrategy],
      mistake: ["An incremental filter of `updated_at > max(updated_at)` with no look-back.", "A late update with an older timestamp is skipped forever. Re-process a window (for example the last 3 days) and let the unique key replace the rows, or rebuild with `--full-refresh` on a schedule."],
      after: [{ md: "The second run processes **130 rows** (100 new orders and 30 updates), not 2,100: inside `{% if is_incremental() %}` the model only selects orders updated after the newest `updated_at` already in the table, and `delete+insert` replaces the 30 orders that changed. The table goes from 2,000 to 2,100 orders, one row each." }],
    }),
    onceTask("db07", {
      level: "Advanced", title: "Snapshots: SCD type 2 with dbt, and what they can miss", tags: ["dbt", "snapshots", "scd", "task"],
      task: "Snapshot the customer list as it was on 1 November, then as it was on 7 November. How many versions are closed, and what happened to customer C0032?",
      sources: [S.dbtSnapshots],
      after: [{ md: "27 customers changed, so 27 versions are closed (`dbt_valid_to` set) and the table has 427 rows. **C0032 moved twice** (Chennai/new to Kochi/regular to Kochi/vip, [Foundations](" + B + "/foundations) f08), but the snapshot only shows Chennai then Kochi/vip: a snapshot records the state **when it runs**, so a change that is overwritten between two runs is lost. If every change matters, read the source's change log ([Streaming](" + B + "/streaming) st08, CDC) instead of snapshotting the current table. Snapshots here are defined in YAML (the current style) with the `timestamp` strategy on `updated_at`." }],
    }),
    qa("db08", {
      level: "Intermediate", title: "Which materialization would you pick for each SynfraMart model, and why?", tags: ["dbt", "materializations", "design"],
      answer: "- `stg_*`: **view**. Light renames and casts; always fresh; nothing to store.\n- `fct_orders`: **incremental**. It grows every day, and only a few orders change.\n- `mart_daily_sales`, `funnel`: **table**. Small, read often by dashboards, cheap to rebuild in full.\n- A helper used by one model only: **ephemeral**.\n\nThe question behind the question: what does a full rebuild cost, how fresh must it be, and how often is it read?",
    }),
    qa("db09", {
      level: "Advanced", title: "Incremental strategies: append, merge, delete+insert, insert_overwrite, microbatch", tags: ["dbt", "incremental", "strategies"],
      answer: "- **append:** insert the new rows only. Fast, but repeats create duplicates; for immutable events.\n- **merge:** update matching rows on `unique_key`, insert the rest (like [SQL](" + B + "/sql) sq10).\n- **delete+insert:** delete the matching keys, then insert. Same result as merge for most uses; the SynfraMart project uses it.\n- **insert_overwrite:** replace whole partitions (for example whole days). Good for large date-partitioned tables.\n- **microbatch:** dbt splits the work into time batches by an event-time column and can retry or backfill single batches.\n\nWhich ones work depends on the adapter (warehouse); check the adapter's page before choosing.",
      sources: [S.dbtStrategy], v: dbtDocs, volatile: true,
    }),
    qa("db10", {
      level: "Advanced", title: "CI for dbt: Slim CI with state and defer", tags: ["dbt", "ci"],
      answer: "Rebuilding the whole project on every pull request is slow and costly. **Slim CI** builds only what changed:\n\n```\ndbt build --select state:modified+ --defer --state path/to/prod-artifacts\n```\n\n- `state:modified+` selects models whose code changed, plus everything downstream of them, by comparing with the production `manifest.json`.\n- `--defer` makes unchanged parents resolve to the **production** tables instead of rebuilding them in the CI schema.\n\nAdd a lint step (for example sqlfluff) and require the CI job to pass before merge.",
      sources: [S.dbtState, S.dbtDefer], v: dbtDocs,
    }),
    qa("db11", {
      level: "Intermediate", title: "Data tests vs unit tests in dbt", tags: ["dbt", "tests", "unit-tests"],
      answer: "- **Data tests** check the real data after a build: \"is `order_id` unique today?\" They catch bad input.\n- **Unit tests** check a model's **logic** on small, fixed input rows you write in YAML, with the expected output, before the model is built. They catch bad SQL: for example, \"an order with an older `updated_at` must not replace a newer one\".\n\nUse unit tests for tricky logic (dedup rules, time zones, edge cases); use data tests for every key and assumption about the source.",
      sources: [S.dbtUnit], v: dbtDocs,
    }),
    note("db12", {
      level: "Intermediate", title: "dbt today: dbt Core, the dbt platform and dbt v2", tags: ["dbt", "versions"],
      body: [
        { md: "- **dbt Core** is the open-source command-line tool used in this workbook (dbt-core 1.12.8 on PyPI when checked).\n- **The dbt platform** is dbt Labs' hosted product (the docs' current name for what was called dbt Cloud): IDE, job scheduler, CI and documentation hosting.\n- **dbt v2** reached general availability on 14 September 2026, according to the dbt versions page read for this workbook. Old answers saying \"dbt Cloud\" are not wrong about the product, only about its name.\n- **Certification:** dbt Labs runs its own certification exam (name and format on its page, needs verification — recheck against current source)." },
      ],
      sources: [S.dbtVersions, S.dbtPlatform, S.dbtCoreSdist, S.dbtCert],
      v: checked("dbt Core version, the dbt platform name and the dbt v2 GA date read on the pages cited; the certification's name and format were not confirmed."), volatile: true,
    }),
  ],
};
