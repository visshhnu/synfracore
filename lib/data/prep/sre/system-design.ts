// SRE workbook: reliability system design. Five whiteboard answers in the
// order an interviewer expects: requirements, SLOs, design, failure modes,
// operations. All systems are fictional.
import type { PrepSection } from "../types";
import { L, note } from "./sources";

export const systemDesign: PrepSection = {
  slug: "system-design",
  title: "System design (reliability)",
  intro: "SRE system-design rounds care less about drawing boxes and more about how the system fails, how you'd know, and what you'd do. Each answer follows the same shape: requirements, SLOs, design, failure modes, operations. Practise saying each one aloud in 30–40 minutes.",
  items: [
    note("sd01", { level: "Advanced", title: "Monitoring and SLOs for the payments API", tags: ["design", "slo", "monitoring"], sources: [],
      body: [
        { md: "**Prompt:** \"Design the monitoring and alerting for a card-payments API.\"" },
        { md: "**1. Users and journeys.** Merchants' checkout pages call `POST /api/pay`; the critical journey is \"a payment is captured or clearly declined, quickly\".\n\n**2. SLIs and SLOs** (SLIs and SLOs section): availability = share of valid requests that don't fail with a 5xx (4xx are the caller's fault), 99.9% over 30 days; latency = share under 300 ms, 99% over 30 days. Measured at the load balancer, by route and zone.\n\n**3. Alerting** (alerting section): multi-window burn-rate pages (14.4x over 1 h and 5 min; 6x over 6 h and 30 min) and a 1x ticket over 3 days; inhibit payments pages while the ledger itself is down; every alert links a runbook.\n\n**4. Telemetry:** RED metrics with histograms, bucket edges at the SLO threshold; traces through API → fraud → ledger with tail sampling that keeps errors and slow ones; structured logs with trace IDs, card data never logged.\n\n**5. Dependencies:** per-dependency SLIs (ledger, fraud, card network); the card network's status is an input to triage.\n\n**6. Operations:** error-budget policy (freeze features when the budget is spent); a weekly SLO review; dashboards with the SLO on top and deploy annotations." },
        { md: "**Say out loud:** why 4xx don't count, why two windows, and what you'd **not** page on (CPU)." },
      ] }),
    note("sd02", { level: "Advanced", title: "SLOs for a telecom alarm pipeline", tags: ["design", "slo", "queues"], sources: [],
      body: [
        { md: "**Prompt:** \"Network elements send alarms; operators must see critical ones quickly. Design for reliability.\"" },
        { md: "**1. What users care about:** a critical alarm reaches the operator console **on time** and **once**. Freshness and completeness, not HTTP uptime.\n\n**2. SLIs:** freshness = share of critical alarms shown within 30 s of being raised (99.9%); completeness = share of alarms raised that are delivered (compare counts at the edge and the console); plus ingest availability.\n\n**3. Design:** regional collectors → durable queue (partitioned by site) → consumers → de-duplication by alarm ID → store → console. Critical alarms on their own topic and consumer pool (a bulkhead), so a storm of minor alarms can't delay them.\n\n**4. Failure modes:** alarm storms (a fibre cut raises thousands at once): rate-limit minor alarms per site, correlate into one parent alarm; consumer lag (db09, cp08): autoscale on lag, alert on the age of the oldest critical alarm; duplicates after retries: idempotent writes by alarm ID.\n\n**5. Operations:** a synthetic alarm injected every minute from each region, measured end to end: it proves the pipeline works even when the network is quiet." },
      ] }),
    note("sd03", { level: "Advanced", title: "A global status page that stays up", tags: ["design", "status-page", "availability"], sources: [],
      body: [
        { md: "**Prompt:** \"Design a status page for our company that must work when everything else is down.\"" },
        { md: "**1. Requirements:** readable worldwide during our worst outage; updated by the comms lead in under a minute; huge read spikes (everyone refreshes during an outage); writes are rare.\n\n**2. Design:** static pages on a CDN with a separate provider, account and DNS from our main platform; a small admin app (with its own login, not our SSO if SSO might be down) that publishes new static content; short cache times so updates appear within a minute.\n\n**3. Failure modes:** our DNS provider fails: host on a separate domain and provider; our identity provider fails: break-glass accounts for the comms lead; the admin app fails: a documented manual upload path.\n\n**4. Operations:** test publishing during every game day (ch04); automated components can show \"degraded\" from SLO burn, but a human approves public incident text." },
      ] }),
    note("sd04", { level: "Advanced", title: "Disaster recovery for a stateful payments ledger", tags: ["design", "dr", "data"], sources: [],
      body: [
        { md: "**Prompt:** \"We lose the primary region. How does the ledger survive?\"" },
        { md: "**1. Targets first:** agree RTO and RPO with the business (rd13). For a ledger, RPO near zero is usually required: no lost payments.\n\n**2. Options:** synchronous replication to a nearby second region (RPO ≈ 0, write latency up) or asynchronous (low latency, RPO of seconds: lost writes must be reconciled from the card network's records). Many ledgers use synchronous within a region across zones and asynchronous across regions, plus an append-only journal for reconciliation.\n\n**3. Failover:** who decides (a human, with a checklist) and how (promote the replica, move traffic with DNS or the global load balancer, block writes to the old primary so it can't come back and split the data).\n\n**4. Backups** are separate from replication: replication copies a bad delete instantly. Point-in-time backups, in another account, tested by restoring regularly.\n\n**5. Operations:** a failover drill every quarter, measured against RTO; a documented fail-back." },
      ] }),
    note("sd05", { level: "Advanced", title: "A production readiness review", tags: ["design", "prr", "launch"], sources: [],
      body: [
        { md: "**Prompt:** \"A team wants to launch a new service next month. What do you check before SRE supports it?\"" },
        { table: { columns: ["Area", "Questions"], rows: [
          ["SLOs", "Are there SLIs users would recognise, SLO targets, and an error-budget policy the team agreed to?"],
          ["Monitoring", "RED metrics, dashboards, burn-rate alerts routed to the owning team, runbooks for every page?"],
          ["Capacity", "Load-tested to peak plus headroom against the SLO? N+1 by zone? Limits on dependencies?"],
          ["Resilience", "Timeouts, retries at one layer, circuit breakers, graceful degradation, multi-zone?"],
          ["Change", "Canary and automatic rollback? Feature flags? Config validated and rolled out in stages?"],
          ["Data", "Backups tested by restore? RTO/RPO agreed?"],
          ["Security", "Secrets managed, least privilege, no personal data in logs?"],
          ["People", "On-call rotation, escalation path, a game day done before launch?"],
        ] } },
        { md: `Say what happens if the answers are \"no\": launch with a lower SLO, or the team carries the pager until the gaps are closed. The tool basics for each area are in the ${L("/prep/devops", "DevOps workbook")}.` },
      ] }),
  ],
};
