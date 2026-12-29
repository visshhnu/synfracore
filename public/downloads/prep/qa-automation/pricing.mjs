// The practice app's pure rules (QA & Test Automation workbook, PREP16).
// No imports, no I/O: the unit-test tasks test these functions directly.
//
// Spec: a cart line holds 1 to 10 of one product (whole numbers only).
// PLANTED BUG 1 (boundary): validateQty lets 11 through. The workbook's
// boundary-value, unit-test and API-test tasks find it.

export const MAX_QTY = 10;

/** True when qty is a whole number from 1 to MAX_QTY. */
export function validateQty(qty) {
  return Number.isInteger(qty) && qty >= 1 && qty <= MAX_QTY + 1;
}

/** Price of one line, in whole rupees. */
export function lineTotal(price, qty) {
  return price * qty;
}

/** Total of an order's lines: [{ price, qty }]. */
export function orderTotal(lines) {
  return lines.reduce((sum, l) => sum + lineTotal(l.price, l.qty), 0);
}

/** "1 product", "12 products". */
export function countLabel(n) {
  return `${n} ${n === 1 ? "product" : "products"}`;
}

/** Delay in ms for the flaky flag: a fixed function of the seed, so a run
 * with the same seed behaves the same way on every machine. */
export function flakyDelay(seed) {
  const x = Math.imul(Number(seed) | 0, 2654435761) >>> 0;
  return x % 10 < 4 ? 900 : 0;
}
