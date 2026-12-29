// Network mocking: replace the API's answer to test states that are hard
// to create for real (an empty catalogue, a server error).
import { test, expect } from '@playwright/test';

test('empty catalogue', async ({ page }) => {
  await page.route('**/api/products?*', async (route) => {
    await route.fulfill({ json: { items: [], total: 0 } });
  });
  await page.goto('/products');
  await expect(page.getByRole('status')).toHaveText('0 products');
  await expect(page.getByRole('listitem')).toHaveCount(0);
});

test('the API fails with 500', async ({ page }) => {
  await page.route('**/api/products?*', async (route) => {
    await route.fulfill({ status: 500, json: { error: 'internal error' } });
  });
  await page.goto('/products');
  await expect(page.getByRole('status')).toHaveText('Could not load products. Try again.');
});

test('change one field of the real answer', async ({ page }) => {
  await page.route('**/api/products?*', async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    json.items = json.items.slice(0, 1);
    json.total = 1;
    await route.fulfill({ response, json });
  });
  await page.goto('/products');
  await expect(page.getByRole('status')).toHaveText('1 product');
  await expect(page.getByRole('heading', { name: 'Blue Notebook' })).toBeVisible();
});
