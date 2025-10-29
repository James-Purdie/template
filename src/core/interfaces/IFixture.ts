import { ITestContext } from './ITestContext';

/**
 * Fixture interface following Dependency Inversion Principle
 * High-level modules depend on abstractions, not concrete implementations
 */
export interface IFixture<T = any> {
  /**
   * Fixture identifier
   */
  readonly id: string;
  
  /**
   * Fixture name
   */
  readonly name: string;
  
  /**
   * Fixture type
   */
  readonly type: FixtureType;
  
  /**
   * Setup the fixture
   */
  setup(context: ITestContext): Promise<T>;
  
  /**
   * Teardown the fixture
   */
  teardown(context: ITestContext, data: T): Promise<void>;
  
  /**
   * Check if fixture is available
   */
  isAvailable(context: ITestContext): Promise<boolean>;
  
  /**
   * Get fixture metadata
   */
  getMetadata(): FixtureMetadata;
}

/**
 * Fixture type enumeration
 */
export enum FixtureType {
  DATA = 'data',
  AUTH = 'auth',
  ENVIRONMENT = 'environment',
  MOCK = 'mock',
  DATABASE = 'database',
  API = 'api',
  CUSTOM = 'custom'
}

/**
 * Fixture metadata interface
 */
export interface FixtureMetadata {
  readonly version: string;
  readonly description: string;
  readonly tags: string[];
  readonly dependencies: string[];
  readonly lifecycle: FixtureLifecycle;
}

/**
 * Fixture lifecycle interface
 */
export interface FixtureLifecycle {
  readonly scope: 'test' | 'class' | 'module' | 'session';
  readonly autoCleanup: boolean;
  readonly cleanupOrder: number;
}

/**
 * Fixture factory interface for creating fixtures dynamically
 */
export interface IFixtureFactory {
  /**
   * Create a fixture instance
   */
  createFixture<T>(type: string, config: any): IFixture<T>;
  
  /**
   * Register a fixture type
   */
  registerFixture(type: string, factory: () => IFixture<any>): void;
  
  /**
   * Get available fixture types
   */
  getAvailableTypes(): string[];
}


