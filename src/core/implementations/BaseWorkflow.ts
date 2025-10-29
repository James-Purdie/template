import { ITestContext } from '../interfaces/ITestContext';
import { IWorkflow, WorkflowMetadata } from '../interfaces/IWorkflow';

/**
 * Base workflow implementation following Template Method pattern
 * Provides common workflow functionality that can be extended
 */
export abstract class BaseWorkflow<TInput = any, TOutput = any> implements IWorkflow<TInput, TOutput> {
  public abstract readonly id: string;
  public abstract readonly name: string;
  public abstract readonly description: string;

  constructor() {
    // Ensure unique ID generation
    if (!this.id) {
      this.id = this.generateId();
    }
  }

  /**
   * Execute the workflow - main template method
   */
  public async execute(context: ITestContext, input: TInput): Promise<TOutput> {
    try {
      // Pre-execution validation
      if (!this.validateInput(input)) {
        throw new Error(`Invalid input for workflow ${this.name}`);
      }

      // Pre-execution setup
      await this.preExecute(context, input);

      // Execute the main workflow logic
      const result = await this.executeWorkflow(context, input);

      // Post-execution cleanup
      await this.postExecute(context, input, result);

      return result;
    } catch (error) {
      await this.handleError(context, input, error);
      throw error;
    }
  }

  /**
   * Validate workflow input - must be implemented by subclasses
   */
  public abstract validateInput(input: TInput): boolean;

  /**
   * Get workflow metadata
   */
  public getMetadata(): WorkflowMetadata {
    return {
      version: '1.0.0',
      author: 'Test Harness',
      createdAt: new Date(),
      lastModified: new Date(),
      tags: [],
      dependencies: []
    };
  }

  /**
   * Pre-execution setup hook
   */
  protected async preExecute(context: ITestContext, input: TInput): Promise<void> {
    // Override in subclasses if needed
  }

  /**
   * Main workflow execution logic - must be implemented by subclasses
   */
  protected abstract executeWorkflow(context: ITestContext, input: TInput): Promise<TOutput>;

  /**
   * Post-execution cleanup hook
   */
  protected async postExecute(context: ITestContext, input: TInput, result: TOutput): Promise<void> {
    // Override in subclasses if needed
  }

  /**
   * Error handling hook
   */
  protected async handleError(context: ITestContext, input: TInput, error: Error): Promise<void> {
    console.error(`Workflow ${this.name} failed:`, error);
    // Override in subclasses for custom error handling
  }

  /**
   * Generate unique workflow ID
   */
  private generateId(): string {
    return `${this.constructor.name}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Log workflow execution
   */
  protected logExecution(context: ITestContext, message: string, data?: any): void {
    const logMessage = `[${this.name}] ${message}`;
    if (data) {
      console.log(logMessage, data);
    } else {
      console.log(logMessage);
    }
  }

  /**
   * Check if workflow can execute in current context
   */
  public canExecute(context: ITestContext): boolean {
    return true; // Override in subclasses for custom logic
  }

  /**
   * Get workflow dependencies
   */
  public getDependencies(): string[] {
    return this.getMetadata().dependencies;
  }
}


