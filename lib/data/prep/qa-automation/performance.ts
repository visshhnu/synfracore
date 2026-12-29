// QA & Test Automation workbook: performance testing basics with k6, against
// localhost only (never a system you don't own), 30 seconds or less, few VUs.
import type { PrepSection } from "../types";
import { checked, docTask, note, onceTask, qa, S } from "./sources";

export const performance: PrepSection = {
  slug: "performance",
  title: "Performance basics",
  intro: "Enough performance testing to answer interview questions and add a first load test to a pipeline. Both k6 runs were short (under 30 seconds, at most 10 virtual users) against the practice app on the same laptop. **Only ever load-test a system you own or have written permission to test.**",
  items: [
    note("pf01", { level: "Basic", title: "Kinds of performance test", tags: ["performance", "types"],
      body: [
        { table: { columns: ["Type", "Question it answers", "Shape"], rows: [
          ["Load", "Does it meet its targets at the expected traffic?", "Ramp to normal peak, hold"],
          ["Stress", "Where and how does it break?", "Keep increasing past the expected peak"],
          ["Spike", "Does it survive a sudden burst, and recover?", "Jump from low to very high, then back"],
          ["Soak (endurance)", "Does it degrade over hours: leaks, growing queues?", "Normal load for a long time"],
          ["Breakpoint / capacity", "What is the most it can handle?", "Slow steady ramp until targets fail"],
          ["Smoke (performance)", "Does the script work, and is anything obviously slow?", "1–5 users for a short time"],
        ] } },
        { md: "Everything in this workbook is a smoke or small load test on a laptop. Real stress, spike and soak tests run in an environment sized like production, planned with the people who run it." },
      ] }),
    qa("pf02", { level: "Basic", title: "Latency percentiles, throughput and errors", tags: ["performance", "metrics"],
      answer: "- **Latency (response time):** report **percentiles**, not just the average. p95 = 95% of requests were this fast or faster. An average of 200 ms can hide 1 in 20 users waiting 3 seconds.\n- **Throughput:** requests (or iterations) per second the system handled.\n- **Error rate:** share of failed requests. Fast errors make latency look great, so always read the two together.\n- **Saturation:** CPU, memory, connections, queue length on the server, from monitoring, not from the load tool.\n\nA target sounds like \"p95 under 300 ms and errors under 1% at 50 requests per second\". Without a target, a performance test produces numbers, not a result." }),
    qa("pf03", { level: "Basic", title: "k6: what it is and how to install it", tags: ["performance", "k6"], volatile: true, sources: [S.k6Install, S.k6Releases],
      v: checked("Read on 2026-12-29: the k6 install page (for Windows: winget, an MSI, or a binary from GitHub releases) and the k6 releases page (v2.4.0, 2026-11-12, deprecates the built-in InfluxDB and Prometheus remote-write outputs ahead of v3). This workbook ran the v2.4.0 Windows binary from GitHub releases."),
      answer: "**Grafana k6** is an open-source load-testing tool: you write the test in JavaScript, and a single Go binary runs it with many **virtual users (VUs)**, each looping over your `default` function. Plain HTTP requests, no browser, so one laptop can simulate many users of an API.\n\nInstall the binary from the official page: `winget install k6 --source winget` or the MSI on Windows, or a zip from GitHub releases; the same page covers macOS and Linux. This workbook used **k6 v2.4.0** (released 12 November 2026); v2.4.0 deprecates the built-in InfluxDB and Prometheus remote-write outputs ahead of k6 v3, so check the release notes before relying on an output." }),
    onceTask("pf04", { level: "Intermediate", title: "A first load test with pass/fail thresholds", tags: ["performance", "k6", "thresholds"],
      task: "Run 5 virtual users for 15 seconds against the games filter, check every response, and fail the run if more than 1% of requests fail, p95 is over 200 ms, p99 is over 400 ms, or fewer than 99% of checks pass." }),
    qa("pf05", { level: "Intermediate", title: "Thresholds turn a load test into a gate", tags: ["performance", "thresholds", "ci"], volatile: true, sources: [S.k6Thresholds],
      v: checked("Read on Grafana k6 docs (thresholds) on 2026-12-29: thresholds such as `http_req_failed: ['rate<0.01']` and `http_req_duration: ['p(95)<200']`; when a threshold fails, k6 exits with a non-zero code."),
      answer: "**Checks** test each response (status 200, the body has 4 games) and are counted, but a failing check doesn't fail the run. **Thresholds** are the pass/fail rules on the whole run: `http_req_failed: ['rate<0.01']`, `http_req_duration: ['p(95)<200']`, `checks: ['rate>0.99']`. If any threshold fails, k6 **exits with a non-zero code**, which fails the CI step. That is what makes a load test a quality gate instead of a report someone has to read.\n\nPut thresholds on tagged requests too (pf06) so a slow login can't hide behind fast product requests." }),
    onceTask("pf06", { level: "Intermediate", title: "Ramp up, hold, ramp down, with per-endpoint thresholds", tags: ["performance", "k6", "stages"],
      task: "Ramp from 0 to 10 virtual users over 8 seconds, hold 10 seconds, ramp down over 5. Each iteration signs in and lists products; give each request a name tag and its own p95 threshold." }),
    note("pf07", { level: "Basic", title: "Why laptop numbers are not production numbers", tags: ["performance", "caveats"],
      body: [
        { md: "pf04 shows p95 under 5 ms. That number says almost nothing about a real deployment:" },
        { md: "- **Same machine:** k6 and the app shared one laptop's CPU, with no network between them. Real users have real networks, TLS, proxies and distance.\n- **Toy data:** 12 products in memory. Real systems have databases, caches, other services and millions of rows.\n- **Tiny load, short run:** 5–10 users for 15–23 seconds cannot show leaks, queue growth or what happens at the limits.\n- **The load generator matters:** a busy laptop slows the *test tool*, which then reports the app as slow." },
        { md: "So the honest use of a laptop run is: the script works, the thresholds are wired to the exit code, and nothing is absurdly slow. Real targets are tested in an environment sized and configured like production, with monitoring on the servers, and agreed with the team that runs it." },
      ] }),
    docTask("pf08", { level: "Intermediate", title: "The same test in Locust (Python)", tags: ["performance", "locust"], volatile: true, sources: [S.locust],
      task: "Write pf04's load test in Locust for a team that works in Python.",
      codeLabel: "locustfile.py", lang: "python",
      code: "# pip install locust\nfrom locust import HttpUser, between, task\n\n\nclass Shopper(HttpUser):\n    wait_time = between(0.5, 1)\n\n    @task\n    def games(self):\n        with self.client.get(\"/api/products?category=games\", catch_response=True) as r:\n            if r.status_code != 200 or r.json()[\"total\"] != 4:\n                r.failure(\"unexpected games list\")\n\n# Headless, against the practice app on localhost only:\n#   locust --headless --users 5 --spawn-rate 1 -H http://127.0.0.1:3300",
      expected: "Locust starts 5 users, one per second, each requesting the games list with a short wait, and prints request counts, failures and response-time percentiles. Stop it with Ctrl+C or a run-time limit (check the flag on the Locust docs).",
      needs: "Locust 2.48 (not installed for this workbook; k6 ran instead)", docs: "the Locust quickstart page",
      after: [{ md: "Unlike k6 thresholds, a plain Locust run doesn't fail on slow responses by itself: you add that logic (for example in an event hook) if you use it as a CI gate. `catch_response` and the run-time flag were not checked on that date (needs verification)." }] }),
    qa("pf09", { level: "Intermediate", title: "k6 v2: what changed from v1", tags: ["performance", "k6", "upgrade"], volatile: true, sources: [S.k6v2, S.k6Options],
      v: checked("Read on the k6 v2.0.0 release notes (GitHub) on 2026-12-29: removed `k6 pause`, `resume`, `scale` and `status` and the externally-controlled executor; `k6 login` became `k6 cloud login`; `--no-summary` became `--summary-mode=disabled`; `--summary-mode=legacy` removed; `options.ext.loadimpact` became `options.cloud`; the REST API is off unless `--address` is set. The options reference lists `--vus`/`-u`, `--duration`/`-d` and `--stage`/`-s`."),
      answer: "Older k6 tutorials and scripts may use things v2 removed or renamed (read 29 December 2026):\n\n- `k6 pause`, `resume`, `scale`, `status` and the externally-controlled executor are gone.\n- `k6 login` is now `k6 cloud login`; `options.ext.loadimpact` is now `options.cloud`.\n- `--no-summary` is now `--summary-mode=disabled`, and the legacy summary mode was removed.\n- The local REST API is off unless you pass `--address`.\n\nThe basics in this section (`vus`, `duration`, `stages`, checks, thresholds) work the same. When you inherit a k6 script, run it with the pinned version first and read the warnings." }),
    qa("pf10", { level: "Basic", title: "Load testing safely and legally", tags: ["performance", "safety"],
      answer: "A load test is indistinguishable from an attack to the system receiving it.\n\n- Test only systems **you own or have written permission** to test, and tell the people who run them when you will.\n- Never point a load test at a third party (a payment provider, a public website, a shared API) from your scripts: their terms almost always forbid it, and it can be illegal.\n- Start small (the smoke shape), increase in steps, and have a way to stop at once.\n- Use test environments with synthetic data; a production test needs a plan, a time window and the operations team watching.\n\nEvery script in this workbook reads its target from `BASE_URL` and defaults to `127.0.0.1`." }),
  ],
};
