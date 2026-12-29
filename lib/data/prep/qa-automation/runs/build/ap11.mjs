// Auth tokens: sign in, use the token, and check the failure paths.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3300';
const json = { 'content-type': 'application/json' };
const login = (email, password) => fetch(`${BASE}/api/login`, { method: 'POST', headers: json, body: JSON.stringify({ email, password }) });

test('right password -> 200 and a token', async () => {
  const res = await login('ben.k@example.com', 'practice-pass-2');
  assert.equal(res.status, 200);
  assert.ok((await res.json()).token);
});

test('wrong password -> 401, and the message does not say which field was wrong', async () => {
  const res = await login('ben.k@example.com', 'nope');
  assert.equal(res.status, 401);
  assert.equal((await res.json()).error, 'wrong email or password');
});

test('missing password -> 400', async () => {
  const res = await fetch(`${BASE}/api/login`, { method: 'POST', headers: json, body: JSON.stringify({ email: 'ben.k@example.com' }) });
  assert.equal(res.status, 400);
});

test('a made-up token -> 401', async () => {
  const res = await fetch(`${BASE}/api/orders`, { headers: { authorization: 'Bearer tok-made-up' } });
  assert.equal(res.status, 401);
});

test('a user sees only their own orders', async () => {
  await fetch(`${BASE}/api/test/reset`, { method: 'POST' });
  const a = (await (await login('asha.r@example.com', 'practice-pass-1')).json()).token;
  const b = (await (await login('ben.k@example.com', 'practice-pass-2')).json()).token;
  await fetch(`${BASE}/api/orders`, { method: 'POST', headers: { ...json, authorization: `Bearer ${a}` }, body: JSON.stringify({ items: [{ productId: 'p01', qty: 1 }] }) });
  const mine = await (await fetch(`${BASE}/api/orders`, { headers: { authorization: `Bearer ${b}` } })).json();
  assert.deepEqual(mine.items, []);
});
