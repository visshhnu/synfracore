// Where 14.4x, 6x and 1x come from.
import { test } from "node:test";
import assert from "node:assert/strict";
import { burnThreshold, detectionMinutes } from "./slo-math.mjs";

test("burn rate that spends a share of a 30-day budget in a window", () => {
  const rows = [["page (fast)", 0.02, 1], ["page (slow)", 0.05, 6], ["ticket", 0.1, 72]];
  for (const [kind, spent, hours] of rows) console.log(`${kind}: ${spent * 100}% of the budget in ${hours}h -> ${burnThreshold(spent, 30, hours)}x`);
  assert.equal(burnThreshold(0.02, 30, 1), 14.4);
  assert.equal(burnThreshold(0.05, 30, 6), 6);
  assert.equal(burnThreshold(0.1, 30, 72), 1);
});

test("a 28-day window changes the numbers", () => {
  const b = burnThreshold(0.02, 28, 1);
  console.log(`28 days, 2% in 1h -> ${b}x`);
  assert.equal(b, 13.44);
});

test("how long a steady burn takes to trip the fast-burn page", () => {
  for (const burn of [1000, 100, 20]) console.log(`${burn}x burn: the 1h window crosses 14.4x after ${detectionMinutes(14.4, burn, 1)} minutes`);
  assert.equal(detectionMinutes(14.4, 1000, 1), 0.864); // a full outage (100% errors at a 0.1% budget)
  assert.equal(detectionMinutes(14.4, 20, 1), 43.2); // 2% errors
});
