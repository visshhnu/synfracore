// Error budget in minutes for common targets and windows.
import { test } from "node:test";
import assert from "node:assert/strict";
import { budgetMinutes } from "./slo-math.mjs";

const rows = [[0.99, 30], [0.995, 30], [0.999, 30], [0.999, 28], [0.9995, 30], [0.9999, 30], [0.99999, 30]];

test("budget minutes per window", () => {
  for (const [slo, days] of rows) console.log(`${(slo * 100).toFixed(3).replace(/0+$/, "").replace(/\.$/, "")}% over ${days} days: ${budgetMinutes(slo, days)} minutes`);
  assert.equal(budgetMinutes(0.999, 30), 43.2);
  assert.equal(budgetMinutes(0.999, 28), 40.32);
  assert.equal(budgetMinutes(0.9999, 30), 4.32);
  assert.equal(budgetMinutes(0.99999, 30), 0.432);
});
