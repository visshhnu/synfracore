# Capacity Planning — Quick Reference

## k6 load testing — core commands

Only load-test a system you own or have written permission to test.

```bash
# Smoke run — a few virtual users, briefly, to check the script works
k6 run --vus 5 --duration 30s load-test.js

# Load, stress or soak run — the shape (stages) and pass/fail thresholds live in the script
k6 run -e BASE_URL=https://staging.internal.example.com load-test.js

# Output results to a file for later analysis
k6 run --out json=results.json load-test.js
```

```javascript
// Stress shape: ramp past the expected peak to find the breaking point
export const options = {
  stages: [
    { duration: '2m', target: 100 },
    { duration: '5m', target: 500 },
    { duration: '5m', target: 1000 },
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],   // fail the run above 1% errors
    http_req_duration: ['p(99)<500'], // fail the run if p99 goes over the SLO
  },
};

// Soak shape: moderate load held for hours to catch slow leaks
// stages: [{ duration: '5m', target: 200 }, { duration: '4h', target: 200 }, { duration: '5m', target: 0 }],
```

A run that crosses a threshold exits with a non-zero code. **500–1,000 virtual users and a 4-hour soak are not laptop numbers:** k6's guide sizes simple scripts at about 1–5 MB per virtual user and wants 20% of the load generator's CPU left idle, so run them from a dedicated load-generator machine near the test environment. On a laptop, use 5–10 VUs for under a minute.

## Scaling thresholds — starting reference

| Signal | Typical trigger | Action |
|---|---|---|
| CPU utilization | > 70% sustained for 5 min | Scale out |
| Memory utilization | > 80% sustained | Scale out, or investigate a leak |
| Queue depth | Growing faster than consumption rate | Add consumers/workers |
| P99 latency | Approaching SLO threshold | Immediate scale + investigate |

## Test type reference

| Test | Purpose | Duration |
|---|---|---|
| Load test | Confirm system holds at expected peak | Minutes |
| Stress test | Find the actual breaking point, beyond expected peak | Minutes to an hour |
| Soak test | Catch memory leaks / slow degradation | Hours to days |

## Kubernetes HPA — quick commands

```bash
# View current HPA status and target utilization
kubectl get hpa

# Describe an HPA — shows recent scaling events and why they triggered
kubectl describe hpa api-hpa

# Manually override replica count temporarily (bypasses HPA until it reconciles)
kubectl scale deployment api --replicas=20
```

## Headroom sizing — rough formula

```
Required capacity = Forecast peak × (1 + safety margin)

Typical safety margin: 20-40%
  - Lower end (20%): predictable traffic, fast/reliable autoscaling
  - Higher end (40%+): spiky/unpredictable traffic, slow autoscaling reaction

Multi-region failover headroom (if applicable):
  Region capacity ≥ own steady-state peak + failover share of a failed region's peak
```

## Forecasting inputs checklist

```
[ ] Historical growth trend (enough history to separate trend from noise)
[ ] Seasonal patterns (identified and decomposed, not folded into trend)
[ ] Known planned events (launches, campaigns) forecast explicitly
[ ] Business-side leading indicators (signups, active users) cross-checked
[ ] Peak — not average — utilization used as the baseline
```

## Pre-event capacity checklist (launch, sale, campaign)

```
[ ] Forecast expected peak using the best available comparable data
[ ] Dedicated load test run at forecast peak + margin, well before the event
[ ] Pre-scaled ahead of the event, not relying solely on reactive autoscaling
[ ] Rollback / circuit-breaker / graceful-degradation plan defined for
    the case where actual traffic exceeds forecast + margin
```
