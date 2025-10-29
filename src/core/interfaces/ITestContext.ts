import { BrowserContext, Page } from '@playwright/test';

/**
 * Core test context interface following Interface Segregation Principle
 * Provides minimal, focused interface for test execution context
 */
export interface ITestContext {
  /**
   * Current browser context
   */
  readonly context: BrowserContext;
  
  /**
   * Current page instance
   */
  readonly page: Page;
  
  /**
   * Test metadata and configuration
   */
  readonly metadata: TestMetadata;
  
  /**
   * Test environment configuration
   */
  readonly environment: TestEnvironment;
}

/**
 * Test metadata interface
 */
export interface TestMetadata {
  readonly testName: string;
  readonly testId: string;
  readonly timestamp: Date;
  readonly tags: string[];
  readonly priority: TestPriority;
}

/**
 * Test priority enumeration
 */
export enum TestPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

/**
 * Test environment interface
 */
export interface TestEnvironment {
  readonly name: string;
  readonly baseUrl: string;
  readonly apiUrl: string;
  readonly timeout: number;
  readonly retries: number;
  readonly headless: boolean;
}


