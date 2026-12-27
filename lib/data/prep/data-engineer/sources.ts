// Data Engineer workbook (PREP14, 2026-12-27): sources, verification helpers
// and stored outputs.
//
// Honesty rule (owner, Phase 10, carried forward): every "Run by the
// SynfraCore team on <engine> (<date>)" label, the code and the output on the
// page come from a stored RUN RECORD (runs/*.json, written by
// scripts/prep/de-runs.mjs). Build tasks (DuckDB, pandas, Polars, PyArrow,
// node:sqlite) are re-run by scripts/test-prep-data-engineer.mjs and compared
// byte for byte whenever the recorded versions are installed; the dbt,
// delta-rs and pyiceberg runs were done once (their logs carry timings), and
// the test compares each script's SHA-256 instead. The Airflow DAG files were
// parsed and imported with Airflow (record with `check`): "validated", never
// "run". Spark could not run here (no full JDK: the pip runtime jdk4py lacks
// the jdk.incubator.vector module Spark 4 asks for), so Spark code is
// "Reviewed against Spark 4.3.0 docs, not executed". Kafka has no broker here:
// concepts plus an example output that says it is an example. Cloud services
// are "Reviewed against <docs page, date>, not executed". Definitions are
// never run-verified.
//
// All data is synthetic: SynfraMart is a fictional e-commerce company; its
// customers are ids with example.com addresses, no names.
import type { CodeBlock, GlossaryItem, Level, NoteItem, QaItem, Source, TaskItem, Verification } from "../types";
import buildRecords from "./runs/build-records.json";
import onceRecords from "./runs/once-records.json";
import airflowRecords from "./runs/airflow-records.json";

export const CHECKED = "2026-12-27";
export const V = { lastChecked: CHECKED };
export const SPARK = "Spark 4.3.0";

export type RunRecord = { sha: string; command: string; output: string; exit: number; engine: string; date: string; check?: string };
const REC = {
  build: buildRecords as Record<string, RunRecord>,
  once: onceRecords as Record<string, RunRecord>,
  airflow: airflowRecords as Record<string, RunRecord>,
};
/** Build tasks written for node:sqlite (the rest are Python). */
export const NODE_TASKS = ["sq11"];
/** One-time tasks written in bash (dbt); the rest are Python. */
export const SH_TASKS = ["db04", "db06", "db07"];
const ok = (r: RunRecord | undefined): r is RunRecord => Boolean(r && r.exit === 0 && r.output.trim());

const s = (label: string, url: string): Source => ({ label, url });
const ms = (label: string, path: string) => s(`Microsoft Learn: ${label}`, `https://learn.microsoft.com/en-us/${path}`);
const aws = (label: string, url: string) => s(`AWS docs: ${label}`, url);
const gcp = (label: string, path: string) => s(`Google Cloud docs: ${label}`, `https://docs.cloud.google.com/${path}`);

