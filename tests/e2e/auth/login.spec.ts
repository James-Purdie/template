import { test, expect } from '@playwright/test';
import { TestContext } from '../../../src/core/implementations/TestContext';
import { LoginWorkflow, LoginWorkflowInput } from '../../../src/workflows/LoginWorkflow';
import { UserDataFixture } from '../../../src/fixtures/UserDataFixture';
import { TestEnvironment, TestPriority } from '../../../src/core/interfaces/ITestContext';

/**
 * Login test suite demonstrating the test harness architecture
 */
test.describe('User Authentication', () => {
  let testContext: TestContext;
  let loginWorkflow: LoginWorkflow;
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
      'User Login Test',
      environment,
      ['authentication', 'login', 'e2e'],
      TestPriority.HIGH
    );

    // Initialize workflow and fixtures
    loginWorkflow = new LoginWorkflow();
    userDataFixture = new UserDataFixture();
  });

  test('should successfully login with valid credentials', async () => {
    // Setup test data using fixture
    const userData = await userDataFixture.setup(testContext);
    
    try {
      // Execute login workflow
      const result = await loginWorkflow.execute(testContext, {
        username: userData.username,
        password: userData.password,
        expectedSuccess: true
      });

      // Assertions
      expect(result.success).toBe(true);
      expect(result.message).toContain('successful');
      
      // Verify we're on the expected page after login
      const currentUrl = await testContext.page.url();
      expect(currentUrl).toMatch(/\/dashboard|\/home|\/profile/);
      
    } finally {
      // Cleanup fixture
      await userDataFixture.teardown(testContext, userData);
    }
  });

  test('should fail login with invalid credentials', async () => {
    // Execute login workflow with invalid credentials
    const result = await loginWorkflow.execute(testContext, {
      username: 'invalid_user',
      password: 'wrong_password',
      expectedSuccess: false
    });

    // Assertions
    expect(result.success).toBe(false);
    expect(result.message).toContain('failed');
    expect(result.errorMessage).toBeTruthy();
    
    // Verify we're still on login page
    const currentUrl = await testContext.page.url();
    expect(currentUrl).toContain('/login');
  });

  test('should handle empty credentials gracefully', async () => {
    // Execute login workflow with empty credentials
    const result = await loginWorkflow.execute(testContext, {
      username: '',
      password: '',
      expectedSuccess: false
    });

    // Assertions
    expect(result.success).toBe(false);
    expect(result.errorMessage).toBeTruthy();
  });

  test('should login with admin user', async () => {
    // Setup admin user data
    const adminUserFixture = UserDataFixture.createAdmin();
    const adminData = await adminUserFixture.setup(testContext);
    
    try {
      // Execute login workflow
      const result = await loginWorkflow.execute(testContext, {
        username: adminData.username,
        password: adminData.password,
        expectedSuccess: true
      });

      // Assertions
      expect(result.success).toBe(true);
      expect(result.message).toContain('successful');
      
      // Verify admin-specific functionality is available
      const currentUrl = await testContext.page.url();
      expect(currentUrl).toMatch(/\/admin|\/dashboard/);
      
    } finally {
      // Cleanup fixture
      await adminUserFixture.teardown(testContext, adminData);
    }
  });

  test('should handle network errors gracefully', async () => {
    // This test would simulate network issues
    // In a real scenario, you might mock network responses
    
    // Execute login workflow
    const result = await loginWorkflow.execute(testContext, {
      username: 'test_user',
      password: 'test_password',
      expectedSuccess: false
    });

    // Assertions for error handling
    expect(result.success).toBe(false);
    expect(result.message).toBeTruthy();
  });

  test('should validate form inputs', async () => {
    // Navigate to login page
    await testContext.page.goto('/login');
    
    // Get form validation state
    const loginPage = new (await import('../../../src/pages/LoginPage')).LoginPage(testContext.page);
    const validationState = await loginPage.getFormValidationState();
    
    // Assertions for form validation
    expect(validationState.usernameValid).toBe(false); // Empty username
    expect(validationState.passwordValid).toBe(false); // Empty password
    expect(validationState.formValid).toBe(false);
    
    // Fill valid credentials
    await loginPage.fillCredentials('valid_user', 'valid_password');
    
    // Check validation state again
    const updatedValidationState = await loginPage.getFormValidationState();
    expect(updatedValidationState.formValid).toBe(true);
  });
});
