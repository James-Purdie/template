import { defineConfig, devices } from '@playwright/test';
import path from 'path';

/**
 * Playwright configuration following clean architecture principles
 * - Environment-based configuration
 * - Extensible device and browser support
 * - Configurable timeouts and retries
 * - Custom reporter configuration
 */

// Environment configuration
const ENV = process.env.NODE_ENV || 'development';
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const HEADLESS = process.env.HEADLESS !== 'false';
const WORKERS = parseInt(process.env.WORKERS || '1');

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: WORKERS,
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/results.xml' }],
    ['list']
  ],
  
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 30000,
    expect: {
      timeout: 10000,
    },
  },

  projects: [
    // Desktop browsers
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 }
      },
    },
    {
      name: 'firefox',
      use: { 
        ...devices['Desktop Firefox'],
        viewport: { width: 1280, height: 720 }
      },
    },
    {
      name: 'webkit',
      use: { 
        ...devices['Desktop Safari'],
        viewport: { width: 1280, height: 720 }
      },
    },

    // Mobile devices
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },

    // Tablet devices
    {
      name: 'Tablet',
      use: { ...devices['iPad Pro 11 landscape'] },
    },
  ],

  // Global setup and teardown
  globalSetup: require.resolve('./tests/setup/global-setup.ts'),
  globalTeardown: require.resolve('./tests/setup/global-teardown.ts'),

  // Output directories
  outputDir: 'test-results/',
  testResultsDir: 'test-results/',

  // Timeout configuration
  timeout: 60000,
  expect: {
    timeout: 10000,
  },

  // Web server configuration for component testing
  webServer: ENV === 'development' ? {
    command: 'npm run dev',
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  } : undefined,

  // Environment-specific overrides
  ...(ENV === 'production' && {
    use: {
      ...devices['Desktop Chrome'],
      headless: true,
    },
    workers: 1,
  }),

  // Custom configuration loading
  ...loadEnvironmentConfig(ENV),
});

/**
 * Load environment-specific configuration
 */
function loadEnvironmentConfig(environment: string) {
  try {
    const configPath = path.join(__dirname, 'config', `${environment}.config.ts`);
    const config = require(configPath);
    return config.default || config;
  } catch (error) {
    console.warn(`No environment config found for ${environment}`);
    return {};
  }
}


