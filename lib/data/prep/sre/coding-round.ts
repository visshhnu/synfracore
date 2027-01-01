// SRE workbook: coding round. Each task is one Python file (solution + pytest
// tests); the stored runs are py records (cr01-cr15).
import type { PrepSection } from "../types";
import { pyTask } from "./sources";

const T = ["coding", "python"];

export const codingRound: PrepSection = {
  slug: "coding-round",
  title: "Coding round",
  intro: "SRE coding rounds are practical: parse logs, compute an SLO, write a retry or a rate limiter, reason about time and failure. Each task is one Python file with its solution and pytest tests, standard library only. Try it yourself first, then compare.",
  items: [
    pyTask("cr01", { level: "Basic", title: "Status codes per route from access logs", tags: [...T, "logs"],
      task: "Given access-log lines in the practice service's format (`<ts> <METHOD> <route> <status> <ms>ms`), return a count of status codes per route. Skip malformed lines and return an empty result for empty input." }),
    pyTask("cr02", { level: "Intermediate", title: "Latency percentiles per route", tags: [...T, "latency", "percentiles"],
      task: "From the same log lines, compute p50, p95 and p99 latency per route using the nearest-rank method. Skip bad lines." }),
    pyTask("cr03", { level: "Intermediate", title: "An SLO calculator", tags: [...T, "slo", "error-budget"],
      task: "Given good and total requests, an SLO target as a fraction, the window length and the days elapsed, return availability, the allowed failures, the burn rate and the budget left (negative when over budget). Reject a target given as a percentage (99.9 instead of 0.999)." }),
    pyTask("cr04", { level: "Advanced", title: "A multi-window burn-rate alert", tags: [...T, "alerting", "burn-rate"],
      task: "Over a stream of per-minute (total, failed) counts, fire when both a long and a short window burn faster than a threshold. Show it clears soon after a fix even while the long window still holds the errors." }),
    pyTask("cr05", { level: "Intermediate", title: "Retry with exponential backoff and full jitter", tags: [...T, "retries", "backoff"],
      task: "Write a retry wrapper: exponential backoff with full jitter and a cap (injectable random and sleep for tests), a maximum number of attempts, and retries only for errors that are safe to retry, never for client errors." }),
    pyTask("cr06", { level: "Intermediate", title: "A token-bucket rate limiter", tags: [...T, "rate-limiting"],
      task: "Implement a token bucket with a rate and a burst size, using an injectable clock so the tests control time. Check bursts, refill and the steady rate over a second." }),
    pyTask("cr07", { level: "Intermediate", title: "A circuit breaker", tags: [...T, "circuit-breaker"],
      task: "Closed → open after N consecutive failures → half-open after a cool-down → closed on a successful trial call. A success while closed resets the failure count. Use an injectable clock." }),
    pyTask("cr08", { level: "Intermediate", title: "Concurrent health checks with timeouts", tags: [...T, "asyncio", "health-checks"],
      task: "Run a set of async health checks at the same time, each with a timeout, and return ok / fail / timeout / error per check. A check that raises is an error, not a crash of the checker." }),
    pyTask("cr09", { level: "Intermediate", title: "Parse Prometheus metrics and compute an error ratio", tags: [...T, "prometheus", "parsing"],
      task: "Parse Prometheus text exposition (names, labels, values; skip comments) and compute the 5xx ratio for one route from `http_requests_total`, so health-check traffic does not dilute it. Reject garbage lines." }),
    pyTask("cr10", { level: "Intermediate", title: "Spot error spikes against a rolling baseline", tags: [...T, "anomaly-detection"],
      task: "Given errors per minute, flag minutes whose count is above both a floor and a factor times the mean of the previous N minutes. Flag nothing until a full baseline exists." }),
    pyTask("cr11", { level: "Intermediate", title: "Group and de-duplicate alerts", tags: [...T, "alerting", "grouping"],
      task: "Group alerts by a list of labels, like Alertmanager's `group_by`, and drop exact duplicates by fingerprint. An alert missing a group label goes into its own group." }),
    pyTask("cr12", { level: "Advanced", title: "Where did the time go? Self time from spans", tags: [...T, "tracing"],
      task: "Given trace spans (id, parent, start, end), compute each span's self time: its duration minus the time covered by its direct children, counting overlapping children once." }),
    pyTask("cr13", { level: "Intermediate", title: "Config drift", tags: [...T, "config", "drift"],
      task: "Compare a desired config with the running one (nested dicts) and list every difference as (path, missing | extra | changed, desired, actual), sorted. A change of type is a change." }),
    pyTask("cr14", { level: "Intermediate", title: "Consumer lag and time to drain", tags: [...T, "queues", "kafka"],
      task: "Compute per-partition lag from end offsets and committed offsets (a partition with no commit has full lag), then how long the backlog takes to drain at a given consumer rate and input rate (never, if producers are faster)." }),
    pyTask("cr15", { level: "Intermediate", title: "An on-call load report", tags: [...T, "on-call", "reporting"],
      task: "From pager events in CSV (time, alert), report pages per ISO week, the share of pages outside working hours (weekends count as outside), and the alerts that paged most. Handle an empty file." }),
  ],
};
