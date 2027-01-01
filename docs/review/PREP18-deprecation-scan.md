# PREP18 deprecation scan: SLO, incident, HA/DR, Prometheus and observability lessons

Scanned 2027-01-02 on branch `feat/prep18-sre` (from main `2ecfdef`), before
the SRE workbook was written. **Status (2027-01-02): fixed in LESSON19 on
`fix/lesson19-sre`** (from main `e06d793`), guarded by `check:lesson-facts`
`SRE_RULES` and `sreFileScan`. Every fixed config was re-run through
amtool 0.35.1, promtool 3.17.0 or otelcol-contrib 0.167.0. The new rules
also found more of the same outside this report's folders; those were fixed
too (see OPS-GUIDE §9, LESSON19). Line numbers below are from before the
fix.

Scope: `public/content/devops/{slo-error-budgets,incident,ha-dr,prometheus,
opentelemetry,chaos-engineering,grafana,loki,elk-stack}` and the served
fallback copies in `public/content/infrastructure/{prometheus,grafana,loki}`
(`ALIAS_ROOTS` in `scripts/generate-content-registry.mjs`).

Tools: amtool 0.35.1 (`amtool check-config`) and otelcol-contrib 0.167.0
(`otelcol-contrib validate`), both release binaries with checked SHA-256
sums. Docs read 2027-01-02: Alertmanager configuration
(https://prometheus.io/docs/alerting/latest/configuration/) and
Prometheus recording-rule practices
(https://prometheus.io/docs/practices/rules/).

## 1. Old Alertmanager syntax (`match` / `match_re` → `matchers`)

The Alertmanager configuration docs mark `match`, `match_re`,
`source_match(_re)` and `target_match(_re)` as "DEPRECATED: Use matchers /
source_matchers / target_matchers". amtool 0.35.1 still accepts them.

| File | Lines |
|---|---|
| devops/prometheus/fundamentals.md | 127, 130 (`match`), 145 (`source_match`), 146 (`target_match`) |
| devops/prometheus/overview.md | 161, 164 (`match`), 180 (`source_match`), 182 (`target_match_re`) |
| infrastructure/prometheus/advanced.md | 106, 112 (`match`), 117 (`match_re`), 123 (`source_match`), 125 (`target_match`) |
| infrastructure/prometheus/interview.md | 183, 186 (`match`) |

15 lines in 4 files.

## 2. Alertmanager blocks that fail `amtool check-config` (found while scanning)

| Block | amtool 0.35.1 result | Cause |
|---|---|---|
| devops/prometheus/fundamentals.md:119 | FAILED: unsupported scheme "" for URL | `api_url: "$SLACK_WEBHOOK"`: Alertmanager does not expand environment variables in its config (use `api_url_file`). The block also routes to `default-slack`, which is never defined. `service_key` is the PagerDuty Events API v1 field; v2 uses `routing_key`. |
| infrastructure/prometheus/advanced.md:91 | FAILED: unsupported scheme "" for URL | placeholder webhook URL |
| infrastructure/prometheus/interview.md:174 | FAILED: undefined receiver "default" used in route | receiver missing |
| infrastructure/prometheus/overview.md:289 | FAILED: undefined receiver "slack-warnings" used in route | receiver missing |
| devops/prometheus/overview.md:153 | not machine-checked (alert rules and Alertmanager config share one `bash` fence) | `slack-general` is never defined |

Fix: make each block complete and valid, or label it "excerpt". Then
re-run amtool on each one.

## 3. Recording-rule naming

The docs rule is `level:metric:operations`, with `_total` stripped from a
counter once `rate()` or `irate()` is applied.

| File:line | Name | Issue |
|---|---|---|
| devops/grafana/troubleshooting.md:61 | `job:http_requests_total:rate5m` | should be `job:http_requests:rate5m` |
| infrastructure/prometheus/certification.md:76 | `job:http_requests_total:rate5m` | same |
| infrastructure/prometheus/interview.md:232 | `job:http_requests_total:error_rate5m` | `_total` kept. It is a ratio, so something like `job:http_requests_errors:ratio_rate5m` |
| infrastructure/prometheus/interview.md:239 | `job:http_request_duration:p95_5m` | the metric name lost its `_seconds` unit |
| infrastructure/prometheus/intermediate.md:55 | `namespace:container_cpu_usage_seconds_total:sum_rate` | `_total` kept after `rate()` |

These conform: devops/prometheus/intermediate.md:45, devops/prometheus/overview.md:111 and 113, devops/loki/advanced.md:88 (a LogQL rule), infrastructure/loki/advanced.md:80, infrastructure/prometheus/intermediate.md:64 and 70.

## 4. OpenTelemetry semantic-convention renames

No old attribute names in scope: no `http.method`, `http.status_code`,
`http.url`, `http.target`, `net.peer.*`, `net.host.*`, `db.statement` or
`db.system`. The lessons use `http.response.status_code` and `http.route`,
both current. No removed Collector components: no `logging` exporter, Jaeger
exporter, OpenCensus/OpenTracing or memory ballast.

Both Collector configs pass `otelcol-contrib validate` (0.167.0):
opentelemetry/cheatsheets.md:3 and opentelemetry/overview.md:81.

One cosmetic issue: opentelemetry/overview.md:80 puts the Collector YAML in a `bash` fence. It should be `yaml`.

**Deprecated filter-processor syntax:** opentelemetry/overview.md:91-94 uses
`filter: traces: span: [...]`. In the v0.167.0 filterprocessor README
(https://raw.githubusercontent.com/open-telemetry/opentelemetry-collector-contrib/v0.167.0/processor/filterprocessor/README.md,
read 2027-01-02), `traces.span` is listed as deprecated and due for removal.
Migrate it to `trace_conditions` with a `span.` prefix, for example
`span.attributes["http.route"] == "/healthz"`. `otelcol-contrib validate`
still accepts the old form without a warning, so this was found by reading
the docs, not by the validator.

## 5. "Five nines everywhere" style claims

None found. ha-dr/notes.md:57 and ha-dr/overview.md:42 only give the
availability table. Its maths is right: 99.999% is about 5.3 min/year and
26 s/month. No line tells every service to aim for four or five nines.
Nothing to fix.

## 6. Outdated chaos tools and names

| File:line | Issue |
|---|---|
| chaos-engineering/cheatsheets.md:51, fundamentals.md:61, intermediate.md:36, overview.md:73; ha-dr/interview.md:16, ha-dr/notes.md:175 | "AWS Fault Injection Simulator". The service was renamed **AWS Fault Injection Service** on 2023-11-15 (FIS user guide, document history, read 2027-01-02). The FIS short form is unchanged. |
| ha-dr/interview.md:16, ha-dr/notes.md:175 | Chaos Monkey listed as a general tool. It is Netflix's Spinnaker-based tool; either say what it needs or replace it with LitmusChaos / Chaos Mesh (needs verification of its maintenance status) |
| chaos-engineering/cheatsheets.md:7 (`litmus-operator-v3.0.0.yaml`), ha-dr/overview.md:262 (unversioned `litmus-operator.yaml`) | Litmus 3.x installs ChaosCenter with Helm. Check both manifest URLs against the current Litmus docs (needs verification) |

`litmuschaos.io/v1alpha1` ChaosEngine and `chaos-mesh.org/v1alpha1` are still
the current API groups. Gremlin is still current.

## 7. Also found (in scope, not in the task list)

| File:line | Issue |
|---|---|
| incident/notes.md:225, incident/overview.md:247, incident/prerequisites.md:26 | OpsGenie listed as a current alerting tool. Atlassian ended Opsgenie sales on 2025-06-04, and support ends on 2027-04-05 (Atlassian Opsgenie licensing page, read 2027-01-02). Say so, or name Jira Service Management / PagerDuty / Grafana OnCall-style alternatives. |
| infrastructure/prometheus/installation.md:28, 38, 48; projects.md:15, 22, 28; infrastructure/grafana/fundamentals.md:25, 36; installation.md:23, 29; advanced.md:62 | `:latest` image tags. The pinning rule says to pin a tested version. |

## Summary

| Group | Lines to change |
|---|---|
| 1 Alertmanager `match*` | 15 |
| 2 invalid Alertmanager blocks | 5 blocks |
| 3 recording-rule names | 5 |
| 4 OTel renames | 0 renames; 1 deprecated filter block + 1 fence language |
| 5 nines claims | 0 |
| 6 chaos names/URLs | 8 FIS/Chaos Monkey lines + 2 URLs |
| 7 extra | 3 Opsgenie lines, 11 `:latest` tags |
