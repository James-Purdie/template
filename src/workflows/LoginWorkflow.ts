import { ITestContext } from '../core/interfaces/ITestContext';
import { BaseWorkflow } from '../core/implementations/BaseWorkflow';
import { LoginPage } from '../pages/LoginPage';

/**
 * Login workflow input interface
 */
export interface LoginWorkflowInput {
  username: string;
  password: string;
  expectedSuccess?: boolean;
  expectedErrorMessage?: string;
}

/**
 * Login workflow output interface
 */
export interface LoginWorkflowOutput {
  success: boolean;
  message: string;
  errorMessage?: string;
  successMessage?: string;
}

/**
 * Login workflow implementation
 * Demonstrates extending BaseWorkflow with specific business logic
 */
export class LoginWorkflow extends BaseWorkflow<LoginWorkflowInput, LoginWorkflowOutput> {
  public readonly id = 'login-workflow';
  public readonly name = 'User Login Workflow';
  public readonly description = 'Handles user authentication workflow';

  /**
   * Validate workflow input
   */
  public validateInput(input: LoginWorkflowInput): boolean {
    return !!(input.username && input.password);
  }

  /**
   * Execute the login workflow
   */
  protected async executeWorkflow(context: ITestContext, input: LoginWorkflowInput): Promise<LoginWorkflowOutput> {
    this.logExecution(context, 'Starting login workflow', { username: input.username });

    // Create login page object
    const loginPage = new LoginPage(context.page);
    
    // Navigate to login page
    await loginPage.navigate();
    
    // Verify page is displayed
    const isDisplayed = await loginPage.isDisplayed();
    if (!isDisplayed) {
      throw new Error('Login page is not displayed');
    }

    // Perform login
    await loginPage.login(input.username, input.password);
    
    // Wait for navigation or response
    await context.page.waitForLoadState('networkidle');
    
    // Check for success or error
    const hasError = await loginPage.hasError();
    const hasSuccess = await loginPage.hasSuccess();
    
    if (hasError) {
      const errorMessage = await loginPage.getErrorMessage();
      this.logExecution(context, 'Login failed', { errorMessage });
      
      return {
        success: false,
        message: 'Login failed',
        errorMessage
      };
    }
    
    if (hasSuccess) {
      const successMessage = await loginPage.getSuccessMessage();
      this.logExecution(context, 'Login successful', { successMessage });
      
      return {
        success: true,
        message: 'Login successful',
        successMessage
      };
    }
    
    // Check if we were redirected (successful login)
    const currentUrl = await context.page.url();
    if (currentUrl.includes('/dashboard') || currentUrl.includes('/home')) {
      this.logExecution(context, 'Login successful - redirected', { currentUrl });
      
      return {
        success: true,
        message: 'Login successful - redirected',
        successMessage: 'Redirected after login'
      };
    }
    
    // Default case - assume failure
    this.logExecution(context, 'Login status unclear', { currentUrl });
    
    return {
      success: false,
      message: 'Login status unclear',
      errorMessage: 'Unable to determine login status'
    };
  }

  /**
   * Pre-execution setup
   */
  protected async preExecute(context: ITestContext, input: LoginWorkflowInput): Promise<void> {
    this.logExecution(context, 'Preparing login workflow', { 
      environment: context.environment.name,
      baseUrl: context.environment.baseUrl
    });
  }

  /**
   * Post-execution cleanup
   */
  protected async postExecute(context: ITestContext, input: LoginWorkflowInput, result: LoginWorkflowOutput): Promise<void> {
    this.logExecution(context, 'Login workflow completed', { 
      success: result.success,
      message: result.message
    });
  }

  /**
   * Check if workflow can execute in current context
   */
  public canExecute(context: ITestContext): boolean {
    // Check if we have a valid page context
    return !!(context.page && context.environment.baseUrl);
  }

  /**
   * Get workflow metadata
   */
  public getMetadata() {
    return {
      ...super.getMetadata(),
      version: '1.0.0',
      author: 'Test Harness Team',
      tags: ['authentication', 'login', 'user-management'],
      dependencies: ['LoginPage']
    };
  }
}
