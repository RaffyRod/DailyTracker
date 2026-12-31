import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:8081',
    trace: 'on-first-retry'
  },
  webServer: {
    command: 'npx expo start --web --port 8081',
    url: 'http://127.0.0.1:8081',
    reuseExistingServer: true,
    timeout: 180000,
    env: {
      EXPO_PUBLIC_TEST: '1'
    }
  },
  projects: [
    {
      name: 'phone',
      use: { ...devices['Pixel 7'], channel: 'chrome', defaultBrowserType: 'chromium' }
    },
    {
      name: 'tablet',
      use: { ...devices['iPad Pro 11'], channel: 'chrome', defaultBrowserType: 'chromium' }
    },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' }
    }
  ]
});
