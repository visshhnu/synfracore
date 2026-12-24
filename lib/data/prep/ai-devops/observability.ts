// AI-DevOps workbook: "Observability for AI apps". Python drift checks
// re-run on every build; Prometheus and OpenTelemetry items are reviewed.
import type { PrepSection } from "../types";
import { S, buildTask, checked, docTask, qa } from "./sources";

export const observability: PrepSection = {
  slug: "observability",
  title: "Observability for AI apps",
  intro: "Watch the service (latency, errors, saturation), the cost (tokens) and the model (is it still right?). The two drift checks run on every build of this site against the practice files; the Prometheus queries are reviewed against vLLM's metric names.",
  countLabel: "3 tasks, 9 questions",
  items: [
    buildTask("ob01", {
      level: "Intermediate", title: "Drift in prompt length: the Population Stability Index", tags: ["drift", "psi"],
      reviewedAgainst: "the practice data",
      why: "Drift checks catch the failure nobody pages for: the service is healthy and the answers are getting worse because the traffic changed. PSI is the most common single number for \"how different is live data from training data?\".",
      task: "Bin the training prompt lengths into deciles, count how live prompts fall into the same bins, and compute PSI = Σ (live − train) × ln(live / train).",
      after: [{ md: "PSI 0.72 is far above the usual 0.25 \"investigate\" line: a third of live prompts are longer than 90% of training prompts. For an LLM app that means more tokens (cost and latency) and possibly truncation (lo10); for a classic model, inputs it never learned. The thresholds are conventions, not laws: agree yours with the model owners." }],
    }),
    buildTask("ob02", {
      level: "Intermediate", title: "Two more drift checks: KS statistic and category mix", tags: ["drift", "ks-test"],
      reviewedAgainst: "the practice data",
      task: "Compute the two-sample Kolmogorov–Smirnov statistic D for prompt length (the largest gap between the two cumulative distributions) and compare the language mix in training and live data.",
      after: [{ md: "With 1,000 samples on each side, almost any real change is \"statistically significant\" (critical value 0.061): use the size of D, not only the yes/no. The language mix shows *what* changed: far more Hindi and Arabic traffic. That is an action for the model owners (evaluate those languages, add examples), not for the platform team to silence." }],
    }),
    qa("ob03", { level: "Intermediate", title: "Golden signals for LLM serving", tags: ["metrics", "slo"],
      answer: "Add LLM-specific signals to the usual four (latency, traffic, errors, saturation). **Time to first token (TTFT)**: how long users wait before text appears; driven by queueing and prompt length. **Time per output token / output tokens per second**: streaming speed. **End-to-end latency**: grows with output length, so report it per route or per output-token bucket. **Queue depth / requests waiting**: the earliest overload signal. **Tokens in and out** per route and tenant: the cost signal. **KV-cache usage** and **preemptions** on self-hosted servers. Plus quality signals (thumbs-down rate, eval scores) on a slower cadence. An SLO like \"p95 TTFT under 2 s for chat\" is meaningful; \"p95 latency under 2 s\" for a route that writes 500 tokens is not achievable." }),
    docTask("ob04", {
      level: "Intermediate", title: "PromQL for a vLLM server", tags: ["prometheus", "vllm"],
      sources: [S.vllmMetrics],
      needs: "a Prometheus server scraping a vLLM server's /metrics", docs: "vLLM production-metrics page",
      task: "Write queries for: requests waiting, KV-cache usage, p95 time to first token and p95 end-to-end latency over 5 minutes.",
      code: `# queue: the first sign of overload
sum(vllm:num_requests_waiting)
# KV-cache usage (0-1): near 1 means requests will queue or be preempted
max(vllm:kv_cache_usage_perc)
# p95 time to first token
histogram_quantile(0.95, sum by (le) (rate(vllm:time_to_first_token_seconds_bucket[5m])))
# p95 end-to-end request latency
histogram_quantile(0.95, sum by (le) (rate(vllm:e2e_request_latency_seconds_bucket[5m])))`,
      lang: "promql", codeLabel: "Solution (PromQL)",
      expected: "Waiting > 0 for minutes while KV-cache usage is near 1 means the server is full: scale out or shorten contexts. Rising TTFT with flat waiting requests points at longer prompts. Older blog posts use `vllm:gpu_cache_usage_perc`; the current metrics page lists `vllm:kv_cache_usage_perc`.",
    }),
    qa("ob05", { level: "Advanced", title: "OpenTelemetry for GenAI: where it stands", tags: ["opentelemetry", "tracing"], sources: [S.otelGenai], volatile: true,
      answer: "OpenTelemetry's GenAI semantic conventions define names for LLM spans and metrics so different tools record the same things the same way. They now live in their own repository (`semantic-conventions-genai`, first standalone release v0.1.0 in November 2026), and their status is **Development**: names still change between releases. A model call is recorded as a `gen_ai.client.inference` span with attributes such as `gen_ai.operation.name`, `gen_ai.provider.name`, `gen_ai.request.model`, `gen_ai.usage.input_tokens` and `gen_ai.usage.output_tokens`. Client metrics include `gen_ai.client.inference.duration`, `gen_ai.client.inference.time_to_first_chunk` and the token histograms `gen_ai.client.inference.operation.input_tokens` and `gen_ai.client.inference.operation.output_tokens`; a model server reports `gen_ai.server.time_to_first_token`. Older material uses names v0.1.0 replaced: `gen_ai.system` (now `gen_ai.provider.name`), `gen_ai.client.token.usage` (now the two token histograms) and `gen_ai.client.operation.duration` for model calls (now `gen_ai.client.inference.duration`; the old metric remains only for other operations such as `create_agent`). Pin the convention version your instrumentation library uses and expect renames on upgrades.",
      v: checked("Read in the semantic-conventions-genai repository at commit 984cd33 on 2026-12-24: the gen_ai.client.inference span page (status Development), the attribute registry, the metric pages, and the v0.1.0 changelog (released 2026-11-21) for the renames; the deprecation of gen_ai.system read in the core semantic-conventions attribute registry.", "2026-12-24") }),
    qa("ob06", { level: "Intermediate", title: "Tracing one LLM request", tags: ["tracing"],
      answer: "One user request often becomes several steps: retrieve documents, call the model, call a tool, call the model again. A trace with one span per step shows where the time and tokens went: a 6-second answer may be 4 seconds of retrieval. Record on each model span: model and version, prompt version, token counts, finish reason, latency to first token; on retrieval spans: index version and number of chunks. Put prompt and response **text** in spans only if your data rules allow it (ob08); ids and counts usually suffice for operations." }),
    qa("ob07", { level: "Intermediate", title: "An LLM dashboard that answers questions", tags: ["dashboards"],
      answer: "Top row (is it working?): request rate, error rate by status (429 vs 5xx vs timeouts), p95 TTFT and end-to-end latency per route. Second row (is it about to break?): requests waiting, KV-cache usage, GPU memory, replica count vs maximum. Third row (what does it cost?): input and output tokens per route and tenant, cache hit rate, fallback rate. Fourth row (is it still good?): eval score of the current version, thumbs-down rate, refusal rate, structured-output validation failures. Every panel should map to an action; a panel nobody would act on is decoration." }),
    qa("ob08", { level: "Intermediate", title: "Logging prompts without leaking data", tags: ["logging", "privacy"],
      answer: "Prompts and responses contain whatever users typed: personal data, secrets pasted into a chat, customer documents. Default to logging **metadata** (ids, versions, token counts, latency, status) and log text only where needed, with redaction of known patterns (emails, card numbers, keys), short retention, access limited to the people who debug quality, and a record of the legal basis. Keep debug traces with full text separate from general application logs. If you use an observability vendor, check where that text is stored and for how long." }),
    qa("ob09", { level: "Intermediate", title: "Data drift, concept drift and prediction drift", tags: ["drift"],
      answer: "**Data (covariate) drift**: inputs change (ob01, ob02: longer prompts, new languages). **Concept drift**: the right answer for the same input changes (a fraud pattern that was safe is now fraud; a policy question whose answer changed). **Prediction drift**: the model's outputs shift (suddenly 30% of tickets routed to one team). Data and prediction drift can be measured right away without labels; concept drift needs ground truth, which arrives late (chargebacks, human review). So monitor the first two continuously as early warnings, and measure accuracy on labelled samples as the real check." }),
    qa("ob10", { level: "Intermediate", title: "Feedback signals you can collect", tags: ["feedback", "quality"],
      answer: "Explicit: thumbs up/down, a reason picker, a correction box. Implicit: the user copies the answer (good), retries or rephrases (bad), edits a drafted email before sending (how much?), escalates to a human, abandons the session. Log them with the request id, model and prompt version, so a drop can be traced to a release. Sample real conversations (with consent and redaction) into the offline eval set: the best eval cases come from production failures." }),
    qa("ob11", { level: "Advanced", title: "SLOs for an AI feature", tags: ["slo"],
      answer: "Split them. **Service SLOs** like any API: availability (non-error responses), p95 TTFT for chat, p95 latency for short classification routes, measured at the gateway. **Quality objectives** on a slower cadence: eval score at or above the release baseline, thumbs-down rate below X per week, structured-output validity above 99.5%. Error budgets work for the service side; for quality, use a review trigger (\"two weeks below baseline opens a model review\") rather than paging someone at night for a slow statistical drift." }),
    qa("ob12", { level: "Intermediate", title: "What to alert on, and what not to", tags: ["alerting"],
      answer: "Page on symptoms users feel: error rate, TTFT or latency SLO burn, requests waiting growing for minutes, the gateway failing over to fallbacks for most traffic. Ticket (not page) on: drift beyond threshold, eval score drop, rising cost per request, GPU memory near full on one replica. Don't alert on GPU utilisation alone (high is good; it only matters with queueing) or on single model errors. Group related alerts into one incident (the alert-grouping task, [ai04](/prep/ai-devops/aiops)) so one outage is one page." }),
  ],
};
