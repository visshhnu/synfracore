# The practice service (SynfraCore SRE Interview Prep workbook)

Two fictional systems in one small file, for practising SRE work on your own
laptop: a **payments API** and a **telecom alarm pipeline**. Node.js 22 or
newer, **no dependencies**. All data is synthetic and kept in memory; it
resets when you restart the service.

    node service.mjs                 # http://127.0.0.1:3400 (PORT=… to change)
    CONSUMER_RATE=5 node service.mjs # a slower alarm consumer, to build lag

It listens on 127.0.0.1 only and has no authentication. Never deploy it.

## Endpoints

| Method and path | What it does |
|---|---|
| `POST /api/pay` | `{"amount": 49900, "currency": "INR"}` (whole paise or cents) → 201 `{id, status: "captured"}`; 400 on bad input; 503 while the ledger is down |
| `GET /api/pay/<id>` | 200 with the payment, or 404 |
| `POST /api/alarms` | `{"site": "site-7", "severity": "critical"}` → 202, queued for the consumer |
| `GET /api/alarms/lag` | `{produced, consumed, lag}` |
| `GET /healthz` | Liveness: 200 while the process runs |
| `GET /readyz` | Readiness: 503 while the ledger (a dependency) is down |
| `GET /metrics` | Prometheus text format: `http_requests_total{route,code}`, `http_request_duration_seconds` (histogram), `alarms_produced_total`, `alarms_consumed_total`, `alarms_consumer_lag` |
| `POST /admin/ledger` | `{"up": false}` takes the ledger down; `{"up": true}` brings it back |

## Files

| File | What it is |
|---|---|
| service.mjs | The practice service |
| slo-math.mjs | SLO, error-budget, burn-rate, availability and queueing maths (pure functions) |
| slo-rules.yml | Prometheus recording rules and multi-window, multi-burn-rate alerts for the payments SLO |
| alertmanager.yml | Alertmanager routing and inhibition, with local webhook receivers only |
| otelcol.yml | OpenTelemetry Collector config: OTLP in, drop health checks, delete a header, spans to a file |
| fault_proxy.py | A fault-injecting proxy (latency, errors, outages) for the chaos tasks, Python standard library |

## Check the configs

    promtool check rules slo-rules.yml
    amtool check-config alertmanager.yml
    otelcol-contrib validate --config=otelcol.yml

The workbook ran these with promtool 3.17.0, amtool 0.35.1 and
otelcol-contrib 0.167.0 (release binaries, checksums checked).

## Safety

Chaos and load tests here run only against 127.0.0.1. The fault proxy
refuses any target that is not on this machine, and the k6 scripts refuse
any base URL that is not localhost. Never load-test or inject faults into a
system you do not own or have written permission to test.
