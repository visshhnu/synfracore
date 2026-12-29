// Web-first assertions: expect(...) retries until the page matches (up to
// 5 seconds by default), so there is no sleep anywhere in this test.
import { test, expect } from '@playwright/test';

test('filter and sort update the list', async ({ page }) => {
  await page.goto('/products');
  const count = page.getByRole('status');
  const names = page.getByRole('listitem').getByRole('heading');

  await expect(count).toHaveText('12 products');

  await page.getByLabel('Category').selectOption('games');
  await expect(count).toHaveText('4 products');

  await page.getByLabel('Sort by').selectOption('price_desc');
  await expect(names).toHaveText(['Chess Set', 'Jigsaw 500', 'Card Game', 'Puzzle Cube']);

  await page.getByLabel('Search').fill('cube');
  await expect(names).toHaveText(['Puzzle Cube']);
  await expect(count).toHaveText('1 product');
});
