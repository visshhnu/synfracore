# CC TASK — PREP18: Site Reliability Engineer (SRE) Interview Prep workbook

Branch `feat/prep18-sre` from the newest main. Follow `docs/PREP-WORKBOOK-METHOD.md` and the PREP9–PREP17 pattern, including:
- the run-record rule: no "Run by the SynfraCore team" label without a stored run record, and definitions are never run-verified;
- §4 rule 6: every run-record guard must pass on the `.nvmrc` Node version and on Node 24.

Save this file as `docs/tasks/CC-TASK-PREP18-sre-workbook.md` in the first commit. The owner deploys; STOP for tech-lead review before merge.

**Why:** the owner-approved next workbook. Market signals (read 2027-01-01):
- India career data lists 3,500+ open SRE roles and a 15–25% premium over DevOps;
- the most-asked SRE skills are Kubernetes, Prometheus, SLO design, Go and incident response;
- SRE interviews test SLO design, incident command, system design under failure, and coding for automation. The hardest rounds centre on error-budget policy and live production debugging.

Re-check each of these yourself. Cite only what you read, with the date; market numbers need a named, dated source (OPS-GUIDE rule).

**Scope vs existing workbooks:**
- The DevOps (PREP9), K8s & OpenShift (PREP10) and AI-DevOps (PREP12) workbooks cover building and running the platform.
- This workbook covers **reliability as a discipline**: measuring it, defending it, and recovering it.
- Link to those workbooks for tool basics; don't repeat them.

## Rules
- **Sources:** the Google SRE books (sre.google, free online) for concepts, in our own words. Also the Prometheus, Alertmanager and OpenTelemetry docs (current versions, pinned), the k6 docs, the Kubernetes docs, and the OpenShift docs (4.18+; the EX280 exam is based on OCP 4.18). Rewrite, never copy.
- **Facts that change:** pin every tool version that ran; date every doc read. Anything unchecked is "needs verification".
- **Figures:** pay and benchmark figures use the "Approx. … as of <Month> <year>" label (owner rule, LESSON18). Market statistics need a named, dated source.
- **Data:** synthetic services only. Use a fictional payments API and a fictional telecom alarm pipeline, both called "the practice service". No real company data.
- **Safety:** chaos and load testing only against localhost or your own lab. Say so in every chaos/load item.
- **No Docker. No paid services.**

