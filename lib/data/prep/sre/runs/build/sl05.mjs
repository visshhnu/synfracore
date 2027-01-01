// Availability SLI from request counts: good / valid, per window.
import { test } from "node:test";
import assert from "node:assert/strict";
import { availability } from "./slo-math.mjs";

// One day of the payments API, from /metrics (synthetic numbers).
const day = { total: 1_200_000, fiveXX: 840, fourXX: 9_600 };

test("4xx are the caller's fault: they count as valid and good", () => {
  const good = day.total - day.fiveXX;
  const a = availability(good, day.total);
  console.log(`availability = ${good} / ${day.total} = ${(a * 100).toFixed(3)}%`);
  assert.equal(a, 0.9993);
});

test("counting 4xx as bad would page the team for users' typos", () => {
  const a = availability(day.total - day.fiveXX - day.fourXX, day.total);
  console.log(`with 4xx counted as bad: ${(a * 100).toFixed(3)}%`);
  assert.equal(a, 0.9913);
});

test("health checks are not user traffic: leave them out of the SLI", () => {
  const probes = 86_400; // one probe a second, all 200
  const a = availability(day.total - day.fiveXX + probes, day.total + probes);
  console.log(`with health checks mixed in: ${(a * 100).toFixed(3)}% (looks better than users saw)`);
  assert.ok(a > 0.9993);
});
