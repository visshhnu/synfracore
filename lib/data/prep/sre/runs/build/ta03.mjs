// Toil share and when an automation pays back.
import { test } from "node:test";
import assert from "node:assert/strict";
import { paybackMonths, toilShare } from "./slo-math.mjs";

test("toil share of a 40-hour week", () => {
  const s = toilShare(22, 40);
  console.log(`22 of 40 hours = ${(s * 100).toFixed(0)}% toil`);
  assert.equal(s, 0.55);
});

test("payback of a 30-hour automation that saves 6 hours a month", () => {
  const m = paybackMonths(30, 6);
  console.log(`payback: ${m} months`);
  assert.equal(m, 5);
});
