import { Page } from '@playwright/test';
import { BrowserUtils } from '../utils/BrowserUtils';
import { Environment } from '../utils/Environment';

const LOCATORS = {
  usernameInput: 'input[type="text"]',
  passwordInput: 'input[type="password"]',
  loginButton: 'button[type="submit"]',
  errorMessage: '.error-message, [role="alert"], .alert, .text-danger, .invalid-feedback'
} as const;

/**
 * Digivista Login Page Object Model
 */
export class DigivistaLoginPage {
  private page: Page;

  // Login configuration
  private LOGIN_URL = Environment.BASE_URL;
  private USERNAME = Environment.USERNAME;
  private PASSWORD = Environment.PASSWORD;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to login page
   */
  async navigateToLoginPage(): Promise<void> {
    try {
      console.log('Navigating to login page...');
      const currentUrl = await BrowserUtils.getCurrentUrl(this.page);
      if (currentUrl.includes('/login')) {
        await this.page.locator(LOCATORS.usernameInput).first().waitFor({ state: 'visible', timeout: 10000 });
        return;
      }

      await this.page.goto(this.LOGIN_URL, { waitUntil: 'networkidle' });
      await this.page.locator(LOCATORS.usernameInput).first().waitFor({ state: 'visible', timeout: 10000 });
      
    } catch (error: any) {
      throw new Error(`Failed to navigate to login page: ${error?.message}`);
    }
  }

  /**
   * Enter username
   */
  async enterUsername(username: string): Promise<void> {
    try {
      console.log('Entering username...');
      
      const usernameLocator = this.page.locator(LOCATORS.usernameInput).first();
      await usernameLocator.waitFor({ state: 'visible', timeout: 10000 });
      await usernameLocator.fill(username);
      console.log('Username entered');
    } catch (error: any) {
      throw new Error(`Failed to enter username: ${error?.message}`);
    }
  }

  /**
   * Enter password
   */
  async enterPassword(password: string): Promise<void> {
    try {
      console.log('Entering password...');
      const passwordLocator = this.page.locator(LOCATORS.passwordInput).first();
      await passwordLocator.waitFor({ state: 'visible', timeout: 10000 });
      await passwordLocator.fill(password);
      console.log('Password entered');
    } catch (error: any) {
      throw new Error(`Failed to enter password: ${error?.message}`);
    }
  }

  /**
   * Click submit/login button
   */
  async clickSubmitButton(): Promise<void> {
    try {
      console.log('Clicking Submit button...');
      const submitButton = this.page.locator(LOCATORS.loginButton).first();
      await submitButton.waitFor({ state: 'visible', timeout: 10000 });
      await submitButton.click();
      console.log('Submit button clicked');
      await BrowserUtils.waitForTime(3000);
    } catch (error: any) {
      throw new Error(`Failed to click submit button: ${error?.message}`);
    }
  }

  /**
   * Complete login flow with stored credentials
   */
  async login(): Promise<void> {
    try {
      console.log('\nStarting login flow...');
      await this.navigateToLoginPage();
      await this.enterUsername(this.USERNAME);
      await this.enterPassword(this.PASSWORD);
      await this.clickSubmitButton();
      
      // Wait for page to load after login
      await BrowserUtils.waitForPageLoad(this.page);
      
      console.log('Login flow completed successfully');
    } catch (error: any) {
      throw new Error(`Login flow failed: ${error?.message}`);
    }
  }


  /**
   * Get page title
   */
  async getPageTitle(): Promise<string> {
    return await BrowserUtils.getPageTitle(this.page);
  }

  /**
   * Get current URL
   */
  async getCurrentUrl(): Promise<string> {
    return await BrowserUtils.getCurrentUrl(this.page);
  }

  /**
   * Get error message for invalid credentials
   */
  async getErrorMessage(): Promise<string | null> {
    const text = await this.page.locator(LOCATORS.errorMessage)
      .first()
      .textContent()
      .catch(() => null);

    const normalized = text?.trim();
    return normalized ? normalized : null;
  }

  /**
   * Get username validation error
   */
  async getUsernameValidationError(): Promise<string | null> {
    return this.getErrorMessage();
  }

  /**
   * Get password validation error
   */
  async getPasswordValidationError(): Promise<string | null> {
    return this.getErrorMessage();
  }
}
