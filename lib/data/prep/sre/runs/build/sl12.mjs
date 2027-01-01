// Availability of a whole user journey: parts in series and copies in parallel.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parallel, serial } from "./slo-math.mjs";

test("a journey through four 99.9% services in series", () => {
  const a = serial(0.999, 0.999, 0.999, 0.999);
  console.log(`serial: ${(a * 100).toFixed(4)}%`);
  assert.equal(a, 0.996005996);
});

test("two independent 99% copies behind a load balancer", () => {
  const a = parallel(0.99, 2);
  console.log(`parallel x2: ${(a * 100).toFixed(2)}%`);
  assert.equal(a, 0.9999);
});

test("you cannot promise more than your weakest hard dependency", () => {
  const a = serial(0.9999, 0.995); // your service, then a 99.5% vendor API
  console.log(`with a 99.5% dependency: ${(a * 100).toFixed(4)}%`);
  assert.ok(a < 0.995);
});
