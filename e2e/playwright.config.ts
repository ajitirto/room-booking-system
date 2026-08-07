import { defineConfig, devices } from '@playwright/test'

/**
 * E2E configuration for Room Booking System.
 *
 * Runs against the full-stack Docker Compose environment:
 *   - Frontend: http://localhost:5173 (nginx)
 *   - Backend API: http://localhost:5000 (ASP.NET Core)
 *
 * Start the stack with `docker compose up -d` before running these tests.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['html', { open: 'never' }], ['list']],
  timeout: 30_000,
  expect: { timeout: 10_000 },

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // NOTE: uncomment to also run against Firefox/WebKit when installed
    // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],

  // Use all files in tests/ by default.
  // grep can be used to filter, e.g. `npx playwright test --grep "@admin"`
})
