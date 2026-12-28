// Data Engineer workbook: cloud data platforms. Nothing here was executed:
// every item is "Reviewed against <docs page>, read 2026-12-27".
import type { PrepSection } from "../types";
import { CHECKED, checked, note, qa, S, unchecked } from "./sources";

const rev = (what: string) => checked(`Reviewed against ${what}, read ${CHECKED}, not executed.`);

export const cloudPlatforms: PrepSection = {
  slug: "cloud-platforms",
  title: "Cloud data platforms",
  intro: "The data services of AWS, Microsoft (Azure and Fabric), Google Cloud, Snowflake and Databricks, mapped to the ideas in the earlier sections; plus certifications and recent renames and retirements. Cloud services change often: every fact here was **reviewed against the vendor's docs page on " + CHECKED + ", not executed**, and is marked to recheck. Prices are left to the vendors' pages unless a dated source is cited. The site's [Cloud workbook](/prep/cloud) covers the cloud basics.",
  items: [
    note("cp01", {
      level: "Basic", title: "The same pipeline on three clouds", tags: ["cloud", "map"],
      body: [
        { table: { columns: ["Layer", "AWS", "Microsoft", "Google Cloud"], rows: [
          ["Object storage (the lake)", "Amazon S3", "ADLS Gen2; OneLake in Fabric", "Cloud Storage"],
          ["Warehouse / SQL", "Amazon Redshift, Amazon Athena", "Fabric Data Warehouse; Azure Synapse Analytics", "BigQuery"],
          ["Spark", "AWS Glue, Amazon EMR, EMR Serverless", "Azure Databricks, Fabric Data Engineering, Synapse Spark", "Managed Service for Apache Spark (Dataproc)"],
          ["Orchestration", "Amazon MWAA (managed Airflow), Glue workflows", "Data Factory in Fabric, Azure Data Factory", "Managed Airflow (Cloud Composer)"],
          ["Streaming", "Amazon MSK, Kinesis Data Streams, Data Firehose", "Event Hubs, Stream Analytics, Fabric Real-Time Intelligence", "Pub/Sub, Dataflow"],
          ["Catalog and access", "AWS Glue Data Catalog, Lake Formation", "Microsoft Purview, OneLake catalog", "Dataplex, BigQuery"],
        ] } },
        { md: "Snowflake and Databricks run on all three clouds. In an interview, map your experience onto the company's stack: \"I used Glue and Redshift; the same design on Fabric would be …\"." },
      ],
      sources: [S.glue, S.emr, S.emrServerless, S.redshiftServerless, S.athena, S.lakeFormation, S.msk, S.kinesis, S.firehose, S.fabric, S.onelake, S.adls, S.synapse, S.adf, S.databricksAzure, S.eventHubs, S.streamAnalytics, S.bigquery, S.dataproc, S.composer, S.pubsub, S.dataflow],
      v: unchecked("Most names read on the docs pages cited on " + CHECKED + "; Amazon MWAA, Fabric Real-Time Intelligence, Microsoft Purview, the OneLake catalog and Dataplex were named from general knowledge and not re-read."),
    }),
    qa("cp02", {
      level: "Intermediate", title: "AWS Glue: what is it, and what changed recently?", tags: ["aws", "glue", "spark"],
      answer: "AWS Glue is serverless data integration: Spark (and Python shell) jobs without managing a cluster, crawlers that infer schemas, and the **Glue Data Catalog**, the metadata store Athena, EMR and Redshift Spectrum share.\n\nVersions matter: on the Glue versions page read for this workbook, **Glue 6.1 runs Spark 4.1.3**, Glue 6.0 is the default for new jobs, and Glue 0.9 to 2.0 reached end of life on 1 April 2026. Jobs pinned to old versions must be migrated (Python 3, newer Spark).",
      sources: [S.glue, S.glueVersions], v: rev("the AWS Glue docs pages cited"), volatile: true,
    }),
    qa("cp03", {
      level: "Intermediate", title: "Amazon Redshift: provisioned vs Serverless, and design basics", tags: ["aws", "redshift", "warehouse"],
      answer: "- **Provisioned clusters:** you choose node type and count; steady costs for steady loads.\n- **Redshift Serverless:** capacity scales automatically and you pay for what you use; good for spiky or new workloads.\n\nDesign basics that interviews still ask: distribution style (how rows spread across nodes, so joins avoid moving data), sort keys (so filters skip blocks), `COPY` from S3 for bulk loads, and Spectrum or Iceberg for querying the lake.\n\n**Recent change:** Redshift Python UDFs (created with `CREATE FUNCTION … LANGUAGE plpythonu`) reached end of support on 30 June 2026; move them to SQL UDFs or Lambda UDFs.",
      sources: [S.redshiftServerless, S.redshiftClusters], v: rev("the Amazon Redshift docs pages cited"), volatile: true,
    }),
    qa("cp04", {
      level: "Intermediate", title: "A lake on AWS: S3, Glue Data Catalog, Athena and Lake Formation", tags: ["aws", "athena", "lake"],
      answer: "Files land in **S3** (Parquet, or Iceberg tables); the **Glue Data Catalog** stores their tables and schemas; **Athena** runs serverless SQL over them, paying per data scanned, so partitioning and Parquet directly cut cost ([Table formats](/prep/data-engineer/table-formats) tf02); **Lake Formation** manages fine-grained permissions (table, column, row) on top of the catalog.\n\nAthena supports Apache Iceberg tables; its docs page names the Iceberg version it supports (1.4.2 when read), so check it before relying on newer Iceberg features.",
      sources: [S.athena, S.athenaIceberg, S.lakeFormation, S.glue], v: rev("the Athena, Glue and Lake Formation docs pages cited"), volatile: true,
    }),
    qa("cp05", {
      level: "Intermediate", title: "Microsoft Fabric: what is it, and where does OneLake fit?", tags: ["microsoft", "fabric", "onelake"],
      answer: "Microsoft Fabric is one SaaS analytics platform with several **workloads** sharing one copy of the data: Data Factory (pipelines and dataflows), Data Engineering (Spark, lakehouses), Data Warehouse (SQL), Real-Time Intelligence, Data Science and Power BI.\n\n**OneLake** is Fabric's single data lake for the whole tenant. Its docs say it stores tables as **Delta Parquet or Iceberg**, so Spark, the SQL engine and Power BI read the same files. **Data Factory in Fabric** is described by Microsoft as the next generation of Azure Data Factory.\n\nThe Fabric data engineer certification is **DP-700** (cp11).",
      sources: [S.fabric, S.onelake], v: rev("the Microsoft Learn Fabric pages cited"), volatile: true,
    }),
    qa("cp06", {
      level: "Intermediate", title: "Azure Synapse Analytics and Azure Data Factory: still relevant?", tags: ["microsoft", "synapse", "adf"],
      answer: "Yes, in many existing estates. **Azure Synapse Analytics** (dedicated and serverless SQL pools, Spark pools, pipelines) and **Azure Data Factory** (pipelines, mapping data flows, integration runtimes for on-premises sources) are both documented and in use. Microsoft also publishes **migration guides from Synapse to Fabric**; no retirement date for Synapse was found on the pages read for this workbook.\n\nSay it neutrally in interviews: \"I'd keep a working Synapse or ADF estate, and plan new work with Fabric in mind, following Microsoft's migration guidance.\"",
      sources: [S.synapse, S.adf, S.synapseMigration], v: rev("the Microsoft Learn Synapse, ADF and Fabric migration pages cited"), volatile: true,
    }),
    qa("cp07", {
      level: "Intermediate", title: "Databricks: lakehouse, Unity Catalog and Lakeflow", tags: ["databricks", "lakehouse"],
      answer: "Databricks is a Spark-based lakehouse platform on AWS, Azure (Azure Databricks) and Google Cloud. Words its docs use today:\n\n- **Delta Lake** is the default table format (on Azure Databricks, its docs say Delta is the default for tables).\n- **Unity Catalog:** governance for tables, files, models and permissions across workspaces, with lineage.\n- **Lakeflow:** **Spark Declarative Pipelines on Lakeflow** (declarative pipelines with expectations for quality) and **Lakeflow Jobs** (orchestration).\n- **Databricks SQL:** SQL warehouses for BI.\n- **UniForm:** Iceberg clients can read Delta tables, read-only from the Iceberg side.\n\nOlder material says \"Delta Live Tables\" and \"Workflows\"; check the current names on the docs before an interview.",
      sources: [S.databricks, S.deltaAzure, S.unityCatalog, S.lakeflowPipelines, S.lakeflowJobs, S.dbsql, S.uniform], v: rev("the Databricks docs pages cited"), volatile: true,
    }),
    qa("cp08", {
      level: "Intermediate", title: "BigQuery: storage, pricing models, partitioning and clustering", tags: ["google-cloud", "bigquery"],
      answer: "BigQuery is Google Cloud's serverless warehouse: storage and compute are separate, and you never size a cluster.\n\n- **Pricing models:** **on-demand** (pay per bytes scanned; the pricing page read on " + CHECKED + " listed $6.25 per TiB, with the first 1 TiB per month free) or **capacity** with **BigQuery editions** (slots reserved or autoscaled). Older material mentions flat-rate and Flex Slots, which editions replaced.\n- **Partitioning:** by a time-unit column, ingestion time or an integer range; one partitioning column per table (no multi-column partitioning).\n- **Clustering:** up to 4 columns, sorting data inside partitions so filters scan less.\n- **Iceberg:** BigQuery's docs now describe **Apache Iceberg managed tables**.\n\nOn-demand cost tip: `SELECT *` scans every column; select only what you need, and filter on the partition column.",
      sources: [S.bigquery, S.bqEditions, S.bqPricing, S.bqPartition, S.bqCluster, S.bqIceberg], v: rev("the BigQuery docs and pricing pages cited"), volatile: true,
    }),
    qa("cp09", {
      level: "Intermediate", title: "The rest of Google Cloud's data stack", tags: ["google-cloud", "dataflow", "pubsub"],
      answer: "- **Dataflow:** managed Apache Beam, one programming model for batch and streaming; autoscaling workers.\n- **Pub/Sub:** global messaging for event streams. (**Pub/Sub Lite** is deprecated; its docs give a turn-down date of 31 January 2027.)\n- **Managed Service for Apache Spark on clusters:** the docs' current name for what was Dataproc.\n- **Managed Airflow (Gen 3):** the docs' current name for Cloud Composer 3; it supports Airflow 2 and Airflow 3.\n\nA classic Google design: Pub/Sub → Dataflow → BigQuery for streaming, with Managed Airflow running the batch side.",
      sources: [S.dataflow, S.pubsub, S.pubsubLite, S.dataproc, S.composer], v: rev("the Google Cloud docs pages cited"), volatile: true,
    }),
    qa("cp10", {
      level: "Intermediate", title: "Snowflake: architecture and the features data engineers use", tags: ["snowflake", "warehouse"],
      answer: "Snowflake separates three layers: **storage** (compressed columnar micro-partitions), **compute** (virtual warehouses you size, start and suspend independently) and **cloud services** (metadata, optimiser, security). Many warehouses can read the same data without copying it.\n\nFeatures that come up:\n\n- **Time Travel:** query or restore past data; 1 day by default, up to 90 days on Enterprise edition.\n- **Streams** (change tracking on a table) and **tasks** (scheduled SQL), for incremental pipelines inside Snowflake.\n- **Dynamic tables:** declare the query and a **target lag**; Snowflake keeps the result refreshed.\n- **Snowpipe:** continuous loading of files as they land; its docs say data is typically loaded within a minute.\n- **Apache Iceberg tables**, for data that other engines also read.",
      sources: [S.sfArch, S.sfTimeTravel, S.sfStreams, S.sfDynamic, S.snowpipe, S.sfIceberg], v: rev("the Snowflake docs pages cited"), volatile: true,
    }),
    note("cp11", {
      level: "Basic", title: "Data engineering certifications (codes checked " + CHECKED + ")", tags: ["certifications"],
      body: [
        { table: { columns: ["Vendor", "Certification", "Code", "Notes"], rows: [
          ["AWS", "AWS Certified Data Engineer - Associate", "DEA-C01", "Current. The older AWS Certified Data Analytics - Specialty (DAS-C01) is no longer listed among AWS's specialty certifications (AWS certification page read 2026-12-28); its retirement date was not found on the pages read (needs verification — recheck against current source)."],
          ["Microsoft", "Microsoft Certified: Fabric Data Engineer Associate", "DP-700", "Current."],
          ["Microsoft", "Microsoft Certified: Azure Data Engineer Associate", "DP-203", "Retired on 31 March 2025, per its Microsoft Learn page."],
          ["Google Cloud", "Professional Data Engineer", "—", "2-hour exam; the page read listed a $200 fee and publishes no pass mark."],
          ["Databricks", "Databricks Certified Data Engineer Associate / Professional", "—", "The Professional exam's question count differed between pages read (59 vs 60: needs verification — recheck against current source)."],
          ["Databricks", "Databricks Certified Associate Developer for Apache Spark", "—", "Spark DataFrame API focus."],
          ["Snowflake", "SnowPro Core; SnowPro Advanced: Data Engineer", "COF-C03; DEA-C02", "Codes as listed on Snowflake's certification pages."],
        ] } },
        { md: "Formats, fees and versions change: open the official page the week you book. Never study from leaked \"exam dumps\": they are against every vendor's exam rules, and often wrong." },
      ],
      sources: [S.awsDea, S.dp700, S.dp203, S.gcpPde, S.dbxAssoc, S.dbxPro, S.dbxSpark, S.snowpro],
      v: checked("Codes, the DP-203 retirement date and the Google exam facts read on each certification page cited."), volatile: true,
    }),
    note("cp12", {
      level: "Intermediate", title: "Renamed and retired: what old tutorials still say", tags: ["deprecations", "renames"],
      body: [
        { table: { columns: ["Old tutorials say", "Now (per the vendor's docs, read " + CHECKED + ")"], rows: [
          ["AWS Data Pipeline", "No longer available to new customers; in maintenance mode. Move its pipelines to another orchestrator."],
          ["Amazon Kinesis Data Firehose", "Amazon Data Firehose"],
          ["AWS Glue 0.9, 1.0, 2.0", "End of life 1 April 2026"],
          ["Redshift Python UDFs", "End of support 30 June 2026"],
          ["Azure Data Lake Storage Gen1", "Retired; use ADLS Gen2 (or OneLake in Fabric)"],
          ["DP-203 (Azure Data Engineer)", "Retired 31 March 2025; DP-700 is the Fabric data engineer exam"],
          ["Dataproc, Cloud Composer", "Managed Service for Apache Spark on clusters; Managed Airflow (Gen 3)"],
          ["Pub/Sub Lite", "Deprecated; turned down 31 January 2027"],
          ["BigQuery flat-rate, Flex Slots", "BigQuery editions"],
          ["dbt Cloud", "The dbt platform"],
          ["Kafka with ZooKeeper", "KRaft only, since Kafka 4.0"],
          ["Airflow `schedule_interval`, Datasets, SLAs", "`schedule`, Assets, Deadline Alerts (Airflow 3)"],
        ] } },
      ],
      sources: [S.dataPipeline, S.firehose, S.glueVersions, S.redshiftClusters, S.adlsGen1, S.dp203, S.dataproc, S.composer, S.pubsubLite, S.bqEditions, S.dbtPlatform, S.kafkaKraft, S.afUpgrade],
      v: checked("Each row read on the vendor docs page cited."), volatile: true,
    }),
  ],
};
