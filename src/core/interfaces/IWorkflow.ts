import { ITestContext } from './ITestContext';

/**
 * Workflow interface following Open/Closed Principle
 * Allows extending functionality without modifying existing code
 */
export interface IWorkflow<TInput = any, TOutput = any> {
  /**
   * Workflow identifier
   */
  readonly id: string;
  
  /**
   * Workflow name
   */
  readonly name: string;
  
  /**
   * Workflow description
   */
  readonly description: string;
  
  /**
   * Execute the workflow
   */
  execute(context: ITestContext, input: TInput): Promise<TOutput>;
  
  /**
   * Validate workflow input
   */
  validateInput(input: TInput): boolean;
  
  /**
   * Get workflow metadata
   */
  getMetadata(): WorkflowMetadata;
}

/**
 * Workflow metadata interface
 */
export interface WorkflowMetadata {
  readonly version: string;
  readonly author: string;
  readonly createdAt: Date;
  readonly lastModified: Date;
  readonly tags: string[];
  readonly dependencies: string[];
}

/**
 * Composite workflow interface for combining multiple workflows
 */
export interface ICompositeWorkflow<TInput = any, TOutput = any> extends IWorkflow<TInput, TOutput> {
  /**
   * Add a workflow step
   */
  addStep(workflow: IWorkflow<any, any>): void;
  
  /**
   * Remove a workflow step
   */
  removeStep(workflowId: string): void;
  
  /**
   * Get all workflow steps
   */
  getSteps(): IWorkflow<any, any>[];
}


