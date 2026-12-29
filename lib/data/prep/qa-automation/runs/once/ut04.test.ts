// Vitest on the same pure functions: table tests with it.each, and
// it.fails for the known bug (it passes only while the bug is there).
import { describe, it, expect } from 'vitest';
import { validateQty, orderTotal } from './pricing.mjs';

describe('validateQty', () => {
  it.each([
    [1, true],
    [10, true],
    [0, false],
    [2.5, false],
    [-1, false],
  ])('validateQty(%s) is %s', (qty, ok) => {
    expect(validateQty(qty)).toBe(ok);
  });

  it.fails('rejects 11 (BUG-1)', () => {
    expect(validateQty(11)).toBe(false);
  });
});

describe('orderTotal', () => {
  it('adds the lines', () => {
    expect(orderTotal([{ price: 299, qty: 2 }, { price: 80, qty: 1 }])).toBe(678);
  });
});
