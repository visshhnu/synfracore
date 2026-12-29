// A first Playwright test: sign in through the UI, then check where we land.
import { test, expect } from '@playwright/test';

test('a shopper signs in and lands on the product list', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('asha.r@example.com');
  await page.getByLabel('Password').fill('practice-pass-1');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/\/products$/);
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
});

test('a wrong password shows an error and stays on the sign-in page', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('asha.r@example.com');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByRole('alert')).toHaveText('wrong email or password');
  await expect(page).toHaveURL(/\/login$/);
});
