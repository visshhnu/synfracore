// Test isolation: every test starts from the same known state, so tests
// pass in any order and alone.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3300';
const json = { 'content-type': 'application/json' };

async function signIn() {
  const r = await fetch(`${BASE}/api/login`, { method: 'POST', headers: json,
    body: JSON.stringify({ email: 'asha.r@example.com', password: 'practice-pass-1' }) });
  return { ...json, authorization: `Bearer ${(await r.json()).token}` };
}
const stockOf = async (id) => (await (await fetch(`${BASE}/api/products/${id}`)).json()).stock;

beforeEach(async () => {
  await fetch(`${BASE}/api/test/reset`, { method: 'POST' }); // known state: seed data, no orders
});

test('buying 3 Desk Lamps leaves 5 of 8', async () => {
  const auth = await signIn();
  await fetch(`${BASE}/api/orders`, { method: 'POST', headers: auth, body: JSON.stringify({ items: [{ productId: 'p03', qty: 3 }] }) });
  assert.equal(await stockOf('p03'), 5);
});

test('the next test still sees 8 Desk Lamps and no orders', async () => {
  const auth = await signIn();
  assert.equal(await stockOf('p03'), 8);
  const orders = await (await fetch(`${BASE}/api/orders`, { headers: auth })).json();
  assert.equal(orders.items.length, 0);
});
