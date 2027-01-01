// Request-based error budget: count failures, not minutes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { budgetRequests } from "./slo-math.mjs";

test("99.9% of 2,592,000 requests a month", () => {
  const n = budgetRequests(0.999, 2_592_000);
  console.log(`allowed failures: ${n}`);
  assert.equal(n, 2592);
});

test("the same SLO at 10x the traffic allows 10x the failures", () => {
  const n = budgetRequests(0.999, 25_920_000);
  console.log(`allowed failures at 25,920,000 requests: ${n}`);
  assert.equal(n, 25920);
});