export const S = {
  // Engines this workbook runs on
  duckdbMerge: s("DuckDB docs: MERGE INTO statement", "https://duckdb.org/docs/stable/sql/statements/merge_into"),
  duckdbQualify: s("DuckDB docs: QUALIFY clause", "https://duckdb.org/docs/stable/sql/query_syntax/qualify"),
  duckdbExplain: s("DuckDB docs: EXPLAIN ANALYZE", "https://duckdb.org/docs/stable/guides/meta/explain_analyze"),
  polarsLazy: s("Polars user guide: lazy API", "https://docs.pola.rs/user-guide/concepts/lazy-api/"),
  pandas3: s("pandas: what's new in 3.0.0 (21 January 2026)", "https://pandas.pydata.org/docs/whatsnew/v3.0.0.html"),
  pandas21: s("pandas: what's new in 2.1.0", "https://pandas.pydata.org/docs/whatsnew/v2.1.0.html"),
  pandasIndex: s("pandas: release notes", "https://pandas.pydata.org/docs/whatsnew/index.html"),
  parquet: s("Apache Parquet: file format", "https://parquet.apache.org/docs/file-format/"),
  // Spark
  sparkCluster: s(`Spark docs (${"4.3.0"}): cluster mode overview`, "https://spark.apache.org/docs/latest/cluster-overview.html"),
  sparkTuning: s("Spark docs (4.3.0): performance tuning", "https://spark.apache.org/docs/latest/sql-performance-tuning.html"),
  sparkHome: s("Spark docs (4.3.0): overview", "https://spark.apache.org/docs/latest/"),
  sparkStreaming: s("Spark docs (4.3.0): Structured Streaming", "https://spark.apache.org/docs/latest/streaming/index.html"),
  sparkConnect: s("Spark docs (4.3.0): Spark Connect", "https://spark.apache.org/docs/latest/spark-connect-overview.html"),
  sparkDownloads: s("Apache Spark downloads", "https://spark.apache.org/downloads.html"),
  // Airflow
  afDags: s("Airflow docs: Dags", "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html"),
  afDagRun: s("Airflow docs: Dag runs (catchup, backfill)", "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html"),
  afSensors: s("Airflow docs: sensors", "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/sensors.html"),
  afXcom: s("Airflow docs: XComs", "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/xcoms.html"),
  afDeadline: s("Airflow docs: Deadline Alerts", "https://airflow.apache.org/docs/apache-airflow/stable/howto/deadline-alerts.html"),
  afUpgrade: s("Airflow docs: upgrading to Airflow 3", "https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html"),
  afAssets: s("Airflow docs: asset definitions", "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/assets.html"),
  afReleases: s("Airflow release notes", "https://airflow.apache.org/docs/apache-airflow/stable/release_notes.html"),
  // dbt
  dbtIncremental: s("dbt docs: incremental models", "https://docs.getdbt.com/docs/build/incremental-models"),
  dbtStrategy: s("dbt docs: incremental strategy", "https://docs.getdbt.com/docs/build/incremental-strategy"),
  dbtSnapshots: s("dbt docs: snapshots", "https://docs.getdbt.com/docs/build/snapshots"),
  dbtBuild: s("dbt docs: dbt build", "https://docs.getdbt.com/reference/commands/build"),
  dbtTests: s("dbt docs: data tests", "https://docs.getdbt.com/docs/build/data-tests"),
  dbtTestsProp: s("dbt docs: data_tests property", "https://docs.getdbt.com/reference/resource-properties/data-tests"),
  dbtUnit: s("dbt docs: unit tests", "https://docs.getdbt.com/docs/build/unit-tests"),
  dbtState: s("dbt docs: state selection (Slim CI)", "https://docs.getdbt.com/reference/node-selection/state-selection"),
  dbtDefer: s("dbt docs: defer", "https://docs.getdbt.com/reference/node-selection/defer"),
  dbtVersions: s("dbt docs: dbt versions", "https://docs.getdbt.com/docs/dbt-versions/core"),
  dbtPlatform: s("dbt docs: dbt platform features", "https://docs.getdbt.com/docs/cloud/about-cloud/dbt-cloud-features"),
  dbtCoreSdist: s("PyPI: dbt-core", "https://pypi.org/project/dbt-core/"),
  dbtCert: s("dbt Labs: certification", "https://www.getdbt.com/dbt-certification"),
  // Table formats
  iceberg: s("Apache Iceberg docs", "https://iceberg.apache.org/docs/latest/"),
  icebergSpec: s("Apache Iceberg table spec", "https://iceberg.apache.org/spec/"),
  delta: s("Delta Lake docs", "https://docs.delta.io/latest/delta-intro.html"),
  deltaUtil: s("Delta Lake docs: table utility commands (VACUUM)", "https://docs.delta.io/delta-utility/"),
  deltaDv: s("Delta Lake docs: deletion vectors", "https://docs.delta.io/delta-deletion-vectors/"),
  deltaCluster: s("Delta Lake docs: liquid clustering", "https://docs.delta.io/delta-clustering/"),
  uniform: s("Databricks docs: read Delta tables with Iceberg clients (UniForm)", "https://docs.databricks.com/aws/en/delta/uniform"),
  // Kafka and CDC
  kafkaDesign: s("Apache Kafka 4.4 docs: design", "https://kafka.apache.org/44/design/design/"),
  kafkaConsumer: s("Apache Kafka 4.4 docs: consumer configs", "https://kafka.apache.org/44/configuration/consumer-configs/"),
  kafkaProducer: s("Apache Kafka 4.4 docs: producer configs", "https://kafka.apache.org/44/configuration/producer-configs/"),
  kafkaKraft: s("Apache Kafka 4.0 docs: ZooKeeper to KRaft", "https://kafka.apache.org/40/getting-started/zk2kraft/"),
  kafkaDownloads: s("Apache Kafka downloads", "https://kafka.apache.org/community/downloads/"),
  debezium: s("Debezium docs: PostgreSQL connector", "https://debezium.io/documentation/reference/stable/connectors/postgresql.html"),
  // AWS
  glue: aws("What is AWS Glue?", "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html"),
  glueVersions: aws("AWS Glue versions", "https://docs.aws.amazon.com/glue/latest/dg/release-notes.html"),
  emr: aws("What is Amazon EMR?", "https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-what-is-emr.html"),
  emrServerless: aws("What is Amazon EMR Serverless?", "https://docs.aws.amazon.com/emr/latest/EMR-Serverless-UserGuide/emr-serverless.html"),
  redshiftServerless: aws("What is Amazon Redshift Serverless?", "https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-whatis.html"),
  redshiftClusters: aws("Amazon Redshift provisioned clusters", "https://docs.aws.amazon.com/redshift/latest/mgmt/working-with-clusters.html"),
  kinesis: aws("What is Amazon Kinesis Data Streams?", "https://docs.aws.amazon.com/streams/latest/dev/introduction.html"),
  firehose: aws("What is Amazon Data Firehose?", "https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html"),
  msk: aws("Amazon MSK developer guide", "https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html"),
  flink: aws("What is Amazon Managed Service for Apache Flink?", "https://docs.aws.amazon.com/managed-flink/latest/java/what-is.html"),
  dataPipeline: aws("What is AWS Data Pipeline?", "https://docs.aws.amazon.com/datapipeline/latest/DeveloperGuide/what-is-datapipeline.html"),
  athena: aws("What is Amazon Athena?", "https://docs.aws.amazon.com/athena/latest/ug/what-is.html"),
  athenaIceberg: aws("Query Apache Iceberg tables (Athena)", "https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg.html"),
  lakeFormation: aws("What is AWS Lake Formation?", "https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html"),
  // Azure and Fabric
  fabric: ms("What is Microsoft Fabric", "fabric/fundamentals/microsoft-fabric-overview"),
  onelake: ms("OneLake, the unified data lake", "fabric/onelake/onelake-overview"),
  synapseMigration: ms("Migration planning: Azure Synapse dedicated SQL pools to Fabric", "fabric/data-warehouse/migration-synapse-dedicated-sql-pool-planning"),
  synapse: ms("What is Azure Synapse Analytics?", "azure/synapse-analytics/overview-what-is"),
  adf: ms("Introduction to Azure Data Factory", "azure/data-factory/introduction"),
  databricksAzure: ms("What is Azure Databricks?", "azure/databricks/introduction/"),
  deltaAzure: ms("What is Delta Lake in Azure Databricks?", "azure/databricks/delta/"),
  eventHubs: ms("What is Azure Event Hubs?", "azure/event-hubs/event-hubs-about"),
  streamAnalytics: ms("Introduction to Azure Stream Analytics", "azure/stream-analytics/stream-analytics-introduction"),
  adls: ms("Azure Data Lake Storage overview", "azure/storage/blobs/data-lake-storage-introduction"),
  adlsGen1: ms("What is Azure Data Lake Storage Gen1? (retired)", "azure/data-lake-store/data-lake-store-overview"),
  // Google Cloud
  bigquery: gcp("BigQuery overview", "bigquery/docs/introduction"),
  bqPartition: gcp("BigQuery: introduction to partitioned tables", "bigquery/docs/partitioned-tables"),
  bqCluster: gcp("BigQuery: introduction to clustered tables", "bigquery/docs/clustered-tables"),
  bqEditions: gcp("BigQuery editions", "bigquery/docs/editions-intro"),
  bqPricing: s("Google Cloud: BigQuery pricing", "https://cloud.google.com/bigquery/pricing"),
  bqIceberg: gcp("BigQuery: Apache Iceberg managed tables", "bigquery/docs/iceberg-tables"),
  dataflow: gcp("Dataflow overview", "dataflow/docs/overview"),
  pubsub: gcp("Pub/Sub overview", "pubsub/docs/overview"),
  pubsubLite: gcp("Pub/Sub Lite (deprecated)", "pubsub/lite/docs"),
  dataproc: gcp("Managed Service for Apache Spark on clusters (Dataproc) overview", "dataproc/docs/concepts/overview"),
  composer: gcp("Managed Airflow (Gen 3) overview", "composer/docs/composer-3/composer-overview"),
  // Snowflake
  sfArch: s("Snowflake docs: key concepts and architecture", "https://docs.snowflake.com/en/user-guide/intro-key-concepts"),
  sfTimeTravel: s("Snowflake docs: Time Travel", "https://docs.snowflake.com/en/user-guide/data-time-travel"),
  sfIceberg: s("Snowflake docs: Apache Iceberg tables", "https://docs.snowflake.com/en/user-guide/tables-iceberg"),
  sfStreams: s("Snowflake docs: streams", "https://docs.snowflake.com/en/user-guide/streams-intro"),
  sfDynamic: s("Snowflake docs: dynamic tables", "https://docs.snowflake.com/en/user-guide/dynamic-tables-about"),
  snowpipe: s("Snowflake docs: Snowpipe", "https://docs.snowflake.com/en/user-guide/data-load-snowpipe-intro"),
  // Databricks
  databricks: s("Databricks docs: what is Databricks?", "https://docs.databricks.com/aws/en/introduction/"),
  unityCatalog: s("Databricks docs: Unity Catalog", "https://docs.databricks.com/aws/en/data-governance/unity-catalog/"),
  lakeflowPipelines: s("Databricks docs: Spark Declarative Pipelines on Lakeflow", "https://docs.databricks.com/aws/en/ldp/"),
  lakeflowJobs: s("Databricks docs: Lakeflow Jobs", "https://docs.databricks.com/aws/en/jobs/"),
  dbsql: s("Databricks docs: data warehousing on Databricks", "https://docs.databricks.com/aws/en/sql/"),
  // Certifications
  awsDea: s("AWS Certified Data Engineer - Associate", "https://aws.amazon.com/certification/certified-data-engineer-associate/"),
  dp700: ms("Microsoft Certified: Fabric Data Engineer Associate", "credentials/certifications/fabric-data-engineer-associate/"),
  dp203: ms("Microsoft Certified: Azure Data Engineer Associate (retired)", "credentials/certifications/azure-data-engineer/"),
  gcpPde: s("Google Cloud: Professional Data Engineer", "https://cloud.google.com/learn/certification/data-engineer"),
  dbxAssoc: s("Databricks Certified Data Engineer Associate", "https://www.databricks.com/learn/certification/data-engineer-associate"),
  dbxPro: s("Databricks Certified Data Engineer Professional", "https://www.databricks.com/learn/certification/data-engineer-professional"),
  dbxSpark: s("Databricks Certified Associate Developer for Apache Spark", "https://www.databricks.com/learn/certification/apache-spark-developer-associate"),
  snowpro: s("Snowflake certifications (SnowPro)", "https://learn.snowflake.com/en/certifications/"),
};

