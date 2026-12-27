// Data Engineer workbook: common doubts, answered simply.
import type { PrepSection } from "../types";
import { checked, qa, S } from "./sources";

const B = "/prep/data-engineer";

export const doubts: PrepSection = {
  slug: "doubts",
  title: "Common doubts",
  intro: "Eight questions people ask before they start. Short answers first, then where to go next.",
  items: [
    qa("w01", {
      level: "Basic", title: "Data engineer, data analyst, analytics engineer, ML engineer: what is the difference?", tags: ["career", "roles"],
      answer: "They sit at different points of the same flow.\n\n- **Data engineer:** moves data from where it is born (apps, databases, events, files) to where it is used, reliably and on time. Builds pipelines, models storage, owns quality and cost.\n- **Analytics engineer:** turns the loaded raw tables into clean, tested business tables (often with dbt), so that analysts and dashboards use one agreed definition of \"revenue\".\n- **Data analyst:** answers business questions with those tables: SQL, a BI tool, a story for the manager.\n- **ML engineer:** puts models into production: features, training pipelines, serving, monitoring.\n\nIn small companies one engineer often covers two or three of these. In an interview, say which part you have actually done and which you are learning.",
      why: "Interviewers ask this to see whether you know what the job is. A clear answer also helps you pick which sections of this workbook to study first.",
    }),
    qa("w02", {
      level: "Basic", title: "Should I learn batch or streaming first?", tags: ["career", "streaming"],
      answer: "Batch first. Most company pipelines are still daily or hourly batches: a file or table arrives, you load it, transform it, test it and publish it. Batch teaches the ideas everything else needs: grain, idempotent loads, incremental processing, data quality, backfills.\n\nStreaming adds three new problems on top: event time vs arrival time, late data and repeated events. Learn them after batch, with the [Streaming](" + B + "/streaming) section, which uses a day of clickstream so you can see each problem in real rows.",
    }),
    qa("w03", {
      level: "Basic", title: "Which cloud should I learn first?", tags: ["career", "cloud"],
      answer: "The one your target employers use. Read 20 job posts in your city and count the clouds they name. If there is no clear winner, pick one and learn its data services well, because the ideas carry over:\n\n- **AWS:** S3 for the lake, Redshift for the warehouse, EMR and Glue for Spark.\n- **Microsoft:** ADLS Gen2 and OneLake for the lake, Fabric Data Warehouse (and the older Synapse) for the warehouse, Azure Databricks and Fabric for Spark, Data Factory for pipelines.\n- **Google Cloud:** Cloud Storage for the lake, BigQuery for the warehouse, Dataproc for Spark, Managed Airflow for orchestration.\n\nThe [Cloud data platforms](" + B + "/cloud-platforms) section has the full map with the date each name was checked.",
      sources: [S.glue, S.emr, S.redshiftServerless, S.adls, S.onelake, S.fabric, S.synapse, S.adf, S.bigquery, S.dataproc, S.composer],
      v: checked("Service names read on the AWS, Microsoft Learn and Google Cloud pages cited."), volatile: true,
    }),
    qa("w04", {
      level: "Basic", title: "Certifications or projects: which matters more?", tags: ["career", "certification"],
      answer: "Projects get you through the technical rounds; a certification can get your CV past a filter. If you have time for only one, build one end-to-end project and be able to explain every choice in it: where the data comes from, how a re-run avoids duplicates, how you test it, what it costs.\n\nA certification is worth it when job posts in your target companies name it, or when you are switching from a non-data role and need proof of the basics. The current exam codes are in [Cloud data platforms](" + B + "/cloud-platforms) (cp11).",
    }),
    qa("w05", {
      level: "Basic", title: "Do I need Spark if my data is small?", tags: ["spark", "duckdb", "polars"],
      answer: "No. Data that fits on one machine (a few gigabytes, even tens of gigabytes) is often faster and cheaper to process with DuckDB or Polars on one machine than with a Spark cluster. Spark earns its cost when the data or the work needs many machines, or when the company already runs everything on Spark (Databricks, EMR, Fabric).\n\nInterviewers still ask Spark questions, because many teams use it. Learn how it splits work (driver, executors, stages, shuffles) from the [Spark](" + B + "/spark) section, and say honestly when you would not use it.",
    }),
    qa("w06", {
      level: "Basic", title: "I work in MIS, BI or as a SQL developer. How do I switch?", tags: ["career", "switch"],
      answer: "You already have the most used skill: SQL. Add four things, in this order:\n\n1. **Pipelines, not reports:** load a file into a table every day without duplicates ([SQL](" + B + "/sql) sq02, sq10).\n2. **Python for data:** read files in chunks, validate rows, retry, log ([Python](" + B + "/python)).\n3. **Orchestration and dbt:** schedule the steps and test the results ([Orchestration](" + B + "/orchestration), [dbt](" + B + "/dbt)).\n4. **One cloud's data services** ([Cloud data platforms](" + B + "/cloud-platforms)).\n\nIn interviews, turn your report work into pipeline stories: \"the report used to break when the source file came late; I added a freshness check and a re-run that replaces only that day\". The [MIS workbook](/prep/mis) covers the SQL and Excel side if you need a refresher.",
    }),
    qa("w07", {
      level: "Basic", title: "How much Python does a data engineer need?", tags: ["python", "career"],
      answer: "Less than a software engineer, more than an analyst. You should be able to:\n\n- read and write CSV, JSON Lines and Parquet files, in chunks when they are big;\n- use pandas or Polars for transformations, and know when SQL is simpler;\n- write small functions with type hints, validate input and raise clear errors;\n- add retries with backoff, logging and configuration from environment variables;\n- package a job so it runs the same way on a server (a virtual environment, pinned versions).\n\nYou do not need advanced object-oriented design or algorithms puzzles for most data engineering rounds, though some product companies ask easy coding questions too.",
    }),
    qa("w08", {
      level: "Basic", title: "Do I need Kafka for my first data engineering job?", tags: ["kafka", "career"],
      answer: "Not usually to run it, but you need the ideas. Many teams consume events from Kafka (or a managed service such as Amazon MSK, Azure Event Hubs or Google Pub/Sub) into a lake or warehouse. Be ready to explain topics, partitions, consumer groups, offsets and delivery guarantees, and what that means for duplicates in your tables.\n\nRunning Kafka clusters is a platform job in most companies. The [Streaming](" + B + "/streaming) section covers the concepts and runs the duplicate, late-data and CDC problems on real files, without a broker.",
      sources: [S.msk, S.eventHubs, S.pubsub],
      v: checked("Managed Kafka-compatible services named on the AWS, Microsoft Learn and Google Cloud pages cited."), volatile: true,
    }),
  ],
};
