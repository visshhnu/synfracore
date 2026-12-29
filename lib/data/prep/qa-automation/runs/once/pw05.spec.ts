// Locators: find elements the way a user does (role, label, name), and
// narrow a list to one card with filter({ has }).
import { test, expect } from '@playwright/test';

test('add one product from its card', async ({ page }) => {
  await page.goto('/products');

  const card = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Desk Lamp' }) });
  await expect(card).toContainText('₹1499');

  await card.getByRole('button', { name: 'Add to cart: Desk Lamp' }).click();
  await expect(page.getByRole('link', { name: 'Cart (1)' })).toBeVisible();
});

test('form fields are found by their labels', async ({ page }) => {
  await page.goto('/products');
  await expect(page.getByLabel('Category')).toHaveValue('');
  await expect(page.getByLabel('Sort by')).toHaveValue('name');
  await expect(page.getByLabel('Search')).toBeEmpty();
});
