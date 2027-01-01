// SRE workbook: chaos engineering. Two runs against the fault proxy and the
// practice service on 127.0.0.1 (chaos records ch05, ch06). Litmus and Chaos
// Mesh are reviewed against their docs, not executed.
import type { PrepSection } from "../types";
import { S, chaosTask, docTask, note, qa } from "./sources";

const LOCAL = "Everything here runs on your own laptop against 127.0.0.1. Never run a fault injection against a system you don't own or without the owner's agreement.";

export const chaos: PrepSection = {
  slug: "chaos",
  title: "Chaos engineering",
  intro: `Chaos engineering is running small, controlled experiments to find weaknesses before an outage finds them. The two runs here inject an outage with a local fault proxy in front of the practice service on 127.0.0.1. ${LOCAL}`,
  items: [
    qa("ch01", { level: "Basic", title: "What chaos engineering is", tags: ["chaos", "basics"], sources: [],
      answer: "An **experiment**, not random breakage:\n\n1. Define **steady state** with a metric users care about (the payments SLI).\n2. Form a **hypothesis:** \"if one ledger replica dies, the SLI stays above 99.9%\".\n3. **Inject** a realistic fault in a small, controlled scope.\n4. **Observe:** did steady state hold?\n5. **Learn:** fix what broke, or gain confidence.\n\nStart in a test environment (or, as here, on a laptop), and move to production only with a small blast radius, a stop button and the owners' agreement." }),
    note("ch02", { level: "Intermediate", title: "An experiment template", tags: ["chaos", "template"], sources: [],
      body: [
        { code: { label: "Chaos experiment plan", lang: "text", code: "Name:          ledger outage, 10 s, in front of the payments API\nEnvironment:   laptop (127.0.0.1) -> later: staging\nSteady state:  payment success rate >= 99.9%; p95 < 250 ms\nHypothesis:    users who arrive after recovery succeed; total requests to the\n               service stay under 2x normal during the outage\nFault:         fault proxy returns 503 for 10 s\nBlast radius:  practice service only; one client\nStop if:       success rate < 90% for 30 s, or anything outside the scope changes\nRollback:      stop the proxy (traffic goes straight to the service)\nObservers:     the person running it + the owner\nResult:        (ch05: hypothesis failed: 170 requests, 10 users failed)" } },
        { md: "Write the **stop condition** and the **rollback** before you start, not during." },
      ] }),
    qa("ch03", { level: "Intermediate", title: "Blast radius and safety", tags: ["chaos", "safety", "blast-radius"], sources: [],
      answer: "- **Start small:** one instance, one pod, a small share of traffic, a short duration.\n- **Automatic stop:** abort when the SLI falls below a set line.\n- **Time it:** business hours, people watching, not during a release or a sale.\n- **Tell people:** on-call and the owning team know it's running, so a page isn't treated as a real incident.\n- **Grow slowly:** staging → one production cell → one zone, only after each step passes.\n- **Never** against systems you don't own or without the owner's agreement. This workbook runs every fault on 127.0.0.1." }),
    qa("ch04", { level: "Intermediate", title: "Game days", tags: ["chaos", "game-days"], sources: [],
      answer: "A **game day** is a planned session where the team practises a failure together: drain a zone, kill the database primary, expire a test certificate, lose the paging tool.\n\nIt tests people and process, not just software: do alerts fire, is the runbook right, does the failover work, does anyone know how to run it, do communications work?\n\nRun it like an incident (IC, scribe, timeline), then write a short review with action items. Rotate who leads, so knowledge spreads across the team." }),
    chaosTask("ch05", { level: "Advanced", title: "A retry storm, on purpose", tags: ["chaos", "retries", "overload"], sources: [S.bookCascading],
      why: "Shows, with real numbers, how retries at two layers multiply a 10-second outage into a flood, and that users who arrive during it still fail.",
      task: "Put the fault proxy in front of the practice service with an outage from simulated second 0 to 10. Send 20 users, one per second, through two layers (checkout → gateway) that each retry 3 times at once, with no backoff. Count failed users and requests that reached the service.",
      after: [{ md: `Ten users arrived during the outage and all ten failed, each costing 16 attempts (4 × 4): 160 of the 170 requests came during the 10 seconds when the service could do nothing with them. ${LOCAL}` }] }),
    chaosTask("ch06", { level: "Advanced", title: "The fix: one retry layer, backoff with jitter, a circuit breaker", tags: ["chaos", "retries", "circuit-breaker"], sources: [S.bookCascading],
      why: "Same outage, same users: the same number of users succeed, but the service gets a tenth of the requests, and users caught by the outage get a fast answer instead of 16 attempts' worth of waiting. That spare capacity is what lets a real dependency recover.",
      task: "Repeat ch05 with retries at the edge only (up to 3), exponential backoff with full jitter (seeded), and a circuit breaker that opens after 5 failures in a row and probes again after 4 s.",
      after: [{ md: `Requests to the service fell from 170 to 16, and during the outage from 160 to 6. Users who hit an open breaker failed fast instead of waiting. ${LOCAL}` }] }),
    docTask("ch07", { level: "Advanced", title: "A pod-delete experiment with Litmus", tags: ["chaos", "litmus", "kubernetes"], sources: [S.litmus], volatile: true,
      task: "Write a Litmus ChaosEngine that deletes pods of the practice payments deployment in a test namespace for 30 seconds, one every 10 seconds, without `--force`.",
      lang: "yaml", codeLabel: "chaosengine.yaml (reviewed, not executed)",
      code: "apiVersion: litmuschaos.io/v1alpha1\nkind: ChaosEngine\nmetadata:\n  name: payments-pod-delete\n  namespace: practice-test\nspec:\n  appinfo:\n    appns: practice-test\n    applabel: app=payments\n    appkind: deployment\n  engineState: active\n  chaosServiceAccount: pod-delete-sa\n  experiments:\n    - name: pod-delete\n      spec:\n        components:\n          env:\n            - name: TOTAL_CHAOS_DURATION\n              value: \"30\"\n            - name: CHAOS_INTERVAL\n              value: \"10\"\n            - name: FORCE\n              value: \"false\"",
      expected: "Pods of the payments deployment are deleted one at a time and recreated by the Deployment; with 3+ replicas, a PodDisruptionBudget and correct readiness probes, the SLI should not move. Set `engineState: stop` to stop it.",
      needs: "a test Kubernetes cluster with Litmus installed (Helm), the pod-delete experiment and its service account", docs: "the LitmusChaos docs (3.33.0) and the pod-delete ChaosEngine sample in the litmuschaos chaos-charts repository",
      after: [{ md: "Litmus 3.x is installed with Helm and run from its control plane (ChaosCenter); older guides that apply an operator YAML from a fixed URL may be out of date. Use a throwaway test cluster you own." }] }),
    docTask("ch08", { level: "Advanced", title: "Network delay with Chaos Mesh", tags: ["chaos", "chaos-mesh", "kubernetes"], sources: [S.chaosMesh, S.awsFis], volatile: true,
      task: "Write a Chaos Mesh NetworkChaos that adds 200 ms of delay (with 50 ms jitter) to one pod of the practice ledger in a test namespace.",
      lang: "yaml", codeLabel: "network-delay.yaml (reviewed, not executed)",
      code: "apiVersion: chaos-mesh.org/v1alpha1\nkind: NetworkChaos\nmetadata:\n  name: ledger-delay\n  namespace: practice-test\nspec:\n  action: delay\n  mode: one\n  selector:\n    namespaces:\n      - practice-test\n    labelSelectors:\n      app: ledger\n  delay:\n    latency: \"200ms\"\n    jitter: \"50ms\"\n    correlation: \"0\"",
      expected: "Calls to that ledger pod take about 200 ms longer. With timeouts set from the latency budget (rd01) and hedged or retried reads, payments stay within the SLO; without them, the p99 of payments jumps. Delete the object to stop the fault.",
      needs: "a test Kubernetes cluster with Chaos Mesh 2.8 installed", docs: "the Chaos Mesh docs (2.8.11), simulate network faults (NetworkChaos delay fields: action, mode, selector, delay.latency, jitter, correlation)",
      after: [{ md: "Cloud providers offer managed fault injection too. On AWS it is now called **AWS Fault Injection Service**: it was renamed from Fault Injection Simulator on 15 November 2023 (AWS FIS document history, read 2 January 2027). Many older articles still use the old name." }] }),
  ],
};
