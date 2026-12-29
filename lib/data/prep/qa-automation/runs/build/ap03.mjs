// Status codes: one request per row, the expected code from the contract.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3300';

const cases = [
  ['GET', '/api/health', 200, 'service is up'],
  ['GET', '/api/products', 200, 'list'],
  ['GET', '/api/products?sort=cheapest', 400, 'unknown sort value'],
  ['GET', '/api/products/p99', 404, 'no such product'],
  ['GET', '/api/orders', 401, 'no token'],
  ['DELETE', '/api/orders', 401, 'no token, checked before the method'],
];

for (const [method, path, want, why] of cases) {
  test(`${method} ${path} -> ${want} (${why})`, async () => {
    const res = await fetch(BASE + path, { method });
    assert.equal(res.status, want);
    assert.match(res.headers.get('content-type'), /application\/json/);
  });
}
