// Negative tests: every way an order request can be wrong, and the code
// the contract promises for it.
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

const bad = [
  ['body is not JSON', '{not json', 400],
  ['items missing', '{}', 400],
  ['items empty', '{"items":[]}', 400],
  ['qty 0', '{"items":[{"productId":"p01","qty":0}]}', 400],
  ['qty 2.5', '{"items":[{"productId":"p01","qty":2.5}]}', 400],
  ['qty as text', '{"items":[{"productId":"p01","qty":"2"}]}', 400],
  ['unknown product', '{"items":[{"productId":"p99","qty":1}]}', 404],
  ['more than in stock', '{"items":[{"productId":"p08","qty":6}]}', 409],
];

for (const [why, body, want] of bad) {
  test(`${why} -> ${want}`, async () => {
    const res = await fetch(`${BASE}/api/orders`, { method: 'POST', headers: auth, body });
    assert.equal(res.status, want);
    assert.ok((await res.json()).error, 'an error message is returned');
  });
}
