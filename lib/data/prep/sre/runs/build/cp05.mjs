// A simple growth forecast and the headroom it leaves.
import { test } from "node:test";
import assert from "node:assert/strict";
import { compound, round } from "./slo-math.mjs";

test("peak traffic in 6 months at 8% growth a month", () => {
  const peak = compound(2_000, 0.08, 6); // today's peak: 2,000 req/s
  console.log(`peak in 6 months: ${Math.round(peak)} req/s`);
  assert.equal(Math.round(peak), 3174);
});

test("headroom against a tested capacity of 4,000 req/s", () => {
  const headroom = round(1 - compound(2_000, 0.08, 6) / 4_000, 4);
  console.log(`headroom left: ${(headroom * 100).toFixed(1)}%`);
  assert.equal(headroom, 0.2066);
});
