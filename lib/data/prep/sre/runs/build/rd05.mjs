// Retry amplification: retries at every layer multiply.
import { test } from "node:test";
import assert from "node:assert/strict";
import { retryAmplification } from "./slo-math.mjs";

test("3 retries at each of 3 layers, with the bottom failing", () => {
  for (const layers of [1, 2, 3]) console.log(`${layers} layer(s): ${retryAmplification(3, layers)} attempts per user request`);
  assert.equal(retryAmplification(3, 1), 4);
  assert.equal(retryAmplification(3, 2), 16);
  assert.equal(retryAmplification(3, 3), 64);
});

test("retry at one layer only", () => {
  console.log(`only the edge retries: ${retryAmplification(3, 1)} attempts`);
  assert.equal(retryAmplification(3, 1), 4);
});
