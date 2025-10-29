import { ITestContext } from '../interfaces/ITestContext';
import { ICompositeWorkflow, IWorkflow, WorkflowMetadata } from '../interfaces/IWorkflow';
import { BaseWorkflow } from './BaseWorkflow';

/**
 * Composite workflow implementation following Composite pattern
 * Allows combining multiple workflows into a single executable workflow
 */
export class CompositeWorkflow<TInput = any, TOutput = any> extends BaseWorkflow<TInput, TOutput> implements ICompositeWorkflow<TInput, TOutput> {
  public readonly id: string;
  public readonly name: string;
  public readonly description: string;
  
  private steps: IWorkflow<any, any>[] = [];
  private executionOrder: string[] = [];

  constructor(name: string, description: string, id?: string) {
    super();
    this.name = name;
    this.description = description;
    this.id = id || this.generateId();
  }

  /**
   * Add a workflow step
   */
  public addStep(workflow: IWorkflow<any, any>): void {
    if (!this.steps.find(step => step.id === workflow.id)) {
      this.steps.push(workflow);
      this.executionOrder.push(workflow.id);
    }
  }

  /**
   * Remove a workflow step
   */
  public removeStep(workflowId: string): void {
    const index = this.steps.findIndex(step => step.id === workflowId);
    if (index !== -1) {
      this.steps.splice(index, 1);
      const orderIndex = this.executionOrder.indexOf(workflowId);
      if (orderIndex !== -1) {
        this.executionOrder.splice(orderIndex, 1);
      }
    }
  }

  /**
   * Get all workflow steps
   */
  public getSteps(): IWorkflow<any, any>[] {
    return [...this.steps];
  }

  /**
   * Set execution order for workflow steps
   */
  public setExecutionOrder(workflowIds: string[]): void {
    const validIds = workflowIds.filter(id => this.steps.find(step => step.id === id));
    this.executionOrder = validIds;
  }

  /**
   * Validate composite workflow input
   */
  public validateInput(input: TInput): boolean {
    // Validate input for all steps that have input validation
    return this.steps.every(step => {
      if (typeof step.validateInput === 'function') {
        return step.validateInput(input);
      }
      return true;
    });
  }

  /**
   * Execute the composite workflow
   */
  protected async executeWorkflow(context: ITestContext, input: TInput): Promise<TOutput> {
    let currentInput: any = input;
    let currentOutput: any = null;

    // Execute steps in specified order or default order
    const executionOrder = this.executionOrder.length > 0 ? this.executionOrder : this.steps.map(step => step.id);
    
    for (const stepId of executionOrder) {
      const step = this.steps.find(s => s.id === stepId);
      if (!step) continue;

      try {
        this.logExecution(context, `Executing step: ${step.name}`);
        
        // Execute the step
        currentOutput = await step.execute(context, currentInput);
        
        // Use output as input for next step
        currentInput = currentOutput;
        
        this.logExecution(context, `Step completed: ${step.name}`, { output: currentOutput });
      } catch (error) {
        this.logExecution(context, `Step failed: ${step.name}`, { error: error.message });
        throw new Error(`Composite workflow failed at step '${step.name}': ${error.message}`);
      }
    }

    return currentOutput as TOutput;
  }

  /**
   * Get workflow metadata with step information
   */
  public getMetadata(): WorkflowMetadata {
    const baseMetadata = super.getMetadata();
    return {
      ...baseMetadata,
      description: `${baseMetadata.description} (Composite with ${this.steps.length} steps)`,
      dependencies: this.steps.map(step => step.id),
      tags: [...baseMetadata.tags, 'composite', 'workflow']
    };
  }

  /**
   * Check if composite workflow can execute
   */
  public canExecute(context: ITestContext): boolean {
    return this.steps.length > 0 && this.steps.every(step => step.canExecute(context));
  }

  /**
   * Get step by ID
   */
  public getStep(stepId: string): IWorkflow<any, any> | undefined {
    return this.steps.find(step => step.id === stepId);
  }

  /**
   * Get step index in execution order
   */
  public getStepIndex(stepId: string): number {
    return this.executionOrder.indexOf(stepId);
  }

  /**
   * Move step in execution order
   */
  public moveStep(stepId: string, newIndex: number): void {
    const currentIndex = this.executionOrder.indexOf(stepId);
    if (currentIndex !== -1 && newIndex >= 0 && newIndex < this.executionOrder.length) {
      this.executionOrder.splice(currentIndex, 1);
      this.executionOrder.splice(newIndex, 0, stepId);
    }
  }

  /**
   * Clear all steps
   */
  public clearSteps(): void {
    this.steps = [];
    this.executionOrder = [];
  }

  /**
   * Get workflow statistics
   */
  public getStatistics(): { totalSteps: number; executionOrder: string[]; stepNames: string[] } {
    return {
      totalSteps: this.steps.length,
      executionOrder: [...this.executionOrder],
      stepNames: this.steps.map(step => step.name)
    };
  }
}


