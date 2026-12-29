// Playwright config for the practice app (QA & Test Automation workbook).
// Put it next to server.mjs, with your tests in ./tests. `npx playwright test`
// starts the app itself (webServer) and stops it when the run ends.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results', // traces, screenshots and videos go here
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? 'blob' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:3300',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'node server.mjs',
    url: 'http://127.0.0.1:3300/api/health',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
