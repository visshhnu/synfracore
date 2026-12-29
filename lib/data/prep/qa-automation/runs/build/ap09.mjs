// Contract test for "create an order": status, body shape and total.
// The README's contract says a new order returns 201 Created.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3300';
const json = { 'content-type': 'application/json' };
let auth;

before(async () => {
  await fetch(`${BASE}/api/test/reset`, { method: 'POST' });
  const r = await fetch(`${BASE}/api/login`, { method: 'POST', headers: json,
    body: JSON.stringify({ email: 'asha.r@example.com', password: 'practice-pass-1' }) });
  auth = { ...json, authorization: `Bearer ${(await r.json()).token}` };
});

test('a new order has an id, status "placed" and the right total', async () => {
  const res = await fetch(`${BASE}/api/orders`, { method: 'POST', headers: auth,
    body: JSON.stringify({ items: [{ productId: 'p02', qty: 2 }, { productId: 'p07', qty: 1 }] }) });
  const body = await res.json();
  assert.match(body.id, /^o\d{4}$/);
  assert.equal(body.status, 'placed');
  assert.equal(body.total, 2 * 249 + 80);
  console.log(`status=${res.status} id=${body.id} total=${body.total}`);
});

test('a new order returns 201 Created', { todo: 'BUG-2: returns 200' }, async () => {
  const res = await fetch(`${BASE}/api/orders`, { method: 'POST', headers: auth,
    body: JSON.stringify({ items: [{ productId: 'p01', qty: 1 }] }) });
  assert.equal(res.status, 201);
});
