// Keyboard check: a user who cannot use a mouse must reach every control,
// in a sensible order, and see where the focus is.
import { test, expect } from '@playwright/test';

test('Tab moves through the sign-in page in reading order', async ({ page }) => {
  await page.goto('/login');
  const order: string[] = [];
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      return `${el.tagName.toLowerCase()}: ${el.id || el.textContent?.trim()}`;
    }));
  }
  console.log(order.join('\n'));
  expect(order).toEqual(['a: Products', 'a: Cart (0)', 'a: Sign in', 'input: email', 'input: password', 'button: Sign in']);
});

test('Enter in the password box submits the form', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('asha.r@example.com');
  await page.getByLabel('Password').fill('practice-pass-1');
  await page.getByLabel('Password').press('Enter');
  await expect(page).toHaveURL(/\/products$/);
});
