# Playwright TypeScript Test Harness

A highly configurable, extensible, and well-architected Playwright TypeScript test harness that adheres to SOLID principles, clean code practices, and clean architecture principles.

## 🏗️ Architecture Overview

This test harness is built following clean architecture principles with clear separation of concerns:

```
src/
├── core/                    # Core interfaces and implementations
│   ├── interfaces/         # Abstract contracts (SOLID principles)
│   └── implementations/    # Concrete implementations
├── pages/                  # Page Object Models
├── workflows/              # Business logic workflows
├── fixtures/               # Test data and setup fixtures
└── utils/                  # Utility classes and helpers
```

## 🎯 Key Features

- **SOLID Principles**: Follows Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion principles
- **Clean Architecture**: Clear separation of concerns with dependency inversion
- **Extensible Design**: Easy to extend with new page objects, workflows, and fixtures
- **Environment Configuration**: Support for multiple environments (development, staging, production)
- **Comprehensive Logging**: Structured logging with Winston
- **Type Safety**: Full TypeScript support with strict type checking
- **Page Object Pattern**: Robust page object implementation
- **Workflow Pattern**: Business logic encapsulation in reusable workflows
- **Fixture Pattern**: Test data management and cleanup
- **Composite Workflows**: Combine multiple workflows into complex test scenarios

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd playwright-test-harness
   npm install
   ```

2. **Install Playwright browsers:**
   ```bash
   npm run test:install-deps
   ```

3. **Run tests:**
   ```bash
   npm test                    # Run all tests
   npm run test:headed         # Run tests with browser visible
   npm run test:ui            # Run tests with Playwright UI
   npm run test:debug         # Run tests in debug mode
   ```

## 📁 Project Structure

```
├── src/
│   ├── core/                    # Core architecture
│   │   ├── interfaces/         # Abstract contracts
│   │   │   ├── ITestContext.ts # Test context interface
│   │   │   ├── IPageObject.ts  # Page object interface
│   │   │   ├── IWorkflow.ts    # Workflow interface
│   │   │   └── IFixture.ts     # Fixture interface
│   │   └── implementations/    # Concrete implementations
│   │       ├── TestContext.ts  # Test context implementation
│   │       ├── BasePageObject.ts # Base page object
│   │       ├── BaseWorkflow.ts # Base workflow
│   │       ├── CompositeWorkflow.ts # Composite workflow
│   │       └── BaseFixture.ts  # Base fixture
│   ├── pages/                  # Page objects
│   │   └── LoginPage.ts        # Example login page
│   ├── workflows/              # Business workflows
│   │   └── LoginWorkflow.ts    # Example login workflow
│   ├── fixtures/               # Test fixtures
│   │   └── UserDataFixture.ts  # Example user data fixture
│   └── utils/                  # Utilities
│       ├── ConfigurationManager.ts # Configuration management
│       └── Logger.ts           # Logging utility
├── tests/                      # Test files
│   ├── setup/                  # Test setup and teardown
│   │   ├── global-setup.ts     # Global test setup
│   │   └── global-teardown.ts  # Global test teardown
│   └── e2e/                    # End-to-end tests
│       ├── auth/               # Authentication tests
│       │   └── login.spec.ts   # Login test suite
│       └── workflow/           # Workflow tests
│           └── user-registration.spec.ts # Registration workflow
├── config/                     # Environment configurations
│   ├── development.config.ts   # Development environment
│   └── production.config.ts    # Production environment
├── playwright.config.ts        # Playwright configuration
├── tsconfig.json              # TypeScript configuration
└── package.json               # Project dependencies
```

## 🧩 Core Components

### 1. Test Context (`ITestContext`)

The test context provides a unified interface for test execution context, including browser context, page instance, metadata, and environment configuration.

```typescript
import { TestContext, TestPriority } from '@core/interfaces/ITestContext';

const context = new TestContext(
  browserContext,
  page,
  'Test Name',
  environment,
  ['tag1', 'tag2'],
  TestPriority.HIGH
);
```

### 2. Page Objects (`IPageObject`)

Page objects encapsulate page-specific logic and interactions, following the Page Object Model pattern.

```typescript
import { BasePageObject } from '@core/implementations/BasePageObject';

export class LoginPage extends BasePageObject {
  public readonly path = '/login';
  
  public async waitForReady(): Promise<void> {
    await this.waitForElement('#username');
  }
  
  public async isDisplayed(): Promise<boolean> {
    return await this.elementExists('#username');
  }
}
```

### 3. Workflows (`IWorkflow`)

Workflows encapsulate business logic and can be combined to create complex test scenarios.

```typescript
import { BaseWorkflow } from '@core/implementations/BaseWorkflow';