/** Read against the cited source on CHECKED, or on the date given. */
export const checked = (method: string, on: string = CHECKED): Verification => ({ status: "source-checked", method, checkedOn: on });
/** Plain teaching content with no changing facts. */
export const plain: Verification = { status: "author-reviewed", method: "Teaching content with no changing facts.", checkedOn: CHECKED };
/** A fact not yet checked against a current source. */
export const unchecked = (what: string): Verification => ({ status: "needs-verification", method: what, checkedOn: CHECKED });

export const code = (lang: string, label: string, text: string): CodeBlock => ({ label, lang, code: text });

type Base = { level: Level; title: string; tags: string[]; sources?: Source[]; why?: string; mistake?: [string, string]; volatile?: boolean };
const base = (id: string, b: Base) => ({
  id, level: b.level, title: b.title, tags: b.tags, sources: b.sources ?? [],
  ...(b.why ? { whyItMatters: b.why } : {}),
  ...(b.mistake ? { mistake: { mistake: b.mistake[0], fix: b.mistake[1] } } : {}),
  ...(b.volatile ? { volatile: V } : {}),
});

export const qa = (id: string, b: Base & { answer: string; v?: Verification }): QaItem => ({
  ...base(id, b), ...(b.volatile && b.v ? { volatile: { lastChecked: b.v.checkedOn } } : {}), type: "qa", answer: b.answer, verification: b.v ?? plain,
});
export const note = (id: string, b: Base & { body: NoteItem["body"]; v?: Verification }): NoteItem => ({
  ...base(id, b), ...(b.volatile && b.v ? { volatile: { lastChecked: b.v.checkedOn } } : {}), type: "note", body: b.body, verification: b.v ?? plain,
});
export const glossary = (id: string, b: Base & { terms: GlossaryItem["terms"]; v?: Verification }): GlossaryItem => ({ ...base(id, b), type: "glossary", terms: b.terms, verification: b.v ?? plain });

