import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  timeout: 45_000,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4715',
    browserName: 'chromium',
    launchOptions: process.env.SUPPORTCONNECT_BROWSER ? { executablePath: process.env.SUPPORTCONNECT_BROWSER } : undefined,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run start -- --port 4715',
    url: 'http://127.0.0.1:4715',
    timeout: 90_000,
    env: { NEXT_TELEMETRY_DISABLED: '1' },
  },
});
