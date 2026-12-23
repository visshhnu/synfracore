// AI-DevOps workbook: "AIOps and AI-assisted incident response". Python
// tasks re-run on every build; the incident summary comes from an Ollama run.
import type { PrepSection } from "../types";
import { buildTask, onceTask, qa } from "./sources";

export const aiops: PrepSection = {
  slug: "aiops",
  title: "AIOps and AI-assisted incident response",
  intro: "Use statistics and models to help the on-call engineer: find anomalies, turn alert storms into incidents, turn log floods into patterns, and draft summaries a human checks. The four Python tasks run on every build against the practice files; the summary ran on the local model.",
  countLabel: "5 tasks, 7 questions",
  items: [
    buildTask("ai01", {
      level: "Intermediate", title: "Anomalies with a rolling z-score", tags: ["anomaly-detection", "statistics"],
      reviewedAgainst: "the practice data",
      why: "Static thresholds (\"page if p95 > 500 ms\") are either too noisy or too late. Comparing each minute with the recent past adapts to normal levels; you need to know where that simple idea fails.",
      task: "For each minute in `latency.csv`, compare p95 latency with the mean and standard deviation of the previous 30 minutes and flag |z| > 3.",
      after: [{ md: "It finds the incident at 11:01, then gets weaker each minute (z 47.6 → 3.2) and misses 11:06 and 11:07: the spike itself enters the 30-minute window and inflates the standard deviation. Mean and standard deviation are not robust to outliers. The next task fixes that." }],
    }),
    buildTask("ai02", {
      level: "Intermediate", title: "A robust detector: median and MAD", tags: ["anomaly-detection", "robust-statistics"],
      reviewedAgainst: "the practice data",
      task: "Repeat ai01 with the rolling median and the median absolute deviation (MAD), flag scores above 5, and merge consecutive flagged minutes into events.",
      after: [{ md: "One event, 11:01 to 11:07, the whole incident and nothing else. Two habits worth saying aloud in an interview: use **robust** statistics on operational data, and report **events**, not individual anomalous points (seven pages for one incident is how alert fatigue starts)." }],
    }),
    buildTask("ai03", {
      level: "Intermediate", title: "Log templates: 240 lines, 6 patterns", tags: ["logs", "clustering"],
      reviewedAgainst: "the practice data",
      why: "During an incident nobody reads 50,000 log lines. Masking the parts that vary (ids, numbers, hashes) groups lines into templates; the rare and the newly appearing templates are where to look.",
      task: "Mask numbers, durations, tenant ids, pod suffixes and cache-key hashes in `app.log`, then count each template.",
      after: [{ md: "This is the core idea behind log-clustering tools (Drain-style parsers learn the masks instead of using hand-written regular expressions). The 8 OOMKilled lines are the smallest group and the most important one: sort by severity and novelty, not only by count." }],
    }),
    buildTask("ai04", {
      level: "Intermediate", title: "Alert storm to incidents", tags: ["alerts", "grouping"],
      reviewedAgainst: "the practice data",
      task: "Group the 36 notifications in `alerts.csv` into incidents: same service and alert name, and less than 10 minutes since the previous notification of that group.",
      after: [{ md: "36 notifications become 6 incidents. Notice what simple grouping can't do: HighLatencyP95 and HighErrorRate on chat-api at 11:01–11:02 are one outage, and the GPUPending alerts 20 minutes apart may be one capacity problem. Alertmanager's `group_by` and `group_wait` do this kind of grouping for you; linking *different* alerts to one cause needs topology (which service calls which) or a human." }],
    }),
    onceTask("ollama", "ai05", {
      level: "Intermediate", title: "An incident summary drafted by the local model", tags: ["llm", "incident-response", "human-in-the-loop"],
      reviewedAgainst: "the Ollama API docs",
      why: "Summaries are where LLMs help on-call engineers most, and where a confident invention does the most harm. The design decides which: what the model sees, what it may do, and who approves.",
      task: "Give the model only the grouped incident list from ai04 with a strict system prompt (facts given only, three bullets, one next step), and label the result as a draft.",
      after: [{ md: "The draft repeats the facts and invents nothing, which is what the prompt and the narrow input are for. It also adds no insight (it doesn't notice that the latency and error alerts started a minute apart on the same service). That is the honest state of small models: useful for formatting and first drafts, not for diagnosis. The model saw no raw logs, no secrets, and has no tools: it cannot act." }],
    }),
    qa("ai06", { level: "Basic", title: "What AIOps is, and isn't", tags: ["aiops"],
      answer: "AIOps applies statistics and ML (and now LLMs) to operations data: metrics, logs, traces, alerts, tickets, changes. Proven uses: **anomaly detection** with seasonality (ai01, ai02), **alert grouping and deduplication** (ai04), **log pattern mining** (ai03), **change correlation** (\"this started 3 minutes after deploy X\"), and **summaries and search** over runbooks and past incidents. It is not an autonomous engineer: tools that claim root cause automatically are correct only when the data and the topology are good. Judge an AIOps tool by measured results on your own incidents (ai10), not by its demo." }),
    qa("ai07", { level: "Intermediate", title: "Seasonality and baselines", tags: ["anomaly-detection", "seasonality"],
      answer: "Traffic has daily and weekly patterns: 3 a.m. Sunday traffic would look like an outage next to Monday 11 a.m. A useful baseline compares like with like: the same hour last week, a rolling median of the same weekday, or a model that learns the seasonal pattern (for example Holt-Winters or Prometheus's `predict_linear` for simple trends). Also handle known events (sales, releases, holidays) with maintenance windows or annotations. Most \"the AIOps tool is noisy\" complaints are a baseline that ignores seasonality." }),
    qa("ai08", { level: "Intermediate", title: "Human in the loop: where it goes", tags: ["human-in-the-loop", "safety"],
      answer: "Put the human at the point where an action becomes hard to undo or affects customers. Safe for automation: enrichment (attach dashboards, recent deploys, similar incidents), drafting (summaries, status-page text), suggestions. Needs approval: restarts outside a tested runbook, scaling beyond limits, rollbacks, config changes, anything touching data. Make approval specific (\"approve: roll back deploy 4321 of chat-api\"), log who approved what the AI proposed, and measure how often humans reject or edit the suggestion: that is your quality metric." }),
    qa("ai09", { level: "Advanced", title: "Auto-remediation guardrails", tags: ["auto-remediation"],
      answer: "Only automate fixes that are already a tested runbook step, and wrap them: a **scope** (which services, which namespaces), a **blast-radius limit** (at most one pod per minute, never more than 20% of replicas), **rate limits** (no more than N actions per hour, then page a human), **preconditions** (don't restart if a deploy is in progress), a **dry-run mode** to start with, and a **kill switch**. Log every action as an event on the incident timeline. An LLM may choose *which* runbook to suggest; it should not compose new commands and run them in production." }),
    qa("ai10", { level: "Intermediate", title: "Measuring an AIOps tool", tags: ["evaluation", "metrics"],
      answer: "Before buying or building, replay last quarter's incidents. **Detection**: precision (of the anomalies it raised, how many were real?) and recall (of the real incidents, how many did it catch, and how early?). **Noise**: pages per week before and after. **Grouping**: incidents per real outage (target: one). **Outcome**: time to detect and time to resolve, before and after, on comparable incidents. **Trust**: how often on-call engineers accept its suggestions. A tool that cuts pages by 80% by missing a fifth of real incidents is worse, not better." }),
    qa("ai11", { level: "Advanced", title: "LLM help with root cause: grounding", tags: ["rca", "llm"],
      answer: "An LLM can't know your system; it can only reason over what you give it. Ground it: retrieve the alert, the recent changes, the service's dependency map, the relevant runbook and similar past incidents, and ask for hypotheses **with evidence** (\"cites deploy 4321 at 10:58\"). Require it to say \"not enough information\" when the data doesn't support a cause, and show the engineer the sources it used. Evaluate on past incidents with known causes. Without grounding you get fluent guesses, like sm02's wrong answer about readiness probes." }),
    qa("ai12", { level: "Intermediate", title: "Change correlation: the cheapest AIOps win", tags: ["changes", "correlation"],
      answer: "Most incidents follow a change: a deploy, a config edit, a feature flag, a certificate rotation, a model or prompt update. Put every change on the same timeline as your metrics (deploy annotations in Grafana, change events in the incident tool), and when an anomaly starts, list the changes in the 30 minutes before it in the affected services and their dependencies. This needs no ML at all and answers \"what changed?\" (the first question of every incident review) in seconds. Include model and prompt versions as changes; teams often forget them." }),
  ],
};
