// Little's law and utilisation for the alarm pipeline.
import { test } from "node:test";
import assert from "node:assert/strict";
import { littlesLaw, serversFor, utilisation } from "./slo-math.mjs";

test("items in the system = arrival rate x time in the system", () => {
  const inFlight = littlesLaw(400, 0.25); // 400 requests/s, 250 ms each
  console.log(`400 req/s x 0.25 s = ${inFlight} requests in flight`);
  assert.equal(inFlight, 100);
});

test("utilisation of the alarm consumers", () => {
  const u = utilisation(1_200, 0.004, 6); // 1,200 alarms/s, 4 ms each, 6 consumers
  console.log(`utilisation = 1200 x 0.004 / 6 = ${u}`);
  assert.equal(u, 0.8);
});

test("consumers needed to stay at or under 60%", () => {
  const n = serversFor(1_200, 0.004, 0.6);
  console.log(`consumers for <= 60%: ${n}`);
  assert.equal(n, 8);
});