type TaskArgs = Base & { task: string; tryIn?: string; codeLabel?: string; after?: TaskItem["after"] };

const PY_TRY = "Python 3 with `pip install duckdb pandas polars pyarrow`, in the folder with the downloaded practice files.";
const notYet = (id: string, b: TaskArgs, r: RunRecord | undefined, lang: string): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [{ label: b.codeLabel ?? "Solution", lang, code: r?.command ?? "" }], after: b.after,
  expected: "No stored run for this task yet.", verification: unchecked("No usable run record for this task."),
});

/** A task on the practice files (DuckDB, pandas, Polars, PyArrow or node:sqlite): its record is re-checked on every predeploy. */
export const buildTask = (id: string, b: TaskArgs): TaskItem => {
  const r = REC.build[id];
  const node = NODE_TASKS.includes(id);
  if (!ok(r)) return notYet(id, b, r, node ? "javascript" : "python");
  return {
    ...base(id, b), type: "task", task: b.task,
    tryIn: b.tryIn ?? (node ? "Node.js 22.5 or newer (`node:sqlite` is built in), in the folder with the practice files: save as `task.mjs` and run `node task.mjs`." : PY_TRY),
    solution: [{ label: b.codeLabel ?? (node ? "Solution (Node.js, node:sqlite)" : "Solution (Python)"), lang: node ? "javascript" : "python", code: r.command }], after: b.after,
    output: { label: "Output of the stored run", text: r.output },
    verification: { status: "run-verified", method: `Run by the SynfraCore team on ${r.engine} (${r.date}): this exact script, on the downloadable practice files. Predeploy re-runs it and compares the output byte for byte when the same versions are installed.`, checkedOn: r.date },
  };
};

