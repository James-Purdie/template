import { BrowserContext, Page } from '@playwright/test';
import { ITestContext, TestMetadata, TestEnvironment, TestPriority } from '../interfaces/ITestContext';
import { v4 as uuidv4 } from 'uuid';

/**
 * Concrete test context implementation
 * Follows Liskov Substitution Principle - can be used anywhere ITestContext is expected
 */
export class TestContext implements ITestContext {
  public readonly context: BrowserContext;
  public readonly page: Page;
  public readonly metadata: TestMetadata;
  public readonly environment: TestEnvironment;

  constructor(
    context: BrowserContext,
    page: Page,
    testName: string,
    environment: TestEnvironment,
    tags: string[] = [],
    priority: TestPriority = TestPriority.MEDIUM
  ) {
    this.context = context;
    this.page = page;
    this.environment = environment;
    this.metadata = {
      testName,
      testId: uuidv4(),
      timestamp: new Date(),
      tags,
      priority
    };
  }

  /**
   * Create a new test context with updated metadata
   */
  public withMetadata(updates: Partial<TestMetadata>): TestContext {
    const newContext = new TestContext(
      this.context,
      this.page,
      this.metadata.testName,
      this.environment,
      this.metadata.tags,
      this.metadata.priority
    );
    
    Object.assign(newContext.metadata, updates);
    return newContext;
  }

  /**
   * Add tags to the test context
   */
  public addTags(...tags: string[]): TestContext {
    const newTags = [...this.metadata.tags, ...tags];
    return this.withMetadata({ tags: newTags });
  }

  /**
   * Set test priority
   */
  public setPriority(priority: TestPriority): TestContext {
    return this.withMetadata({ priority });
  }

  /**
   * Get context information for logging
   */
  public getContextInfo(): string {
    return `Test: ${this.metadata.testName} (${this.metadata.testId}) - Environment: ${this.environment.name}`;
  }

  /**
   * Check if context has specific tag
   */
  public hasTag(tag: string): boolean {
    return this.metadata.tags.includes(tag);
  }

  /**
   * Check if context matches any of the given tags
   */
  public hasAnyTag(tags: string[]): boolean {
    return tags.some(tag => this.hasTag(tag));
  }

  /**
   * Check if context matches all of the given tags
   */
  public hasAllTags(tags: string[]): boolean {
    return tags.every(tag => this.hasTag(tag));
  }
}