## Sections (about 200 items + 40-Q mock, about 26 h, Intermediate → Advanced)
| # | Section | Items |
|---|---|---|
| 1 | One-hour plan + doubts (SRE vs DevOps vs platform; do I need Go; SRE from ops/support; is on-call forever) | 1 + 8 |
| 2 | SLIs, SLOs, SLAs: choosing SLIs from user journeys, availability vs latency SLOs, windows, percentiles | 16 |
| 3 | Error budgets: the maths, error-budget policy, negotiating targets with product, freezing releases | 12 |
| 4 | Alerting: symptom vs cause, multi-window multi-burn-rate alerts, `for:`, routing, inhibition, fatigue, runbook links | 16 |
| 5 | Observability: metrics/logs/traces, OpenTelemetry (SDK, Collector, semantic conventions), high-cardinality traps, exemplars | 16 |
| 6 | Incident response: roles (incident commander, comms, ops), severity levels, status updates, the first 15 minutes | 14 |
| 7 | Postmortems: blameless format, contributing factors, action items that actually close, learning reviews | 10 |
| 8 | Production debugging scenarios: latency spike, partial outage, DNS, certificates, CPU throttling, memory leak, noisy neighbour, retry storm, Kafka consumer lag, bad deploy | 20 |
| 9 | Reliability design: timeouts, retries with backoff and jitter, circuit breakers, bulkheads, rate limits, graceful degradation, load shedding, multi-zone and multi-region, cell-based architecture | 18 |
| 10 | Capacity and performance: forecasting, headroom, load testing with k6 (localhost), queueing basics (Little's law) | 12 |
| 11 | Toil and automation: measuring toil, automation ROI, Python/Bash tools, self-healing with guardrails | 12 |
| 12 | Chaos engineering: hypotheses, blast radius, game days, safe tooling (Litmus/Chaos Mesh reviewed; local fault injection run) | 8 |
| 13 | Kubernetes/OpenShift reliability: probes, PDBs, topology spread, HPA pitfalls, safe upgrades, etcd backups | 12 |
| 14 | AI in SRE: AI-assisted triage and postmortem drafts, what not to automate, reviewing AI suggestions (link to PREP12/15) | 6 |
| 15 | Coding round for SRE: 15 timed tasks (log parsing, SLO calculator, retry wrapper, rate limiter, health checker). Each ships with tests | 15 |
| 16 | Interview Q&A, answered the practical way | 35 |
| 17 | System design rounds: design monitoring for a payments API; SLOs for a telecom alarm pipeline; a global status page; DR for a stateful service | 5 |
| 18 | HR / manager round (on-call load, handling blame, pushing back on unrealistic SLOs) | 8 |
| 19 | Mock `/practice/prep-sre-mock`: 40 MCQ, balanced answer positions, premium label (free during launch); must pass `check:practice-quality` | 40 |
| 20 | 4-week study plan | 4 |

## Verification (offline, no Docker)
- **Burn-rate alerts:** write multi-window multi-burn-rate rules and test them with `promtool test rules` (pinned Prometheus) against synthetic series. Store the run records and re-run them on every build if promtool is present; otherwise compare hashes (the PREP14 pattern).
- **Alertmanager:** run `amtool check-config` plus route tests for the routing and inhibition items.
- **SLO maths:** a small pure function (error budget minutes, burn rate, budget left) with node tests over every number in the workbook. Every number in an answer must come from a test.
- **OpenTelemetry:** a local Collector binary (pinned `otelcol` or `otelcol-contrib` release, native) receiving traces from a tiny Python app via the OTel SDK. Store the exported spans (file exporter) as the run record.
- **Load:** k6 (pinned, native) against the practice service on 127.0.0.1, at most 30 s and 10 VUs, with the laptop caveat.
- **Chaos:** a local fault injector (Python: added latency or errors on a local proxy) shows a retry storm, and then the fix (backoff with jitter plus a circuit breaker). Run it and store the records.
- **Coding round:** every task ships with a pytest file. The reference solutions pass on every build (`PREP_SRE_PYTHON` pattern, with a hash check when the versions differ).
- **Litmus, Chaos Mesh, PagerDuty/Opsgenie, vendor APMs:** "Reviewed against docs, not executed".

## Also
- **Register:** domain Tech; roles SRE / Observability Engineer / Production Engineer; level Intermediate → Advanced.
- **Roadmap and path:** `/roadmaps/sre-engineer` already holds the AI-DevOps path (PREP15 decision). Either:
  - move that path back to its own roadmap and give SRE its own path `/paths/sre`; or
  - propose a second option.

  Report the trade-off and STOP on this point; don't change the check:paths rule.
- **Entry points:** `/interview`, `/prep`, the SRE roadmap, the observability lessons (prometheus, loki, elk, slo, incident, ha-dr), and the DevOps/K8s/AI-DevOps workbooks ("reliability side: this workbook").
- **Deprecation scan first:** scan the slo, incident, ha-dr, prometheus and observability lessons for:
  - old Alertmanager syntax (`match`/`match_re` → `matchers`);
  - recording-rule naming;
  - OTel semantic-convention renames;
  - "five nines everywhere" style claims;
  - outdated chaos tools.

  **Report the list first;** fix it in `fix/lesson19-sre` after the workbook.
- **Guard:** `test:prep-sre` in predeploy.
- **Pages:** print in parts; every page under the homepage weight; hub budgets may grow by one card (standing rule). Log it in OPS-GUIDE §9.
- **Docs:** update OPS-GUIDE and `docs/PREP-WORKBOOK-METHOD.md`.
- **Off-limits:** the question-bank tables.
- **Before running predeploy, stage new files.**

## Report, then STOP
1. Counts per section, plus verification counts.
2. Tool versions that ran.
3. Sources with read dates.
4. The roadmap/path option.
5. The safety-guard result.
6. Page sizes.
7. The deprecation-scan list.
8. Screenshots (390/1280, dark/light).

Run predeploy on Node 22 and 24, push, and STOP before merge. No deploy.
