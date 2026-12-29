// The flaky flag: /products?flaky=1&seed=N delays the list by a fixed
// amount per seed (0 or 900 ms). The same seeds give the same result on
// every machine, so the flake is reproducible.
import { test, expect } from '@playwright/test';

test('flaky: a fixed sleep, then one read (10 seeded runs)', async ({ page }) => {
  const lines: string[] = [];
  for (let seed = 1; seed <= 10; seed++) {
    await page.goto(`/products?flaky=1&seed=${seed}`);
    await page.waitForTimeout(500); // the classic mistake: guess how long to wait
    const text = await page.locator('#count').textContent();
    lines.push(`seed ${seed}: ${text === '12 products' ? 'pass' : `FAIL (read "${text}")`}`);
  }
  console.log(lines.join('\n'));
});

test('fixed: wait for the condition, not for time (same 10 seeds)', async ({ page }) => {
  for (let seed = 1; seed <= 10; seed++) {
    await page.goto(`/products?flaky=1&seed=${seed}`);
    await expect(page.getByRole('status')).toHaveText('12 products');
  }
});
