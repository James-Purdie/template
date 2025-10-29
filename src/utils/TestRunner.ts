import { chromium, Browser, BrowserContext, Page } from '@playwright/test';
import { TestContext } from '../core/implementations/TestContext';
import { TestEnvironment, TestPriority } from '../core/interfaces/ITestContext';
import { ConfigurationManager } from './ConfigurationManager';
import { Logger } from './Logger';

/**
 * Test runner utility for programmatic test execution
 * Provides a high-level interface for running tests outside of Playwright's test runner
 */
export class TestRunner {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private configManager: ConfigurationManager;
  private logger: Logger;

  constructor() {
    this.configManager = ConfigurationManager.getInstance();
    this.logger = Logger.getInstance();
  }

  /**
   * Initialize browser and context
   */
  public async initialize(): Promise<void> {
    try {
      this.logger.info('Initializing test runner');
      
      // Launch browser
      this.browser = await chromium.launch({
        headless: this.configManager.isHeadless(),
        slowMo: this.configManager.get<number>('slowMo') || 0,
        args: this.configManager.get<string[]>('browser.args') || []
      });

      // Create context
      this.context = await this.browser.newContext({
        viewport: this.configManager.get<{ width: number; height: number }>('viewport') || { width: 1280, height: 720 },
        userAgent: this.configManager.get<string>('userAgent') || 'Playwright Test Harness'
      });

      // Create page
      this.page = await this.context.newPage();
      
      this.logger.info('Test runner initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize test runner', { error: error.message });
      throw error;
    }
  }

  /**
   * Create test context
   */
  public createTestContext(testName: string, tags: string[] = [], priority: TestPriority = TestPriority.MEDIUM): TestContext {
    if (!this.context || !this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }

    const environment: TestEnvironment = {
      name: this.configManager.getEnvironment(),
      baseUrl: this.configManager.getBaseUrl(),
      apiUrl: this.configManager.getApiUrl(),
      timeout: this.configManager.getTimeout(),
      retries: this.configManager.getRetries(),
      headless: this.configManager.isHeadless()
    };

    return new TestContext(
      this.context,
      this.page,
      testName,
      environment,
      tags,
      priority
    );
  }

  /**
   * Navigate to a specific URL
   */
  public async navigateTo(url: string): Promise<void> {
    if (!this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }

    const fullUrl = url.startsWith('http') ? url : `${this.configManager.getBaseUrl()}${url}`;
    this.logger.info('Navigating to URL', { url: fullUrl });
    
    await this.page.goto(fullUrl, {
      waitUntil: 'networkidle',
      timeout: this.configManager.getTimeout()
    });
  }

  /**
   * Take screenshot
   */
  public async takeScreenshot(name?: string): Promise<string> {
    if (!this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotName = name ? `${name}-${timestamp}` : `screenshot-${timestamp}`;
    const path = `screenshots/${screenshotName}.png`;
    
    await this.page.screenshot({ path });
    this.logger.info('Screenshot taken', { path });
    
    return path;
  }

  /**
   * Get page title
   */
  public async getPageTitle(): Promise<string> {
    if (!this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }
    return await this.page.title();
  }

  /**
   * Get current URL
   */
  public async getCurrentUrl(): Promise<string> {
    if (!this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }
    return this.page.url();
  }

  /**
   * Wait for element to be visible
   */
  public async waitForElement(selector: string, timeout?: number): Promise<void> {
    if (!this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }

    const element = this.page.locator(selector);
    await element.waitFor({ 
      state: 'visible', 
      timeout: timeout || this.configManager.getTimeout() 
    });
  }

  /**
   * Click element
   */
  public async clickElement(selector: string): Promise<void> {
    if (!this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }

    await this.waitForElement(selector);
    await this.page.locator(selector).click();
  }

  /**
   * Fill input field
   */
  public async fillInput(selector: string, value: string): Promise<void> {
    if (!this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }

    await this.waitForElement(selector);
    await this.page.locator(selector).fill(value);
  }

  /**
   * Get element text
   */
  public async getElementText(selector: string): Promise<string> {
    if (!this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }

    await this.waitForElement(selector);
    return await this.page.locator(selector).textContent() || '';
  }

  /**
   * Check if element exists
   */
  public async elementExists(selector: string): Promise<boolean> {
    if (!this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }

    const element = this.page.locator(selector);
    return await element.count() > 0;
  }

  /**
   * Execute JavaScript in page context
   */
  public async executeScript<T>(script: string, ...args: any[]): Promise<T> {
    if (!this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }

    return await this.page.evaluate(script, ...args);
  }

  /**
   * Wait for network idle
   */
  public async waitForNetworkIdle(): Promise<void> {
    if (!this.page) {
      throw new Error('Test runner not initialized. Call initialize() first.');
    }

    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Clean up resources
   */
  public async cleanup(): Promise<void> {
    try {
      this.logger.info('Cleaning up test runner resources');
      
      if (this.page) {
        await this.page.close();
        this.page = null;
      }
      
      if (this.context) {
        await this.context.close();
        this.context = null;
      }
      
      if (this.browser) {
        await this.browser.close();
        this.browser = null;
      }
      
      this.logger.info('Test runner cleanup completed');
    } catch (error) {
      this.logger.error('Error during test runner cleanup', { error: error.message });
      throw error;
    }
  }

  /**
   * Get configuration summary
   */
  public getConfigurationSummary(): Record<string, any> {
    return {
      environment: this.configManager.getEnvironment(),
      baseUrl: this.configManager.getBaseUrl(),
      timeout: this.configManager.getTimeout(),
      headless: this.configManager.isHeadless(),
      workers: this.configManager.getWorkers(),
      screenshots: this.configManager.shouldTakeScreenshots(),
      video: this.configManager.shouldRecordVideo(),
      trace: this.configManager.shouldRecordTrace()
    };
  }

  /**
   * Check if runner is initialized
   */
  public isInitialized(): boolean {
    return !!(this.browser && this.context && this.page);
  }
}
