// API tests with Playwright's request fixture: same runner, same reports
// and same baseURL as the UI tests, no browser started.
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

test('sign in and place an order through the API', async ({ request }) => {
  const login = await request.post('/api/login', { data: { email: 'asha.r@example.com', password: 'practice-pass-1' } });
  expect(login.ok()).toBeTruthy();
  const { token } = await login.json();

  const order = await request.post('/api/orders', {
    headers: { Authorization: `Bearer ${token}` },
    data: { items: [{ productId: 'p04', qty: 2 }] },
  });
  expect(order.ok()).toBeTruthy();
  expect(await order.json()).toMatchObject({ status: 'placed', total: 798 });
});

test('the API refuses an order without a token', async ({ request }) => {
  const res = await request.post('/api/orders', { data: { items: [{ productId: 'p04', qty: 1 }] } });
  expect(res.status()).toBe(401);
});
