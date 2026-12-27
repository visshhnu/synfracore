// Data Engineer workbook: streaming, Kafka and CDC. No broker was run: the
// Kafka item shows an example output that says so. The window, watermark,
// dedup and CDC tasks run in plain Python on the practice files.
import type { PrepSection } from "../types";
import { buildTask, checked, kafkaTask, note, qa, S } from "./sources";

const B = "/prep/data-engineer";
const kafka = checked("Read in the Apache Kafka 4.4 docs cited.");

export const streaming: PrepSection = {
  slug: "streaming",
  title: "Streaming, Kafka and CDC",
  intro: "Topics, partitions, offsets and consumer groups; delivery guarantees; event time, windows and watermarks; repeats; and change data capture. The tasks simulate a stream over `clickstream.jsonl` and `cdc_orders.jsonl` in plain Python, so you see the logic without running a broker. Kafka itself is concepts plus an example output. The site's [Kafka lessons](/academies/devops/kafka) cover running a cluster.",
  items: [
    qa("st01", {
      level: "Basic", title: "Batch or streaming: how do you decide?", tags: ["streaming", "batch"],
      answer: "Ask **how fresh the result must be** and **what it costs to be that fresh**.\n\n- **Batch** (hourly or daily jobs) is simpler to build, test, re-run and backfill. Right for finance reports, daily dashboards, ML training sets.\n- **Streaming** is worth it when the value of the data drops within minutes: fraud checks, stock levels during a flash sale, alerts, live personalisation.\n- **Micro-batch** (every few minutes) is often the middle ground.\n\nA good answer also names what streaming adds: late and repeated events, state to manage, and a job that must run all the time.",
    }),
    qa("st02", {
      level: "Basic", title: "Kafka basics: topic, partition, offset, consumer group", tags: ["kafka", "basics"],
      answer: "- A **topic** is a named stream of events, such as `synframart.orders`.\n- Each topic is split into **partitions**: ordered, append-only logs spread across brokers. Partitions are the unit of parallelism and of ordering.\n- Each event in a partition has an **offset**, its position in that log.\n- A **consumer group** is a set of consumers sharing the work: each partition is read by one consumer of the group at a time. Different groups (a warehouse loader, a fraud service) each read the whole topic independently.\n\nKafka keeps events for a configured retention, whether or not anyone has read them: consumers track their own position.",
      sources: [S.kafkaDesign], v: kafka,
    }),
    qa("st03", {
      level: "Intermediate", title: "Ordering: what does Kafka guarantee, and how do you use keys?", tags: ["kafka", "ordering", "keys"],
      answer: "Kafka guarantees order **within a partition** only, not across a topic. The producer picks the partition from the event's **key** (by a hash), so all events with the same key land in the same partition, in order.\n\nFor SynfraMart orders, key by `order_id`: every change to one order stays in order. Keying by something with few values (a country, `is_vip`) creates hot partitions; a missing key spreads events with no per-key order.\n\nAdding partitions later changes which partition a key maps to, so plan the partition count up front for keyed topics.",
      sources: [S.kafkaDesign], v: kafka,
      mistake: ["Expecting events from two partitions to be read in the order they were produced.", "Only same-key, same-partition order is guaranteed. Order by event time or a sequence number where it matters (st08)."],
    }),
    qa("st04", {
      level: "Intermediate", title: "At-most-once, at-least-once, exactly-once", tags: ["kafka", "delivery-semantics"],
      answer: "- **At-most-once:** commit the offset before processing. A crash loses events; never repeats.\n- **At-least-once:** process, then commit. A crash after processing but before the commit means the events are read again. The usual default, so **consumers must handle repeats** (st11).\n- **Exactly-once:** Kafka supports it within Kafka (idempotent producers plus transactions, consumers reading only committed data), for read-process-write pipelines from topic to topic. Once results leave Kafka for another system, you get the effect of exactly-once by making the write idempotent: upsert on a key, or store the offset in the same transaction as the result.\n\nSay \"effectively once\" in interviews when writing to an external store.",
      sources: [S.kafkaDesign], v: kafka,
    }),
    qa("st05", {
      level: "Intermediate", title: "Consumer offsets: where does a new consumer group start, and when are offsets committed?", tags: ["kafka", "offsets", "consumer"],
      answer: "- `auto.offset.reset` decides where a group with no committed offset starts: `latest` (the default: only new events), `earliest` (from the oldest kept event) or `none` (fail).\n- `enable.auto.commit` is `true` by default: the client commits offsets on a timer, whether or not your code finished with the events. That can lose or repeat events around a crash.\n\nFor a loader that must not lose data: set `earliest` for new groups, turn auto-commit off and commit **after** the batch is safely written.",
      sources: [S.kafkaConsumer], v: kafka, volatile: true,
      mistake: ["Starting a new loader's consumer group with the defaults and expecting history.", "With `auto.offset.reset=latest` it starts at the end and reads nothing that came before. Set `earliest` for backfills."],
    }),
    kafkaTask("st06", {
      level: "Intermediate", title: "Consumer lag: is the loader keeping up?", tags: ["kafka", "lag", "monitoring", "task"],
      task: "The warehouse loader's group is `synframart-loader`. Show its position and lag per partition. What does the output tell you?",
      docs: "the Apache Kafka 4.4 docs (consumer groups and the kafka-consumer-groups tool)",
      sources: [S.kafkaDesign, S.kafkaConsumer],
      code: `bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --describe --group synframart-loader`,
      example: `GROUP              TOPIC             PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG
synframart-loader  synframart.orders 0          18240           18242           2
synframart-loader  synframart.orders 1          17905           17905           0
synframart-loader  synframart.orders 2          9102            21877           12775`,
      after: [{ md: "**LAG = LOG-END-OFFSET − CURRENT-OFFSET**: events written but not yet processed. Partitions 0 and 1 are fine; partition 2 is far behind while the others keep up, which points at that partition's consumer (stuck, slow, or crashing on one bad event) or a hot key, not at the whole pipeline. Alert on lag that keeps growing, not on one high reading." }],
    }),
    note("st07", {
      level: "Intermediate", title: "Event time, processing time and windows", tags: ["streaming", "windows", "event-time"],
      body: [
        { md: "- **Event time:** when it happened (the app's `event_ts`).\n- **Processing (arrival) time:** when the pipeline saw it (`received_ts`).\n\nPhones go offline and retries happen, so the two differ. Always aggregate by **event time** when the question is about what customers did." },
        { table: { columns: ["Window", "What it is", "SynfraMart example"], rows: [
          ["Tumbling", "Fixed, back-to-back, no overlap", "Purchases per hour"],
          ["Hopping / sliding", "Fixed length, starting every step, overlapping", "Last 15 minutes of add-to-carts, every minute"],
          ["Session", "Ends after a gap of inactivity", "A visit ends after 30 minutes of quiet (SQL sq07)"],
        ] } },
      ],
    }),
    buildTask("st08", {
      level: "Advanced", title: "Apply CDC events in log order", tags: ["cdc", "debezium", "ordering", "task"],
      task: "`cdc_orders.jsonl` holds change events in the style of a Debezium connector (`op` = r snapshot read, c create, u update, d delete, with `before`, `after` and a log sequence number `lsn`). Replay them into a table, in log order, and compare with replaying them in arrival order.",
      sources: [S.debezium],
      tryIn: "Python 3 (standard library only), in the folder with the practice files.",
      after: [{ md: "The events did not arrive in log order, and applying them as they arrived leaves **O101704** with an old version. Always apply changes by the source's own order (the log position, `lsn` here), not by arrival, and keep per-key order by keying the topic on the primary key (st03). A delete event carries the row in `before`, so the consumer knows which key to remove." }],
    }),
    buildTask("st09", {
      level: "Intermediate", title: "Tumbling windows by event time vs by arrival time", tags: ["windows", "event-time", "task"],
      task: "Count purchases per hour (UTC), once by `event_ts` and once by `received_ts`. Where do the two disagree?",
      tryIn: "Python 3 (standard library only), in the folder with the practice files.",
      after: [{ md: "The totals agree (129), but the 11:00 and 13:00 hours differ by one: a late arrival moves a purchase into a later hour. Small here; on a flash-sale day with a mobile outage it can move thousands of events into the wrong hour." }],
    }),
    buildTask("st10", {
      level: "Advanced", title: "Late events and a 30-minute watermark", tags: ["watermark", "late-data", "task"],
      task: "Play the clickstream in arrival order. With a watermark of 30 minutes behind the newest event time seen, how many events arrive late but are still accepted, and how many would a streaming job drop?",
      tryIn: "Python 3 (standard library only), in the folder with the practice files.",
      after: [{ md: "Of the 88 late events (22 to 90 minutes late), 12 still fall inside the watermark and 76 would be dropped. A longer watermark keeps more late data but holds windows open, and state in memory, for longer. Choose it from the measured lateness, and send dropped events to a side output or a daily batch correction instead of losing them." }],
    }),
    buildTask("st11", {
      level: "Basic", title: "At-least-once means repeats: find them", tags: ["dedup", "at-least-once", "task"],
      task: "How many clickstream lines are repeats of an event already received?",
      tryIn: "Python 3 (standard library only), in the folder with the practice files.",
      after: [{ md: "40 repeats in 4,771 lines. In a streaming job, deduplicate by `event_id` within a bounded time (the watermark), so the job does not remember every id forever; in the warehouse, `QUALIFY row_number() over (partition by event_id …) = 1` ([SQL](" + B + "/sql) sq02) cleans up anything left." }],
    }),
    note("st12", {
      level: "Intermediate", title: "Kafka without ZooKeeper (KRaft), and managed streaming services", tags: ["kafka", "kraft", "managed-services"],
      body: [
        { md: "**KRaft:** Kafka 4.0 removed ZooKeeper; clusters keep their metadata in Kafka's own Raft-based controller quorum (KRaft). Answers and lessons that set up ZooKeeper describe Kafka 3.x and older. The latest Kafka release when this page was checked was **4.4.0** (22 October 2026)." },
        { table: { columns: ["Cloud", "Managed streaming (names as on the docs pages)"], rows: [
          ["AWS", "Amazon MSK (managed Kafka; its docs describe KRaft mode), Amazon Kinesis Data Streams, Amazon Data Firehose (delivery to S3, Redshift and others), Amazon Managed Service for Apache Flink"],
          ["Azure", "Azure Event Hubs (with a Kafka-compatible endpoint), Azure Stream Analytics"],
          ["Google Cloud", "Pub/Sub, Dataflow (Apache Beam). Pub/Sub Lite is deprecated and is turned down on 31 January 2027"],
        ] } },
      ],
      sources: [S.kafkaKraft, S.kafkaDownloads, S.msk, S.kinesis, S.firehose, S.flink, S.eventHubs, S.streamAnalytics, S.pubsub, S.dataflow, S.pubsubLite],
      v: checked("Kafka release and KRaft read on the Kafka pages cited; each managed service on its own docs page."), volatile: true,
    }),
  ],
};
