import { test, expect } from '@playwright/test';
import { TestContext } from '../../../src/core/implementations/TestContext';
import { CompositeWorkflow } from '../../../src/core/implementations/CompositeWorkflow';
import { LoginWorkflow } from '../../../src/workflows/LoginWorkflow';
import { UserDataFixture } from '../../../src/fixtures/UserDataFixture';
import { TestEnvironment, TestPriority } from '../../../src/core/interfaces/ITestContext';

/**
 * User registration workflow test demonstrating composite workflow usage
 */
test.describe('User Registration Workflow', () => {
  let testContext: TestContext;
  let compositeWorkflow: CompositeWorkflow<any, any>;
  let userDataFixture: UserDataFixture;

  test.beforeEach(async ({ page, context }) => {
    // Create test environment configuration
    const environment: TestEnvironment = {
      name: 'test',
      baseUrl: 'http://localhost:3000',
      apiUrl: 'http://localhost:3000/api',
      timeout: 30000,
      retries: 0,
      headless: true
    };

    // Create test context
    testContext = new TestContext(
      context,
      page,
      'User Registration Workflow Test',
      environment,
      ['registration', 'workflow', 'e2e'],
      TestPriority.HIGH
    );

    // Initialize composite workflow
    compositeWorkflow = new CompositeWorkflow(
      'User Registration Workflow',
      'Complete user registration and verification process'
    );

    // Add workflow steps
    const loginWorkflow = new LoginWorkflow();
    compositeWorkflow.addStep(loginWorkflow);

    // Initialize fixtures
    userDataFixture = new UserDataFixture();
  });

  test('should execute complete user registration workflow', async () => {
    // Setup test data
    const userData = await userDataFixture.setup(testContext);
    
    try {
      // Execute composite workflow
      const result = await compositeWorkflow.execute(testContext, {
        username: userData.username,
        password: userData.password,
        email: userData.email
      });

      // Assertions
      expect(result).toBeTruthy();
      
      // Verify workflow statistics
      const stats = compositeWorkflow.getStatistics();
      expect(stats.totalSteps).toBe(1);
      expect(stats.stepNames).toContain('User Login Workflow');
      
    } finally {
      // Cleanup
      await userDataFixture.teardown(testContext, userData);
    }
  });

  test('should handle workflow step failures gracefully', async () => {
    // This test demonstrates error handling in composite workflows
    
    // Execute workflow with invalid data
    try {
      await compositeWorkflow.execute(testContext, {
        username: '',
        password: '',
        email: ''
      });
      
      // Should not reach here
      expect(true).toBe(false);
      
    } catch (error) {
      // Verify error handling
      expect(error.message).toContain('Composite workflow failed');
      expect(error.message).toContain('User Login Workflow');
    }
  });

  test('should allow dynamic workflow modification', async () => {
    // Create a new workflow step
    const customWorkflow = new LoginWorkflow();
    
    // Add step to composite workflow
    compositeWorkflow.addStep(customWorkflow);
    
    // Verify step was added
    const steps = compositeWorkflow.getSteps();
    expect(steps).toHaveLength(2);
    
    // Set execution order
    const stepIds = steps.map(step => step.id);
    compositeWorkflow.setExecutionOrder(stepIds);
    
    // Verify execution order
    const stats = compositeWorkflow.getStatistics();
    expect(stats.executionOrder).toEqual(stepIds);
  });

  test('should support workflow step removal', async () => {
    // Get initial step count
    const initialStepCount = compositeWorkflow.getSteps().length;
    
    // Remove a step
    const steps = compositeWorkflow.getSteps();
    if (steps.length > 0) {
      compositeWorkflow.removeStep(steps[0].id);
    }
    
    // Verify step was removed
    const updatedSteps = compositeWorkflow.getSteps();
    expect(updatedSteps.length).toBe(initialStepCount - 1);
  });

  test('should validate workflow input across all steps', async () => {
    // Test input validation
    const isValid = compositeWorkflow.validateInput({
      username: 'test_user',
      password: 'test_password'
    });
    
    expect(isValid).toBe(true);
    
    // Test invalid input
    const isInvalid = compositeWorkflow.validateInput({
      username: '',
      password: ''
    });
    
    expect(isInvalid).toBe(false);
  });

  test('should check workflow execution capability', async () => {
    // Check if workflow can execute
    const canExecute = compositeWorkflow.canExecute(testContext);
    expect(canExecute).toBe(true);
    
    // Create invalid context
    const invalidContext = new TestContext(
      testContext.context,
      testContext.page,
      'Invalid Test',
      { ...testContext.environment, baseUrl: '' },
      [],
      TestPriority.LOW
    );
    
    // Check execution capability with invalid context
    const canExecuteInvalid = compositeWorkflow.canExecute(invalidContext);
    expect(canExecuteInvalid).toBe(false);
  });
});
