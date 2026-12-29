// Page objects: each page's locators and actions live in one class, so a
// changed label is fixed in one place, and the test reads like the journey.
import { test, expect, type Locator, type Page } from '@playwright/test';

class LoginPage {
  constructor(private readonly page: Page) {}
  async signIn(email: string, password: string) {
    await this.page.goto('/login');
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Sign in' }).click();
    await this.page.waitForURL('**/products');
  }
}

class ProductsPage {
  readonly count: Locator;
  constructor(private readonly page: Page) {
    this.count = page.getByRole('status');
  }
  async filterBy(category: string) { await this.page.getByLabel('Category').selectOption(category); }
  async add(name: string) { await this.page.getByRole('button', { name: `Add to cart: ${name}` }).click(); }
}

class CartPage {
  readonly total: Locator;
  readonly result: Locator;
  constructor(private readonly page: Page) {
    this.total = page.getByText(/^Total:/);
    this.result = page.getByRole('status');
  }
  async open() { await this.page.goto('/cart'); }
  async setQuantity(name: string, qty: number) {
    const box = this.page.getByLabel(`Quantity for ${name}`);
    await box.fill(String(qty));
    await box.blur(); // the cart saves on "change"
  }
  async placeOrder() { await this.page.getByRole('button', { name: 'Place order' }).click(); }
}

test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

test('buy two puzzle cubes', async ({ page }) => {
  const login = new LoginPage(page), products = new ProductsPage(page), cart = new CartPage(page);

  await login.signIn('asha.r@example.com', 'practice-pass-1');
  await products.filterBy('games');
  await expect(products.count).toHaveText('4 products');
  await products.add('Puzzle Cube');

  await cart.open();
  await cart.setQuantity('Puzzle Cube', 2);
  await expect(cart.total).toHaveText('Total: ₹598');
  await cart.placeOrder();
  await expect(cart.result).toHaveText('Order o0001 placed. Total ₹598');
});