/** A task run once (dbt, delta-rs, pyiceberg): its log has timings, so the test compares the script's SHA-256, not the output. */
export const onceTask = (id: string, b: TaskArgs): TaskItem => {
  const r = REC.once[id];
  const bash = SH_TASKS.includes(id);
  if (!ok(r)) return notYet(id, b, r, bash ? "bash" : "python");
  return {
    ...base(id, b), type: "task", task: b.task,
    tryIn: b.tryIn ?? (bash ? "A bash shell (Linux, macOS, WSL or Git Bash) with `pip install dbt-core dbt-duckdb`, in the folder with the practice files and the unzipped `synframart_dbt` project." : "Python 3 with `pip install deltalake \"pyiceberg[sql-sqlite,pyarrow]\"`, in the folder with the practice files."),
    solution: [{ label: b.codeLabel ?? (bash ? "Commands (bash)" : "Solution (Python)"), lang: bash ? "bash" : "python", code: r.command }], after: b.after,
    output: { label: "Output of the stored run (run once; times will differ on yours)", text: r.output },
    verification: { status: "run-verified", method: `Run by the SynfraCore team on ${r.engine} (${r.date}): this exact script, once, on the practice files. Not re-run on every build; the test checks the script is unchanged since the run.`, checkedOn: r.date },
  };
};

