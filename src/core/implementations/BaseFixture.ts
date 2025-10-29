import { ITestContext } from '../interfaces/ITestContext';
import { IFixture, FixtureType, FixtureMetadata, FixtureLifecycle } from '../interfaces/IFixture';

/**
 * Base fixture implementation following Template Method pattern
 * Provides common fixture functionality that can be extended
 */
export abstract class BaseFixture<T = any> implements IFixture<T> {
  public abstract readonly id: string;
  public abstract readonly name: string;
  public abstract readonly type: FixtureType;

  constructor() {
    // Ensure unique ID generation
    if (!this.id) {
      this.id = this.generateId();
    }
  }

  /**
   * Setup the fixture - main template method
   */
  public async setup(context: ITestContext): Promise<T> {
    try {
      // Pre-setup validation
      if (!(await this.isAvailable(context))) {
        throw new Error(`Fixture ${this.name} is not available in current context`);
      }

      // Pre-setup preparation
      await this.preSetup(context);

      // Perform the actual setup
      const data = await this.performSetup(context);

      // Post-setup validation
      await this.postSetup(context, data);

      this.logFixture('Fixture setup completed', { fixture: this.name, data });
      return data;
    } catch (error) {
      this.logFixture('Fixture setup failed', { fixture: this.name, error: error.message });
      throw error;
    }
  }

  /**
   * Teardown the fixture
   */
  public async teardown(context: ITestContext, data: T): Promise<void> {
    try {
      // Pre-teardown preparation
      await this.preTeardown(context, data);

      // Perform the actual teardown
      await this.performTeardown(context, data);

      // Post-teardown cleanup
      await this.postTeardown(context, data);

      this.logFixture('Fixture teardown completed', { fixture: this.name });
    } catch (error) {
      this.logFixture('Fixture teardown failed', { fixture: this.name, error: error.message });
      throw error;
    }
  }

  /**
   * Check if fixture is available - must be implemented by subclasses
   */
  public abstract isAvailable(context: ITestContext): Promise<boolean>;

  /**
   * Get fixture metadata
   */
  public getMetadata(): FixtureMetadata {
    return {
      version: '1.0.0',
      description: `Base fixture: ${this.name}`,
      tags: [this.type, 'fixture'],
      dependencies: [],
      lifecycle: this.getLifecycle()
    };
  }

  /**
   * Get fixture lifecycle configuration
   */
  protected getLifecycle(): FixtureLifecycle {
    return {
      scope: 'test',
      autoCleanup: true,
      cleanupOrder: 0
    };
  }

  /**
   * Pre-setup hook
   */
  protected async preSetup(context: ITestContext): Promise<void> {
    // Override in subclasses if needed
  }

  /**
   * Perform the actual setup - must be implemented by subclasses
   */
  protected abstract performSetup(context: ITestContext): Promise<T>;

  /**
   * Post-setup hook
   */
  protected async postSetup(context: ITestContext, data: T): Promise<void> {
    // Override in subclasses if needed
  }

  /**
   * Pre-teardown hook
   */
  protected async preTeardown(context: ITestContext, data: T): Promise<void> {
    // Override in subclasses if needed
  }

  /**
   * Perform the actual teardown - must be implemented by subclasses
   */
  protected abstract performTeardown(context: ITestContext, data: T): Promise<void>;

  /**
   * Post-teardown hook
   */
  protected async postTeardown(context: ITestContext, data: T): Promise<void> {
    // Override in subclasses if needed
  }

  /**
   * Generate unique fixture ID
   */
  private generateId(): string {
    return `${this.constructor.name}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Log fixture operations
   */
  protected logFixture(message: string, data?: any): void {
    const logMessage = `[Fixture: ${this.name}] ${message}`;
    if (data) {
      console.log(logMessage, data);
    } else {
      console.log(logMessage);
    }
  }

  /**
   * Validate fixture data
   */
  protected validateData(data: T): boolean {
    return data !== null && data !== undefined;
  }

  /**
   * Get fixture status
   */
  public getStatus(): { id: string; name: string; type: FixtureType; available: boolean } {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      available: false // Will be updated when context is available
    };
  }

  /**
   * Clone fixture with new ID
   */
  public clone(): BaseFixture<T> {
    const cloned = Object.create(Object.getPrototypeOf(this));
    Object.assign(cloned, this);
    cloned.id = this.generateId();
    return cloned;
  }
}


