// Consumer lag: alarms arrive faster than the consumer handles them.
// The runner starts the practice service with CONSUMER_RATE=50 (alarms/s).
import { test } from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3400";
const alarm = (i) => fetch(BASE + "/api/alarms", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ site: `site-${i % 40}`, severity: i % 10 === 0 ? "critical" : "minor" }) });

test("a burst of 500 alarms builds a backlog that drains at the consumer's rate", async () => {
  await Promise.all(Array.from({ length: 500 }, (_, i) => alarm(i)));
  const a = await (await fetch(BASE + "/api/alarms/lag")).json();
  console.log(`right after the burst: produced ${a.produced}, lag > 100: ${a.lag > 100}`);
  assert.equal(a.produced, 500);
  assert.ok(a.lag > 100);
  await new Promise((r) => setTimeout(r, 2_000));
  const b = await (await fetch(BASE + "/api/alarms/lag")).json();
  console.log(`2 s later: lag went down: ${b.lag < a.lag}; consumed grew by about 50 a second: ${b.consumed - a.consumed >= 80}`);
  assert.ok(b.lag < a.lag);
  assert.ok(b.consumed - a.consumed >= 80);
});
