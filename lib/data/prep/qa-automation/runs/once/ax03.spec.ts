// axe-core through Playwright: scan a page for WCAG A/AA rules.
// Automated checks find only part of the problems; the rest needs a person.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test('products page: what does axe find?', async ({ page }) => {
  await page.goto('/products');
  await expect(page.getByRole('status')).toHaveText('12 products');

  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  for (const v of results.violations) {
    console.log(`${v.id} (${v.impact}): ${v.nodes.length} element(s): ${v.help}`);
    for (const n of v.nodes) console.log(`  at ${n.target.join(' ')}`);
  }
  expect(results.violations.map((v) => v.id)).toEqual(['image-alt']);
});

test('sign-in page: no violations', async ({ page }) => {
  await page.goto('/login');
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(results.violations).toEqual([]);
});
