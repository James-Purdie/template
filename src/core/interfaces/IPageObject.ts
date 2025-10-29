import { Page, Locator } from '@playwright/test';

/**
 * Page Object interface following Single Responsibility Principle
 * Each page object is responsible for a single page/component
 */
export interface IPageObject {
  /**
   * Page instance
   */
  readonly page: Page;
  
  /**
   * Page URL path
   */
  readonly path: string;
  
  /**
   * Navigate to this page
   */
  navigate(): Promise<void>;
  
  /**
   * Wait for page to be ready
   */
  waitForReady(): Promise<void>;
  
  /**
   * Check if page is currently displayed
   */
  isDisplayed(): Promise<boolean>;
}

/**
 * Base page object interface with common functionality
 */
export interface IBasePageObject extends IPageObject {
  /**
   * Get page title
   */
  getTitle(): Promise<string>;
  
  /**
   * Get page URL
   */
  getUrl(): Promise<string>;
  
  /**
   * Refresh the page
   */
  refresh(): Promise<void>;
  
  /**
   * Go back to previous page
   */
  goBack(): Promise<void>;
  
  /**
   * Wait for specific element to be visible
   */
  waitForElement(selector: string): Promise<Locator>;
  
  /**
   * Check if element exists
   */
  elementExists(selector: string): Promise<boolean>;
}


