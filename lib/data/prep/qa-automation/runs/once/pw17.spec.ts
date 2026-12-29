// BUG-1 in the browser: the quantity box says max="10", but nothing stops a
// user typing 11, and the server takes it. test.fail() keeps the test in
// the suite: it passes while the bug exists and turns red once it is fixed.
import { test, expect } from '@playwright/test';

test('the cart refuses 11 of one product', async ({ page, request }) => {
  test.fail(true, 'BUG-1: quantity 11 is accepted');
  await request.post('/api/test/reset');

  await page.goto('/login');
  await page.getByLabel('Email').fill('asha.r@example.com');
  await page.getByLabel('Password').fill('practice-pass-1');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('button', { name: 'Add to cart: Blue Notebook' }).click();

  await page.goto('/cart');
  await page.getByLabel('Quantity for Blue Notebook').fill('11');
  await page.getByLabel('Quantity for Blue Notebook').blur();
  await page.getByRole('button', { name: 'Place order' }).click();

  await expect(page.getByRole('status')).toContainText('Could not place the order', { timeout: 2000 });
});
