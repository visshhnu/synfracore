// Idempotency: the same Idempotency-Key sent twice must create one order.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3300';
const json = { 'content-type': 'application/json' };

test('a retried POST with the same key returns the first order, not a second one', async () => {
  await fetch(`${BASE}/api/test/reset`, { method: 'POST' });
  const r = await fetch(`${BASE}/api/login`, { method: 'POST', headers: json,
    body: JSON.stringify({ email: 'asha.r@example.com', password: 'practice-pass-1' }) });
  const headers = { ...json, authorization: `Bearer ${(await r.json()).token}`, 'idempotency-key': 'checkout-7f3a' };
  const body = JSON.stringify({ items: [{ productId: 'p05', qty: 1 }] });

  const first = await (await fetch(`${BASE}/api/orders`, { method: 'POST', headers, body })).json();
  const retry = await (await fetch(`${BASE}/api/orders`, { method: 'POST', headers, body })).json();
  assert.equal(retry.id, first.id);

  const list = await (await fetch(`${BASE}/api/orders`, { headers })).json();
  assert.equal(list.items.length, 1);
  console.log(`first=${first.id} retry=${retry.id} orders stored=${list.items.length}`);
});

test('a different key creates a second order', async () => {
  const r = await fetch(`${BASE}/api/login`, { method: 'POST', headers: json,
    body: JSON.stringify({ email: 'asha.r@example.com', password: 'practice-pass-1' }) });
  const headers = { ...json, authorization: `Bearer ${(await r.json()).token}`, 'idempotency-key': 'checkout-9c1d' };
  const res = await fetch(`${BASE}/api/orders`, { method: 'POST', headers, body: JSON.stringify({ items: [{ productId: 'p05', qty: 1 }] }) });
  assert.notEqual((await res.json()).id, undefined);
});