export class LoginWorkflow extends BaseWorkflow<LoginInput, LoginOutput> {
  protected async executeWorkflow(context: ITestContext, input: LoginInput): Promise<LoginOutput> {
    // Business logic implementation
  }
}
```

### 4. Fixtures (`IFixture`)

Fixtures manage test data setup and teardown, ensuring proper cleanup after tests.

```typescript
import { BaseFixture } from '@core/implementations/BaseFixture';

export class UserDataFixture extends BaseFixture<UserData> {
  protected async performSetup(context: ITestContext): Promise<UserData> {
    // Generate test data
  }
  
  protected async performTeardown(context: ITestContext, data: UserData): Promise<void> {
    // Cleanup test data
  }
}
```

### 5. Composite Workflows

Combine multiple workflows into complex test scenarios:

```typescript
import { CompositeWorkflow } from '@core/implementations/CompositeWorkflow';

const composite = new CompositeWorkflow('User Registration', 'Complete registration process');
composite.addStep(new LoginWorkflow());
composite.addStep(new ProfileSetupWorkflow());

const result = await composite.execute(context, input);
```

## ⚙️ Configuration

### Environment Configuration

The harness supports multiple environments with specific configurations:

```typescript
// config/development.config.ts
export default {
  baseUrl: 'http://localhost:3000',
  timeout: 60000,
  headless: false,
  trace: 'on',
  video: 'on'
};
```

### Environment Variables

Override configuration with environment variables:

```bash
NODE_ENV=production
BASE_URL=https://app.example.com
TIMEOUT=30000
HEADLESS=true
WORKERS=4
```

## 🧪 Writing Tests

### Basic Test Structure

```typescript
import { test, expect } from '@playwright/test';
import { TestContext } from '@core/implementations/TestContext';
import { LoginWorkflow } from '@workflows/LoginWorkflow';

test.describe('User Authentication', () => {
  let testContext: TestContext;
  let loginWorkflow: LoginWorkflow;

  test.beforeEach(async ({ page, context }) => {
    // Setup test context and workflows
  });

  test('should login successfully', async () => {
    const result = await loginWorkflow.execute(testContext, {
      username: 'user',
      password: 'pass'
    });
    
    expect(result.success).toBe(true);
  });
});
```

### Using Fixtures

```typescript
test('should login with generated user data', async () => {
  const userData = await userDataFixture.setup(testContext);
  
  try {
    const result = await loginWorkflow.execute(testContext, {
      username: userData.username,
      password: userData.password
    });
    
    expect(result.success).toBe(true);
  } finally {
    await userDataFixture.teardown(testContext, userData);
  }
});
```

## 🔧 Customization and Extension

### Adding New Page Objects

1. Create a new class extending `BasePageObject`
2. Implement required abstract methods
3. Add page-specific functionality

### Adding New Workflows

1. Create a new class extending `BaseWorkflow`
2. Implement `executeWorkflow` method
3. Add input validation logic

### Adding New Fixtures

1. Create a new class extending `BaseFixture`
2. Implement `performSetup` and `performTeardown` methods
3. Configure lifecycle settings

## 📊 Test Execution

### Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npx playwright test tests/e2e/auth/login.spec.ts

# Run tests with specific browser
npx playwright test --project=chromium

# Run tests in parallel
npx playwright test --workers=4
```

### Test Reports

```bash
# Generate HTML report
npm run test:report

# View test results
npx playwright show-report
```

## 🐛 Debugging

### Debug Mode

```bash
npm run test:debug
```

### Trace Viewer

```bash
npx playwright show-trace trace.zip
```

### Screenshots and Videos

Screenshots and videos are automatically captured on test failures and stored in the `test-results/` directory.

## 📝 Logging

The harness includes comprehensive logging with Winston:

```typescript
import { Logger } from '@utils/Logger';

const logger = Logger.getInstance();
logger.info('Test started', { testName: 'Login Test' });
logger.workflowExecution('LoginWorkflow', 'Starting login process');
```

## 🚀 Best Practices

1. **Use Page Objects**: Encapsulate page interactions in page objects
2. **Implement Workflows**: Use workflows for business logic
3. **Manage Test Data**: Use fixtures for test data setup and cleanup
4. **Follow Naming Conventions**: Use descriptive names for tests and components
5. **Handle Errors Gracefully**: Implement proper error handling in workflows
6. **Use TypeScript**: Leverage TypeScript for type safety
7. **Write Maintainable Tests**: Keep tests focused and readable

## 🤝 Contributing

1. Follow the existing architecture patterns
2. Maintain SOLID principles
3. Add comprehensive tests for new features
4. Update documentation
5. Follow the established coding standards

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Support

For issues and questions:
1. Check the documentation
2. Review existing examples
3. Create an issue in the repository
4. Contact the development team

---

**Built with ❤️ following clean architecture principles**
