import { Page } from '@playwright/test';
import { BasePageObject } from '../core/implementations/BasePageObject';

/**
 * Login page object implementation
 * Demonstrates extending BasePageObject with specific page functionality
 */
export class LoginPage extends BasePageObject {
  public readonly path = '/login';

  // Page element selectors
  private readonly usernameInput = '#username';
  private readonly passwordInput = '#password';
  private readonly loginButton = '#login-button';
  private readonly errorMessage = '.error-message';
  private readonly successMessage = '.success-message';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Wait for page to be ready
   */
  public async waitForReady(): Promise<void> {
    await this.waitForElement(this.usernameInput);
    await this.waitForElement(this.passwordInput);
    await this.waitForElement(this.loginButton);
  }

  /**
   * Check if page is currently displayed
   */
  public async isDisplayed(): Promise<boolean> {
    try {
      await this.waitForElement(this.usernameInput);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Fill login credentials
   */
  public async fillCredentials(username: string, password: string): Promise<void> {
    await this.fillInput(this.usernameInput, username);
    await this.fillInput(this.passwordInput, password);
  }

  /**
   * Click login button
   */
  public async clickLogin(): Promise<void> {
    await this.clickElement(this.loginButton);
  }

  /**
   * Perform complete login
   */
  public async login(username: string, password: string): Promise<void> {
    await this.fillCredentials(username, password);
    await this.clickLogin();
  }

  /**
   * Get error message text
   */
  public async getErrorMessage(): Promise<string> {
    try {
      return await this.getElementText(this.errorMessage);
    } catch {
      return '';
    }
  }

  /**
   * Get success message text
   */
  public async getSuccessMessage(): Promise<string> {
    try {
      return await this.getElementText(this.successMessage);
    } catch {
      return '';
    }
  }

  /**
   * Check if error message is visible
   */
  public async hasError(): Promise<boolean> {
    return await this.elementExists(this.errorMessage);
  }

  /**
   * Check if success message is visible
   */
  public async hasSuccess(): Promise<boolean> {
    return await this.elementExists(this.successMessage);
  }

  /**
   * Clear form fields
   */
  public async clearForm(): Promise<void> {
    await this.page.locator(this.usernameInput).clear();
    await this.page.locator(this.passwordInput).clear();
  }

  /**
   * Get form validation state
   */
  public async getFormValidationState(): Promise<{
    usernameValid: boolean;
    passwordValid: boolean;
    formValid: boolean;
  }> {
    const usernameValid = await this.page.locator(this.usernameInput).evaluate(el => 
      (el as HTMLInputElement).validity.valid
    );
    
    const passwordValid = await this.page.locator(this.passwordInput).evaluate(el => 
      (el as HTMLInputElement).validity.valid
    );

    return {
      usernameValid,
      passwordValid,
      formValid: usernameValid && passwordValid
    };
  }
}