/** An Airflow DAG file: parsed and imported with Airflow (record with `check`); never scheduled or run. */
export const dagTask = (id: string, b: TaskArgs): TaskItem => {
  const r = REC.airflow[id];
  if (!ok(r) || !r.check) return notYet(id, b, r, "python");
  const af = r.engine.split(" (")[0];
  return {
    ...base(id, b), type: "task", task: b.task,
    tryIn: b.tryIn ?? "Unzip `synframart_dags.zip`; with `pip install apache-airflow` (Linux, macOS or WSL), copy a file into your dags folder and run `airflow dags list` or `airflow dags test <dag_id>`.",
    solution: [{ label: "DAG file (Python, Airflow 3)", lang: "python", code: r.command }], after: b.after,
    output: { label: "Output of the parse-and-import check", text: r.output },
    verification: {
      status: "validated", headline: `Parsed and imported with ${af}: the DAG and its task graph load. Never scheduled or run.`,
      method: `Validated by the SynfraCore team with ${r.engine} on ${r.date}: \`${r.check}\` on this exact file. The tasks were not executed; the paths are placeholders.`,
      checkedOn: r.date,
    },
  };
};

/** Spark code: reviewed against the Spark docs, not executed (no full JDK on the build machine). */
export const sparkTask = (id: string, b: Base & { task: string; code: string; expected: string; docs: string; tryIn?: string; after?: TaskItem["after"] }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task,
  tryIn: b.tryIn ?? "`pip install pyspark` plus a Java 17, 21 or 25 runtime, then run it with `python` in the practice-files folder (local mode, no cluster).",
  solution: [{ label: "PySpark", lang: "python", code: b.code }], expected: b.expected, after: b.after,
  verification: { status: "code-reviewed", engine: `Apache ${SPARK} with a Java 17, 21 or 25 runtime`, method: `Reviewed against ${SPARK} docs (${b.docs}), read ${CHECKED}, not executed: no full Java runtime on the build machine.`, checkedOn: CHECKED },
});

/** Kafka commands: no broker here. The output shown is an example, and says so. */
export const kafkaTask = (id: string, b: Base & { task: string; code: string; lang?: string; example: string; docs: string; tryIn?: string; after?: TaskItem["after"] }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn,
  solution: [{ label: b.lang === "properties" ? "Configuration" : "Commands", lang: b.lang ?? "bash", code: b.code }],
  expected: `**Example output (illustrative, not from a real run):**\n\n\`\`\`\n${b.example}\n\`\`\``, after: b.after,
  verification: { status: "code-reviewed", engine: "a Kafka 4.x broker", method: `Reviewed against ${b.docs}, read ${CHECKED}, not executed: no broker was run for this workbook.`, checkedOn: CHECKED },
});
