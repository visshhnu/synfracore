// Unit tests for pure functions: no server, no browser, milliseconds to run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lineTotal, orderTotal, countLabel } from './pricing.mjs';

test('lineTotal multiplies price by quantity', () => {
  assert.equal(lineTotal(249, 3), 747);
});

test('orderTotal adds every line', () => {
  assert.equal(orderTotal([{ price: 120, qty: 2 }, { price: 80, qty: 5 }]), 640);
});

test('orderTotal of an empty order is 0', () => {
  assert.equal(orderTotal([]), 0);
});

test('countLabel uses the singular for one product', () => {
  assert.equal(countLabel(1), '1 product');
  assert.equal(countLabel(12), '12 products');
});
