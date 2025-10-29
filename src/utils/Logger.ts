import * as winston from 'winston';
import { ConfigurationManager } from './ConfigurationManager';

/**
 * Logger utility following Singleton pattern
 * Provides centralized logging for the test harness
 */
export class Logger {
  private static instance: Logger;
  private logger: winston.Logger;
  private configManager: ConfigurationManager;

  private constructor() {
    this.configManager = ConfigurationManager.getInstance();
    this.initializeLogger();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  /**
   * Initialize winston logger
   */
  private initializeLogger(): void {
    const environment = this.configManager.getEnvironment();
    const logLevel = this.configManager.get<string>('logLevel') || 'info';

    // Define log format
    const logFormat = winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true }),
      winston.format.json()
    );

    // Define console format for development
    const consoleFormat = winston.format.combine(
      winston.format.colorize(),
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.printf(({ timestamp, level, message, ...meta }) => {
        let log = `${timestamp} [${level}]: ${message}`;
        if (Object.keys(meta).length > 0) {
          log += ` ${JSON.stringify(meta)}`;
        }
        return log;
      })
    );

    // Create logger instance
    this.logger = winston.createLogger({
      level: logLevel,
      format: logFormat,
      defaultMeta: { 
        service: 'playwright-test-harness',
        environment 
      },
      transports: [
        // Console transport
        new winston.transports.Console({
          format: environment === 'development' ? consoleFormat : logFormat
        }),
        
        // File transport for errors
        new winston.transports.File({
          filename: 'logs/error.log',
          level: 'error',
          maxsize: 5242880, // 5MB
          maxFiles: 5
        }),
        
        // File transport for all logs
        new winston.transports.File({
          filename: 'logs/combined.log',
          maxsize: 5242880, // 5MB
          maxFiles: 5
        })
      ]
    });

    // Handle uncaught exceptions
    this.logger.exceptions.handle(
      new winston.transports.File({ filename: 'logs/exceptions.log' })
    );

    // Handle unhandled rejections
    this.logger.rejections.handle(
      new winston.transports.File({ filename: 'logs/rejections.log' })
    );
  }

  /**
   * Log info message
   */
  public info(message: string, meta?: any): void {
    this.logger.info(message, meta);
  }

  /**
   * Log error message
   */
  public error(message: string, meta?: any): void {
    this.logger.error(message, meta);
  }

  /**
   * Log warning message
   */
  public warn(message: string, meta?: any): void {
    this.logger.warn(message, meta);
  }

  /**
   * Log debug message
   */
  public debug(message: string, meta?: any): void {
    this.logger.debug(message, meta);
  }

  /**
   * Log verbose message
   */
  public verbose(message: string, meta?: any): void {
    this.logger.verbose(message, meta);
  }

  /**
   * Log test start
   */
  public testStart(testName: string, meta?: any): void {
    this.info(`🚀 Test Started: ${testName}`, {
      event: 'test_start',
      testName,
      ...meta
    });
  }

  /**
   * Log test end
   */
  public testEnd(testName: string, success: boolean, meta?: any): void {
    const emoji = success ? '✅' : '❌';
    const status = success ? 'PASSED' : 'FAILED';
    
    this.info(`${emoji} Test ${status}: ${testName}`, {
      event: 'test_end',
      testName,
      success,
      ...meta
    });
  }

  /**
   * Log workflow execution
   */
  public workflowExecution(workflowName: string, step: string, meta?: any): void {
    this.info(`⚙️  Workflow: ${workflowName} - ${step}`, {
      event: 'workflow_execution',
      workflowName,
      step,
      ...meta
    });
  }

  /**
   * Log fixture operation
   */
  public fixtureOperation(fixtureName: string, operation: 'setup' | 'teardown', meta?: any): void {
    const emoji = operation === 'setup' ? '🔧' : '🧹';
    
    this.info(`${emoji} Fixture ${operation}: ${fixtureName}`, {
      event: 'fixture_operation',
      fixtureName,
      operation,
      ...meta
    });
  }

  /**
   * Log page object operation
   */
  public pageObjectOperation(pageName: string, operation: string, meta?: any): void {
    this.debug(`📄 Page Object: ${pageName} - ${operation}`, {
      event: 'page_object_operation',
      pageName,
      operation,
      ...meta
    });
  }

  /**
   * Log configuration change
   */
  public configurationChange(key: string, oldValue: any, newValue: any): void {
    this.info(`⚙️  Configuration Changed: ${key}`, {
      event: 'configuration_change',
      key,
      oldValue,
      newValue
    });
  }

  /**
   * Log performance metric
   */
  public performanceMetric(metric: string, value: number, unit: string = 'ms'): void {
    this.info(`⏱️  Performance: ${metric} = ${value}${unit}`, {
      event: 'performance_metric',
      metric,
      value,
      unit
    });
  }

  /**
   * Get logger instance for direct access
   */
  public getWinstonLogger(): winston.Logger {
    return this.logger;
  }

  /**
   * Set log level
   */
  public setLogLevel(level: string): void {
    this.logger.level = level;
  }

  /**
   * Add custom transport
   */
  public addTransport(transport: winston.transport): void {
    this.logger.add(transport);
  }

  /**
   * Remove transport
   */
  public removeTransport(transport: winston.transport): void {
    this.logger.remove(transport);
  }
}
