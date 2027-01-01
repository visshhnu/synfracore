// Burn rate and time to exhaustion for a 99.9%, 30-day SLO.
import { test } from "node:test";
import assert from "node:assert/strict";
import { burnRate, hoursToExhaust } from "./slo-math.mjs";

test("1% errors against a 0.1% budget", () => {
  const b = burnRate(0.01, 0.999);
  console.log(`burn rate = 0.01 / 0.001 = ${b}x; a full 30-day budget lasts ${hoursToExhaust(b, 30)} hours`);
  assert.equal(b, 10);
  assert.equal(hoursToExhaust(b, 30), 72);
});

test("the two paging thresholds", () => {
  console.log(`14.4x empties it in ${hoursToExhaust(14.4, 30)} hours; 6x in ${hoursToExhaust(6, 30)} hours; 1x in ${hoursToExhaust(1, 30)} hours`);
  assert.equal(hoursToExhaust(14.4, 30), 50);
  assert.equal(hoursToExhaust(6, 30), 120);
  assert.equal(hoursToExhaust(1, 30), 720);
});
