import { FullConfig } from '@playwright/test';
import { ConfigurationManager } from '../../src/utils/ConfigurationManager';

/**
 * Global teardown for Playwright tests
 * Runs once after all tests complete
 */
async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting global test teardown...');
  
  try {
    const configManager = ConfigurationManager.getInstance();
    console.log(`📋 Environment: ${configManager.getEnvironment()}`);
    
    // Clean up test artifacts if needed
    if (configManager.isEnvironment('development')) {
      console.log('🧹 Cleaning up development artifacts...');
      
      // Add any development-specific cleanup here
      // For example: removing test data, cleaning up databases, etc.
    }
    
    // Generate test summary if needed
    console.log('📊 Test execution completed');
    
    console.log('✅ Global teardown completed successfully');
    
  } catch (error) {
    console.error('❌ Global teardown failed:', error);
    // Don't throw error in teardown to avoid masking test failures
  }
}

export default globalTeardown;
