// The practice GitHub Actions workflow shown in ci04 and shipped as
// public/downloads/prep/qa-automation/qa-ci-workflow.yml (the test checks they
// are identical). A practice file only: it is NOT in this repository's
// .github/workflows and was never run. Reviewed against GitHub's docs and the
// actions' own pages on 2026-12-29.
export const CI_WORKFLOW_YML = `# Practice file from the SynfraCore QA & Test Automation workbook.
# To try it, copy it into YOUR OWN repository as .github/workflows/tests.yml,
# next to the practice app files, a committed package-lock.json, the
# Playwright tests in tests/ and the Node.js API tests in api-tests/.
# Reviewed against GitHub's docs on 2026-12-29; not executed for the workbook.
name: tests

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  api-and-unit:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - name: Unit tests
        run: npx vitest run
      - name: Start the practice app
        run: |
          node server.mjs &
          for i in $(seq 1 30); do curl -sf http://127.0.0.1:3300/api/health && break; sleep 1; done
      - name: API tests
        run: node --test api-tests/*.test.mjs

  e2e:
    needs: api-and-unit
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - name: Playwright tests (the config starts the app)
        run: npx playwright test
        env:
          CI: true
      - uses: actions/upload-artifact@v7
        if: \${{ !cancelled() }}
        with:
          name: playwright-results
          path: |
            blob-report/
            test-results/
          retention-days: 7
`;
