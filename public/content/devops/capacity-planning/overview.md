# Capacity Planning

**Before you start:** basic familiarity with SLOs/error budgets and Kubernetes autoscaling concepts is assumed — this course focuses on the infrastructure-sizing side, not on defining reliability targets from scratch.

## How This Differs From SLOs

SLOs (Service Level Objectives) define your *reliability target*. Capacity planning is the separate discipline of making sure you have enough infrastructure — compute, storage, network — to actually **hit** that target under real and projected load. An SRE needs both, but they answer different questions: "what reliability do we promise?" vs "do we have enough headroom to deliver it?"

## The Core Capacity Planning Loop

1. **Measure current utilization** — CPU, memory, disk I/O, network throughput per service, at peak and average.
2. **Forecast demand** — using historical growth trends, planned feature launches, and seasonal patterns (e.g. e-commerce Diwali/Black Friday spikes).
3. **Determine headroom needed** — typically size for peak load + a safety margin (commonly 20–40%, higher for unpredictable traffic).
4. **Provision or set autoscaling policy** — either pre-provision capacity or configure autoscaling to react within an acceptable time window.
5. **Re-measure after changes** — capacity planning is continuous, not a one-time exercise.

```flow
{
  "layout": "flow",
  "steps": [
    { "label": "Measure", "sublabel": "Current CPU/mem/IO/network per service", "color": "blue" },
    { "label": "Forecast", "sublabel": "Growth trends, launches, seasonal spikes", "color": "purple" },
    { "label": "Determine headroom", "sublabel": "Peak load + 20-40% safety margin", "color": "amber" },
    { "label": "Provision / autoscale", "sublabel": "Pre-provision or set autoscaling policy", "color": "green" },
    { "label": "Re-measure", "sublabel": "Continuous, not one-time", "color": "slate" }
  ]
}
```

## Load Testing

You can't plan capacity you haven't tested. Common approaches:
- **Load testing** — simulate expected peak traffic to confirm the system holds up.
- **Stress testing** — push well beyond expected peak to find the actual breaking point.
- **Soak testing** — sustained moderate load over hours/days to catch memory leaks and slow degradation.

```conceptgrid
{
  "boxes": [
    { "title": "Load Testing", "description": "Simulate expected peak traffic to confirm the system holds up", "color": "blue" },
    { "title": "Stress Testing", "description": "Push well beyond expected peak to find the actual breaking point", "color": "red" },
    { "title": "Soak Testing", "description": "Sustained moderate load over hours/days — catches leaks and slow degradation", "color": "purple" }
  ]
}
```

```bash
# Example: a short smoke run with k6 (10 virtual users for 30 seconds)
k6 run --vus 10 --duration 30s load-test.js
```

Only load-test a system you own or have written permission to test. The real peak numbers (hundreds of virtual users, multi-hour soaks) and the pass/fail thresholds belong in the script; the Fundamentals tab shows how.

## Scaling Thresholds

| Signal | Typical trigger | Action |
|---|---|---|
| CPU utilization | > 70% sustained for 5 min | Scale out (add instances) |
| Memory utilization | > 80% sustained | Scale out or investigate leak |
| Queue depth | Growing faster than consumption rate | Add consumers / scale workers |
| P99 latency | Breaching SLO threshold | Immediate scale + investigate |

## Cost-Aware Headroom

Over-provisioning "just to be safe" is a real cost — capacity planning at senior level is about finding the **minimum headroom that reliably meets demand**, not maximum headroom. This is where capacity planning and **FinOps** (the practice of managing cloud spend as an ongoing engineering discipline, not just a monthly bill review) directly intersect.

## Forecasting for Planned Events

Before a known high-traffic event (product launch, sale, marketing campaign), capacity planning becomes proactive: pre-scale ahead of the event, run a dedicated load test at expected peak + margin, and have a rollback/circuit-breaker plan if actual traffic exceeds the forecast.

:::info Relationship to SLOs
An SLO tells you *when* you're in trouble (your **error budget** — the small amount of allowed unreliability your SLO permits before it's breached — burning down faster than expected). Capacity planning is what you do *before* that happens — provisioning ahead of demand so the error budget never has to be spent on a preventable capacity shortfall.
:::
