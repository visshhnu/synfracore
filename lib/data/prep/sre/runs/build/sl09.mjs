// Latency SLI: percentiles, not the mean.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mean, percentile } from "./slo-math.mjs";

// 20 response times in ms: 18 fast ones and 2 slow ones.
const ms = [42, 45, 47, 48, 50, 51, 52, 53, 55, 56, 58, 60, 61, 63, 65, 68, 70, 72, 950, 1800];

test("the mean hides the slow tail", () => {
  console.log(`mean = ${mean(ms)} ms`);
  console.log(`p50 = ${percentile(ms, 50)} ms, p90 = ${percentile(ms, 90)} ms, p95 = ${percentile(ms, 95)} ms, p99 = ${percentile(ms, 99)} ms`);
  assert.equal(mean(ms), 188.3);
  assert.equal(percentile(ms, 50), 56);
  assert.equal(percentile(ms, 95), 950);
  assert.equal(percentile(ms, 99), 1800);
});

test("a latency SLI as a ratio: share of requests under 300 ms", () => {
  const under = ms.filter((x) => x < 300).length;
  console.log(`${under} of ${ms.length} under 300 ms = ${(under / ms.length) * 100}%`);
  assert.equal(under / ms.length, 0.9);
});
