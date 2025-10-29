import { Page, Locator, expect } from '@playwright/test';
import { IBasePageObject } from '../interfaces/IPageObject';

/**
 * Base page object implementation following Template Method pattern
 * Provides common functionality that can be extended by specific page objects
 */
export abstract class BasePageObject implements IBasePageObject {
  public readonly page: Page;
  public abstract readonly path: string;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to this page
   */
  public async navigate(): Promise<void> {
    await this.page.goto(this.path);
    await this.waitForReady();
  }

  /**
   * Wait for page to be ready - must be implemented by subclasses
   */
  public abstract waitForReady(): Promise<void>;

  /**
   * Check if page is currently displayed - must be implemented by subclasses
   */
  public abstract isDisplayed(): Promise<boolean>;

  /**
   * Get page title
   */
  public async getTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Get page URL
   */
  public async getUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Refresh the page
   */
  public async refresh(): Promise<void> {
    await this.page.reload();
    await this.waitForReady();
  }

  /**
   * Go back to previous page
   */
  public async goBack(): Promise<void> {
    await this.page.goBack();
    await this.waitForReady();
  }

  /**
   * Wait for specific element to be visible
   */
  public async waitForElement(selector: string): Promise<Locator> {
    const element = this.page.locator(selector);
    await element.waitFor({ state: 'visible' });
    return element;
  }

  /**
   * Check if element exists
   */
  public async elementExists(selector: string): Promise<boolean> {
    const element = this.page.locator(selector);
    return await element.count() > 0;
  }

  /**
   * Wait for element to be hidden
   */
  public async waitForElementHidden(selector: string): Promise<void> {
    const element = this.page.locator(selector);
    await element.waitFor({ state: 'hidden' });
  }

  /**
   * Click on element
   */
  public async clickElement(selector: string): Promise<void> {
    const element = await this.waitForElement(selector);
    await element.click();
  }

  /**
   * Fill input field
   */
  public async fillInput(selector: string, value: string): Promise<void> {
    const element = await this.waitForElement(selector);
    await element.fill(value);
  }

  /**
   * Get element text
   */
  public async getElementText(selector: string): Promise<string> {
    const element = await this.waitForElement(selector);
    return await element.textContent() || '';
  }

  /**
   * Check if element is visible
   */
  public async isElementVisible(selector: string): Promise<boolean> {
    const element = this.page.locator(selector);
    return await element.isVisible();
  }

  /**
   * Wait for navigation to complete
   */
  public async waitForNavigation(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Take screenshot
   */
  public async takeScreenshot(name?: string): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotName = name ? `${name}-${timestamp}` : `screenshot-${timestamp}`;
    return await this.page.screenshot({ path: `screenshots/${screenshotName}.png` });
  }

  /**
   * Wait for specific URL
   */
  public async waitForUrl(url: string): Promise<void> {
    await this.page.waitForURL(url);
  }

  /**
   * Wait for specific URL pattern
   */
  public async waitForUrlPattern(pattern: RegExp): Promise<void> {
    await this.page.waitForURL(pattern);
  }
}


