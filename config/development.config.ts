/**
 * Development environment configuration
 * Overrides default configuration for development environment
 */
export default {
  // Development-specific settings
  baseUrl: 'http://localhost:3000',
  apiUrl: 'http://localhost:3000/api',
  
  // Development timeouts (longer for debugging)
  timeout: 60000,
  actionTimeout: 15000,
  navigationTimeout: 45000,
  
  // Development features
  headless: false,
  workers: 1,
  retries: 0,
  
  // Enhanced debugging
  trace: 'on',
  video: 'on',
  screenshots: 'on',
  
  // Development logging
  logLevel: 'debug',
  verbose: true,
  
  // Development data
  testData: {
    cleanupAfterTest: true,
    useRealDatabase: false,
    mockExternalServices: true
  },
  
  // Development browser settings
  browser: {
    slowMo: 1000,
    devtools: true,
    args: ['--disable-web-security', '--disable-features=VizDisplayCompositor']
  }
};
