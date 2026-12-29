# The practice app (SynfraCore QA & Test Automation workbook)

A tiny shop to practise testing on: a sign-in page, 12 products you can
filter, sort and search, a cart, and a JSON API. It runs on your own laptop
with Node.js 22 or newer and **no dependencies**. All data is synthetic and
kept in memory; it resets when you restart the app.

    node server.mjs              # http://127.0.0.1:3300 (PORT=… to change)

It listens on 127.0.0.1 only. Never deploy it anywhere: it has a test-only
reset endpoint and fake passwords on purpose.

## Files

| File | What it is |
|---|---|
| server.mjs | The app: pages and the JSON API (no dependencies) |
| pricing.mjs | The shop's pure rules: quantity limit, totals, labels |
| playwright.config.ts | Playwright config: starts the app for you |
| package.json | Pinned test tools for the workbook's tasks (`npm install`) |
| qa-ci-workflow.yml | A practice GitHub Actions workflow (not run by the workbook) |

`npm install` installs the pinned @playwright/test, @axe-core/playwright and
Vitest; then `npx playwright install chromium` downloads the browser once.
The Python tasks need `pip install pytest httpx jsonschema selenium`.

## Test users

| Email | Password |
|---|---|
| asha.r@example.com | practice-pass-1 |
| ben.k@example.com | practice-pass-2 |

## Pages

- `/login`: Email, Password, "Sign in". Errors appear in an alert.
- `/products`: Category, Sort by and Search fields; a status line such as
  "12 products"; one card per product with an "Add to cart" button.
- `/cart`: a quantity box per line, Remove, the total, "Place order".

## API contract

Products: `{ id: "p01"…"p12", name, category: "stationery" | "home" | "games", price, stock }`
(prices in whole rupees).

| Request | Success | Errors |
|---|---|---|
| `GET /api/health` | 200 `{ status: "ok" }` | |
| `POST /api/login` `{ email, password }` | 200 `{ token, user }` | 400 missing field; 401 wrong email or password |
| `GET /api/products?category=&sort=&q=` | 200 `{ items, total }` | 400 sort not one of name, price_asc, price_desc |
| `GET /api/products/:id` | 200 product | 404 |
| `GET /api/orders` with `Authorization: Bearer <token>` | 200 `{ items }`, your own orders only | 401 |
| `POST /api/orders` `{ items: [{ productId, qty }] }`, optional `Idempotency-Key` header | **201** `{ id, status: "placed", total, items }` | 401; 400 bad items or qty; 404 unknown product; 409 not enough stock |
| `POST /api/test/reset` | 204, data back to the start | |

Rules: each order line holds **1 to 10** of one product (whole numbers).
The same `Idempotency-Key` sent again returns the first order instead of a
new one. Authentication is checked before anything else on `/api/orders`.

## Planted on purpose

- **BUG-1:** somewhere in the quantity rule.
- **BUG-2:** somewhere in the order API's success response.
- **Flaky mode:** `/products?flaky=1&seed=N` draws the list late for some
  seeds. Same seed, same behaviour, every time.
- **Accessibility:** one page fails an automated accessibility rule.

The workbook's tasks find each one. Try first, then read them.
