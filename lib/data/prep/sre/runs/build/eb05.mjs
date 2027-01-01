// Budget left after this month's incidents, and what the policy says.
import { test } from "node:test";
import assert from "node:assert/strict";
import { budgetRemaining } from "./slo-math.mjs";

const slo = 0.999, total = 3_000_000; // budget: 3000 failed requests
const incidents = [["bad deploy, rolled back", 1_200], ["ledger timeout", 900], ["cert expiry on one region", 1_500]];

test("budget left after each incident", () => {
  let bad = 0;
  for (const [what, n] of incidents) {
    bad += n;
    console.log(`after "${what}": ${bad} failed, budget left ${(budgetRemaining(slo, bad, total) * 100).toFixed(0)}%`);
  }
  assert.equal(budgetRemaining(slo, 2_100, total), 0.3);
  assert.equal(budgetRemaining(slo, 3_600, total), -0.2);
});

test("policy: under 0% left means feature releases stop", () => {
  const left = budgetRemaining(slo, 3_600, total);
  const decision = left < 0 ? "freeze feature releases; reliability work only" : left < 0.25 ? "extra review for risky changes" : "ship normally";
  console.log(`decision: ${decision}`);
  assert.equal(decision, "freeze feature releases; reliability work only");
});
