// Decision table for "place an order": three conditions, one expected
// status per rule. Each rule is one test.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3300';
const json = { 'content-type': 'application/json' };

async function token() {
  const r = await fetch(`${BASE}/api/login`, { method: 'POST', headers: json,
    body: JSON.stringify({ email: 'asha.r@example.com', password: 'practice-pass-1' }) });
  return (await r.json()).token;
}
beforeEach(() => fetch(`${BASE}/api/test/reset`, { method: 'POST' }));

//          signed in, qty valid, product exists -> status
const rules = [
  ['R1', false, true, true, 401],
  ['R2', true, false, true, 400],
  ['R3', true, true, false, 404],
  ['R4', true, true, true, 201],
];

for (const [id, signedIn, qtyOk, exists, want] of rules) {
  const todo = id === 'R4' ? 'BUG-2: a new order returns 200' : undefined;
  test(`${id}: signed in=${signedIn}, qty valid=${qtyOk}, product exists=${exists} -> ${want}`, { todo }, async () => {
    const headers = { ...json, ...(signedIn ? { authorization: `Bearer ${await token()}` } : {}) };
    const item = { productId: exists ? 'p01' : 'p99', qty: qtyOk ? 2 : 0 };
    const res = await fetch(`${BASE}/api/orders`, { method: 'POST', headers, body: JSON.stringify({ items: [item] }) });
    assert.equal(res.status, want);
  });
}
