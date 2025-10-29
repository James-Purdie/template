import { chromium, FullConfig } from '@playwright/test';
import { ConfigurationManager } from '../../src/utils/ConfigurationManager';

/**
 * Global setup for Playwright tests
 * Runs once before all tests start
 */
async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting global test setup...');
  
  try {
    // Initialize configuration
    const configManager = ConfigurationManager.getInstance();
    console.log(`📋 Environment: ${configManager.getEnvironment()}`);
    console.log(`🌐 Base URL: ${configManager.getBaseUrl()}`);
    
    // Validate configuration
    const validationErrors = configManager.validate();
    if (validationErrors.length > 0) {
      console.error('❌ Configuration validation failed:');
      validationErrors.forEach(error => console.error(`   - ${error}`));
      throw new Error('Configuration validation failed');
    }
    
    // Create test data directory if it doesn't exist
    const fs = require('fs');
    const path = require('path');
    
    const testDataDir = path.join(process.cwd(), 'test-data');
    if (!fs.existsSync(testDataDir)) {
      fs.mkdirSync(testDataDir, { recursive: true });
      console.log('📁 Created test data directory');
    }
    
    // Create screenshots directory
    const screenshotsDir = path.join(process.cwd(), 'screenshots');
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
      console.log('📸 Created screenshots directory');
    }
    
    // Create test results directory
    const testResultsDir = path.join(process.cwd(), 'test-results');
    if (!fs.existsSync(testResultsDir)) {
      fs.mkdirSync(testResultsDir, { recursive: true });
      console.log('📊 Created test results directory');
    }
    
    // Check if application is accessible (optional)
    if (configManager.isEnvironment('development')) {
      console.log('🔍 Checking application accessibility...');
      try {
        const browser = await chromium.launch();
        const context = await browser.newContext();
        const page = await context.newPage();
        
        await page.goto(configManager.getBaseUrl(), { 
          timeout: 10000,
          waitUntil: 'domcontentloaded'
        });
        
        const title = await page.title();
        console.log(`✅ Application accessible - Title: ${title}`);
        
        await browser.close();
      } catch (error) {
        console.warn('⚠️  Application accessibility check failed:', error.message);
        console.log('   Continuing with tests...');
      }
    }
    
    console.log('✅ Global setup completed successfully');
    
  } catch (error) {
    console.error('❌ Global setup failed:', error);
    throw error;
  }
}

export default globalSetup;


