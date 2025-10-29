import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

/**
 * Configuration manager following Singleton pattern
 * Provides centralized access to environment and test configuration
 */
export class ConfigurationManager {
  private static instance: ConfigurationManager;
  private config: Map<string, any> = new Map();
  private environment: string;

  private constructor() {
    this.environment = process.env.NODE_ENV || 'development';
    this.loadConfiguration();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): ConfigurationManager {
    if (!ConfigurationManager.instance) {
      ConfigurationManager.instance = new ConfigurationManager();
    }
    return ConfigurationManager.instance;
  }

  /**
   * Get configuration value
   */
  public get<T>(key: string, defaultValue?: T): T {
    return this.config.get(key) ?? defaultValue;
  }

  /**
   * Set configuration value
   */
  public set<T>(key: string, value: T): void {
    this.config.set(key, value);
  }

  /**
   * Get environment name
   */
  public getEnvironment(): string {
    return this.environment;
  }

  /**
   * Check if current environment matches
   */
  public isEnvironment(env: string): boolean {
    return this.environment === env;
  }

  /**
   * Get base URL for current environment
   */
  public getBaseUrl(): string {
    return this.get<string>('baseUrl') || 'http://localhost:3000';
  }

  /**
   * Get API URL for current environment
   */
  public getApiUrl(): string {
    return this.get<string>('apiUrl') || 'http://localhost:3000/api';
  }

  /**
   * Get timeout configuration
   */
  public getTimeout(): number {
    return this.get<number>('timeout') || 30000;
  }

  /**
   * Get retry configuration
   */
  public getRetries(): number {
    return this.get<number>('retries') || 0;
  }

  /**
   * Get headless configuration
   */
  public isHeadless(): boolean {
    return this.get<boolean>('headless') ?? true;
  }

  /**
   * Get workers configuration
   */
  public getWorkers(): number {
    return this.get<number>('workers') || 1;
  }

  /**
   * Get screenshot configuration
   */
  public shouldTakeScreenshots(): boolean {
    return this.get<boolean>('screenshots') ?? true;
  }

  /**
   * Get video configuration
   */
  public shouldRecordVideo(): boolean {
    return this.get<boolean>('video') ?? false;
  }

  /**
   * Get trace configuration
   */
  public shouldRecordTrace(): boolean {
    return this.get<boolean>('trace') ?? false;
  }

  /**
   * Load configuration from multiple sources
   */
  private loadConfiguration(): void {
    // Load .env file
    this.loadEnvironmentFile();
    
    // Load environment-specific config
    this.loadEnvironmentConfig();
    
    // Load default config
    this.loadDefaultConfig();
    
    // Override with environment variables
    this.loadEnvironmentVariables();
  }

  /**
   * Load .env file
   */
  private loadEnvironmentFile(): void {
    const envPath = path.resolve(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath });
    }
  }

  /**
   * Load environment-specific configuration
   */
  private loadEnvironmentConfig(): void {
    try {
      const configPath = path.resolve(process.cwd(), 'config', `${this.environment}.config.ts`);
      if (fs.existsSync(configPath)) {
        const config = require(configPath);
        const configData = config.default || config;
        Object.entries(configData).forEach(([key, value]) => {
          this.config.set(key, value);
        });
      }
    } catch (error) {
      console.warn(`Failed to load environment config for ${this.environment}:`, error);
    }
  }

  /**
   * Load default configuration
   */
  private loadDefaultConfig(): void {
    const defaultConfig = {
      baseUrl: 'http://localhost:3000',
      apiUrl: 'http://localhost:3000/api',
      timeout: 30000,
      retries: 0,
      headless: true,
      workers: 1,
      screenshots: true,
      video: false,
      trace: false,
      viewport: { width: 1280, height: 720 },
      userAgent: 'Playwright Test Harness'
    };

    Object.entries(defaultConfig).forEach(([key, value]) => {
      if (!this.config.has(key)) {
        this.config.set(key, value);
      }
    });
  }

  /**
   * Load configuration from environment variables
   */
  private loadEnvironmentVariables(): void {
    const envMappings = {
      BASE_URL: 'baseUrl',
      API_URL: 'apiUrl',
      TIMEOUT: 'timeout',
      RETRIES: 'retries',
      HEADLESS: 'headless',
      WORKERS: 'workers',
      SCREENSHOTS: 'screenshots',
      VIDEO: 'video',
      TRACE: 'trace'
    };

    Object.entries(envMappings).forEach(([envKey, configKey]) => {
      const envValue = process.env[envKey];
      if (envValue !== undefined) {
        let value: any = envValue;
        
        // Convert string values to appropriate types
        if (envValue === 'true' || envValue === 'false') {
          value = envValue === 'true';
        } else if (!isNaN(Number(envValue))) {
          value = Number(envValue);
        }
        
        this.config.set(configKey, value);
      }
    });
  }

  /**
   * Get all configuration as object
   */
  public getAllConfig(): Record<string, any> {
    const result: Record<string, any> = {};
    this.config.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }

  /**
   * Reset configuration to defaults
   */
  public reset(): void {
    this.config.clear();
    this.loadConfiguration();
  }

  /**
   * Validate configuration
   */
  public validate(): string[] {
    const errors: string[] = [];
    
    if (!this.getBaseUrl()) {
      errors.push('Base URL is required');
    }
    
    if (this.getTimeout() <= 0) {
      errors.push('Timeout must be greater than 0');
    }
    
    if (this.getRetries() < 0) {
      errors.push('Retries must be non-negative');
    }
    
    if (this.getWorkers() <= 0) {
      errors.push('Workers must be greater than 0');
    }
    
    return errors;
  }
}


