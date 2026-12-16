import { defineConfig, devices } from '@playwright/test';
import { getServiceOrigin } from './shared/contracts/ports.config';

const FRONTEND_URL = getServiceOrigin('frontend', process.env.TEST_BASE_URL);
const WEB_URL = getServiceOrigin('web', process.env.WEB_BASE_URL);
const SERVER_URL = getServiceOrigin('server', process.env.SERVER_BASE_URL);

export default defineConfig({
  testDir: '.',
  testMatch: ['e2e/**/*.spec.ts', 'src/e2e/**/*.spec.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : undefined,
  reporter: 'html',
  use: {
    baseURL: FRONTEND_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],

  webServer: [
    {
      command: 'npm --prefix ../White-Caves-Server run dev',
      url: `${SERVER_URL}/api/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 120 * 1000,
      env: {
        API_PORT: '5000',
        PORT: '5000',
      },
    },
    {
      command: 'npm run dev -- --port 5173',
      url: FRONTEND_URL,
      reuseExistingServer: !process.env.CI,
      timeout: 120 * 1000,
    },
    {
      command: 'npm --prefix ../White-Caves-Web run dev -- -p 3001',
      url: WEB_URL,
      reuseExistingServer: !process.env.CI,
      timeout: 120 * 1000,
    },
  ],
});
