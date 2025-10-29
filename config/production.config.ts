/**
 * Production environment configuration
 * Overrides default configuration for production environment
 */
export default {
  // Production-specific settings
  baseUrl: process.env.PRODUCTION_BASE_URL || 'https://app.example.com',
  apiUrl: process.env.PRODUCTION_API_URL || 'https://api.example.com',
  
  // Production timeouts (shorter for performance)
  timeout: 30000,
  actionTimeout: 10000,
  navigationTimeout: 30000,
  
  // Production features
  headless: true,
  workers: 4,
  retries: 2,
  
  // Production debugging (minimal)
  trace: 'off',
  video: 'off',
  screenshots: 'only-on-failure',
  
  // Production logging
  logLevel: 'error',
  verbose: false,
  
  // Production data
  testData: {
    cleanupAfterTest: true,
    useRealDatabase: true,
    mockExternalServices: false
  },
  
  // Production browser settings
  browser: {
    slowMo: 0,
    devtools: false,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  },
  
  // Production security
  security: {
    ignoreHttpsErrors: false,
    extraHttpHeaders: {
      'X-Test-Environment': 'production'
    }
  }
};
