// Sign in once, save the browser state (cookies and localStorage), and
// start later tests already signed in. Here the state file is written by
// the first test; in a real suite a setup project writes it (see pw10).
import { test, expect } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';
test.describe.configure({ mode: 'serial' });

test('sign in once and save the state', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('ben.k@example.com');
  await page.getByLabel('Password').fill('practice-pass-2');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/products');
  await page.context().storageState({ path: authFile });
});

test.describe('already signed in', () => {
  test.use({ storageState: authFile });

  test('place an order without visiting the sign-in page', async ({ page }) => {
    await page.goto('/products');
    await page.getByRole('button', { name: 'Add to cart: Gel Pen Set' }).click();
    await page.goto('/cart');
    await page.getByRole('button', { name: 'Place order' }).click();
    await expect(page.getByRole('status')).toContainText('placed. Total ₹249');
  });
});
