// DevOps workbook: "Monitoring and incidents". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { S, buildTask, checked, onceTask, qa } from "./sources";

export const monitoringTasks: PrepSection = {
  slug: "monitoring",
  title: "Monitoring and incidents",
  intro: "Six tasks and four questions: PromQL, alerts, SLOs and a postmortem. The PromQL tasks use `promtool test rules`: you write the sample data and the expected answer, and the tool says whether the query is right. You need only the Prometheus download, not a running server. Step by step: [Prometheus labs](/academies/devops/prometheus/labs).",
  countLabel: "6 tasks, 4 questions",
  items: [
    onceTask("m01", {
      level: "Basic",
      title: "Requests per second with rate()",
      tags: ["promql","rate"],
      sources: [S.promFn],
      why: "A counter only goes up, so its raw value tells you nothing. `rate()` gives the speed per second and handles restarts.",
      mistake: ["Using `rate()` on a gauge such as memory.", "Use it only for counters (names that end in `_total`). For a gauge, use `avg_over_time` or `delta`."],
      task: "A counter grows by 60 each minute. Prove that `rate()` gives 1 request per second, also when the app restarts and the counter goes back to zero.",
      code: `echo 'groups: []' > rules.yml
cat > test.yml <<'YAML'
rule_files: [rules.yml]
evaluation_interval: 1m
tests:
  - interval: 1m
    input_series:
      - series: 'http_requests_total{app="claims"}'
        values: '0+60x10'
      - series: 'http_requests_total{app="restarted"}'
        values: '0 60 120 180 240 300 60 120 180 240 300'
    promql_expr_test:
      - expr: rate(http_requests_total{app="claims"}[5m])
        eval_time: 10m
        exp_samples: [{ labels: '{app="claims"}', value: 1 }]
      - expr: rate(http_requests_total{app="restarted"}[5m])
        eval_time: 10m
        exp_samples: [{ labels: '{app="restarted"}', value: 1 }]
YAML
promtool test rules test.yml`,
    }),
    onceTask("m02", {
      level: "Intermediate",
      title: "The share of failed requests",
      tags: ["promql","errors"],
      sources: [S.promRules, S.promFn],
      why: "First `rate`, then `sum`. Interviewers watch for the order.",
      mistake: ["Writing `rate(sum(...))`.", "A restart of one pod then looks like a big drop in the total, and the result is wrong. Take the rate of each series first."],
      task: "Write one query for the percentage of requests with a 5xx status. Test it with 95 good and 5 bad requests per minute.",
      code: `cat > rules.yml <<'YAML'
groups:
  - name: claims
    rules:
      - record: job:http_errors:ratio_rate5m
        expr: |
          sum by (job) (rate(http_requests_total{code=~"5.."}[5m]))
            / sum by (job) (rate(http_requests_total[5m]))
YAML
cat > test.yml <<'YAML'
rule_files: [rules.yml]
evaluation_interval: 1m
tests:
  - interval: 1m
    input_series:
      - { series: 'http_requests_total{job="claims",code="200"}', values: '0+95x10' }
      - { series: 'http_requests_total{job="claims",code="503"}', values: '0+5x10' }
    promql_expr_test:
      - expr: round(100 * job:http_errors:ratio_rate5m, 0.1)
        eval_time: 10m
        exp_samples: [{ labels: '{job="claims"}', value: 5 }]
YAML
promtool check rules rules.yml
promtool test rules test.yml`,
      after: [{ md: "The query is saved as a **recording rule**. Prometheus calculates it in advance, so dashboards and alerts stay fast. The name follows the pattern level, metric, operations." }],
    }),
    onceTask("m03", {
      level: "Advanced",
      title: "The 95th percentile response time",
      tags: ["promql","histogram"],
      sources: [S.promFn, S.promHist],
      why: "An average hides slow users. The 95th percentile says: 95 of 100 requests were at least this fast.",
      mistake: ["Dropping `le` from the `sum by`.", "The function needs that label to know the buckets. Keep `le`, and add others such as `job` next to it."],
      task: "A histogram has three buckets. Calculate the 95th percentile and check the answer by hand.",
      code: `echo 'groups: []' > rules.yml
cat > test.yml <<'YAML'
rule_files: [rules.yml]
evaluation_interval: 1m
tests:
  - interval: 1m
    input_series:
      - { series: 'http_seconds_bucket{le="0.5"}', values: '0+90x10' }
      - { series: 'http_seconds_bucket{le="1"}', values: '0+100x10' }
      - { series: 'http_seconds_bucket{le="+Inf"}', values: '0+100x10' }
    promql_expr_test:
      - expr: round(histogram_quantile(0.95, sum by (le) (rate(http_seconds_bucket[5m]))), 0.01)
        eval_time: 10m
        exp_samples: [{ labels: '{}', value: 0.75 }]
YAML
promtool test rules test.yml`,
      after: [{ md: "By hand: 90 of 100 requests took up to 0.5 s, and all took up to 1 s. Number 95 is halfway between 90 and 100, so the answer is halfway between 0.5 and 1: **0.75 s**. It is an estimate, and it depends on your buckets. The query is rounded, because a computer may store 0.75 as 0.7499999." }],
    }),
    onceTask("m04", {
      level: "Intermediate",
      title: "An alert that waits before it calls you",
      tags: ["alerts","for"],
      sources: [S.promAlert],
      why: "Alert on what users feel (errors, slow pages), and link a runbook. Interviewers notice both.",
      mistake: [`Paging people for "CPU above 80%".`, "High CPU may be normal. Page for user pain; put causes on the dashboard."],
      task: "Write an alert: more than 5% errors for 10 minutes. Test that it is quiet after 5 minutes and fires after 15.",
      code: `cat > rules.yml <<'YAML'
groups:
  - name: claims
    rules:
      - alert: ClaimsHighErrorRate
        expr: |
          sum(rate(http_requests_total{job="claims",code=~"5.."}[5m]))
            / sum(rate(http_requests_total{job="claims"}[5m])) > 0.05
        for: 10m
        labels: { severity: page }
        annotations:
          summary: "Claims API: more than 5% of requests fail"
          runbook: "https://wiki.example.com/runbooks/claims-errors"
YAML
cat > test.yml <<'YAML'
rule_files: [rules.yml]
evaluation_interval: 1m
tests:
  - interval: 1m
    input_series:
      - { series: 'http_requests_total{job="claims",code="200"}', values: '0+80x20' }
      - { series: 'http_requests_total{job="claims",code="500"}', values: '0+20x20' }
    alert_rule_test:
      - { eval_time: 5m, alertname: ClaimsHighErrorRate, exp_alerts: [] }
      - eval_time: 15m
        alertname: ClaimsHighErrorRate
        exp_alerts:
          - exp_labels: { severity: page }
            exp_annotations:
              summary: "Claims API: more than 5% of requests fail"
              runbook: "https://wiki.example.com/runbooks/claims-errors"
YAML
promtool check rules rules.yml
promtool test rules test.yml`,
      after: [{ md: "While it waits, the alert is **pending**. After 10 minutes it is **firing**, and Alertmanager sends the message." }],
    }),
    buildTask("m05", {
      level: "Intermediate",
      title: "How much failure does the SLO allow?",
      tags: ["slo","error budget"],
      why: "This is the **error budget**. While there is some left, the team can release. When it is gone, reliability work comes first.",
      mistake: ["Promising 100%.", "Every extra nine costs much more. Users cannot see the difference when their own network is less reliable."],
      task: "For SLOs of 99%, 99.9% and 99.95% over 30 days, calculate the allowed minutes of full downtime. Then: 18 minutes are used at 99.9%. How much is left?",
      code: `awk 'BEGIN {
  total = 30 * 24 * 60
  n = split("99 99.9 99.95", slo, " ")
  for (i = 1; i <= n; i++)
    printf "%-6s allows %.1f minutes\\n", slo[i] "%", total * (100 - slo[i]) / 100
  budget = total * 0.1 / 100
  printf "used 18.0 of %.1f minutes: %.0f%% left\\n", budget, 100 * (budget - 18) / budget
}'`,
    }),
    buildTask("m06", {
      level: "Advanced",
      title: "Is this burn rate worth a phone call?",
      tags: ["slo","burn rate"],
      sources: [S.sreAlerts],
      why: `A burn rate joins "how bad" and "how long" in one number. Fast burn: call somebody. Slow burn: open a ticket.`,
      mistake: ["Using one fixed limit for every alert.", "Short problems then wake people for nothing, and slow ones are never noticed. Use a fast and a slow alert."],
      task: "The SLO is 99.9% over 30 days. For error rates of 0.1%, 0.6% and 1.44%, calculate the burn rate, the days until the budget is gone, and the part used in one hour.",
      code: `awk 'BEGIN {
  n = split("0.1 0.6 1.44", err, " ")
  print "error%  burn   budget gone in   used in 1 hour"
  for (i = 1; i <= n; i++) {
    burn = err[i] / 0.1
    printf "%-7s %-6.1f %-4.1f days        %.2f%%\\n", err[i], burn, 30 / burn, 100 * burn / (30 * 24)
  }
}'`,
      after: [{ md: "The Google SRE Workbook suggests paging when one hour uses 2% of the 30-day budget. That is a burn rate of 14.4." }],
    }),
    qa("m07", {
      level: "Basic",
      title: "What are the four golden signals?",
      tags: ["monitoring","fundamentals"],
      sources: [S.sreGolden],
      v: checked("Read against the Google SRE book."),
      answer: `**Latency** (how long requests take), **traffic** (how many there are), **errors** (how many fail) and **saturation** (how full the system is).

Give an example for one service: p95 response time, requests per second, the share of 5xx, and the length of the queue. Keep the latency of failed requests separate, because a fast error makes the average look good.`,
    }),
    qa("m08", {
      level: "Intermediate",
      title: "A hundred alerts arrive at once. How do you reduce the noise?",
      tags: ["alertmanager"],
      sources: [S.promAm],
      volatile: true,
      v: checked("The default times were read on the Alertmanager configuration page."),
      answer: `- **Group** related alerts into one message (\`group_by: [alertname, cluster]\`).
- **Inhibit**: when the whole cluster is down, do not send one alert per pod.
- **Silence** during planned work, with an end time.
- **Route** by label: \`severity: page\` goes to the phone, \`severity: ticket\` to the queue.

The defaults help to explain delays: the first message waits 30 seconds, new alerts in the same group wait 5 minutes, and a repeat comes after 4 hours. Then review each month: an alert that nobody acts on should be deleted.`,
    }),
    qa("m09", {
      level: "Intermediate",
      title: "Metrics, logs or traces?",
      tags: ["observability"],
      sources: [S.promTypes],
      v: checked("The metric types were read in the Prometheus docs."),
      answer: `**Metrics** tell you that something is wrong; they are cheap numbers over time. **Traces** show where in the chain of services the time goes. **Logs** tell you why, for one event.

In an incident you usually go in that order. Prometheus has four metric types: counter, gauge, histogram and summary. A common mistake is to put user ids in metric labels: each value makes a new series, and memory use explodes.`,
    }),
    qa("m10", {
      level: "Scenario",
      title: "Write a short postmortem for an outage",
      tags: ["postmortem","incident"],
      answer: `Use facts, times and no names:

- **Summary:** On 14 December, 25% of claim reports failed for 38 minutes.
- **Impact:** about 1,900 failed requests. No data was lost.
- **Timeline:** 10:02 release; 10:06 alert; 10:15 cause found; 10:40 rolled back and stable.
- **Cause:** the release opened a new database connection for each request, and the database reached its limit.
- **What went well:** the alert came in 4 minutes.
- **What did not:** the rollback took 25 minutes, because nobody had practised it.
- **Actions:** a connection pool test in the pipeline (owner: API team, 22 December); a rollback drill each month (owner: platform team).

"Blameless" does not mean "no cause". It means that you ask how the system let the mistake through, not who made it.`,
    }),
  ],
};
