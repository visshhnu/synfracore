// Traces: record one for this test (the config records them only on the
// first retry). Open it with: npx playwright show-trace <file>.zip
import { test, expect } from '@playwright/test';

test.use({ trace: 'on' });

test('sign in, with a trace', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('asha.r@example.com');
  await page.getByLabel('Password').fill('practice-pass-1');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
});
