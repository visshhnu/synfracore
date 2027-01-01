// Partial outage: the ledger (a dependency) goes down. What do the health
// endpoints and the metrics say? The practice service runs on 127.0.0.1.
import { test } from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3400";
const post = (path, body) => fetch(BASE + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const status = async (path) => (await fetch(BASE + path)).status;

test("ledger down: liveness stays 200, readiness and payments fail", async () => {
  assert.equal((await post("/api/pay", { amount: 49900, currency: "INR" })).status, 201);
  await post("/admin/ledger", { up: false });
  const live = await status("/healthz"), ready = await status("/readyz");
  const pay = (await post("/api/pay", { amount: 49900, currency: "INR" })).status;
  console.log(`/healthz ${live}, /readyz ${ready}, POST /api/pay ${pay}`);
  assert.equal(live, 200); // restarting the pod would not fix a dependency
  assert.equal(ready, 503); // take it out of the load balancer instead
  assert.equal(pay, 503);
  await post("/admin/ledger", { up: true });
  assert.equal(await status("/readyz"), 200);
});

test("the 503s show up in /metrics by route and code", async () => {
  const text = await (await fetch(BASE + "/metrics")).text();
  const lines = text.split("\n").filter((l) => l.startsWith('http_requests_total{route="/api/pay"'));
  for (const l of lines) console.log(l);
  assert.ok(lines.some((l) => l.includes('code="503"} 1')));
  assert.ok(lines.some((l) => l.includes('code="201"} 1')));
});
