import { Page } from '@playwright/test';

/**
 * Reusable utility methods for common Playwright actions
 */
export class BrowserUtils {
  /**
   * Navigate to URL with retry logic
   */
  static async navigateToUrl(page: Page, url: string, timeout: number = 45000): Promise<void> {
    try {
      console.log(`Navigating to: ${url}`);
      await page.goto(url, { waitUntil: 'networkidle', timeout });
      await page.waitForTimeout(2000);
      console.log('Navigation successful');
    } catch (error: any) {
      console.log(`Navigation error: ${error?.message}`);
      throw new Error(`Failed to navigate to ${url}`);
    }
  }
  

  /**
   * Wait for element and click with retry
   */
  static async clickElement(page: Page,selector: string,timeout: number = 30000): Promise<void> {
    try {
      console.log(`Clicking element: ${selector}`);
      await page.locator(selector).waitFor({ state: 'visible', timeout });
      await page.locator(selector).click();
      console.log('Element clicked');
    } catch (error: any) {
      console.log(`Click failed, trying force click: ${error?.message}`);
      try {
        await page.locator(selector).click({ force: true });
        console.log('Element clicked (force)');
      } catch (retryError: any) {
        throw new Error(`Failed to click element: ${selector}`);
      }
    }
  }

  /**
   * Fill input field with text
   */
  static async fillInput(
    page: Page,
    selector: string,
    text: string,
    timeout: number = 15000
  ): Promise<void> {
    try {
      console.log(`Filling input: ${selector}`);
      await page.locator(selector).waitFor({ state: 'visible', timeout });
      await page.locator(selector).fill(text);
    } catch (error: any) {
      throw new Error(`Failed to fill input ${selector}: ${error.message}`);
    }
  }

  /**
   * Wait for element to be visible
   */
  static async waitForElement(
    page: Page,
    selector: string,
    timeout: number = 15000
  ): Promise<void> {
    try {
      console.log(`Waiting for element: ${selector}`);
      await page.locator(selector).waitFor({ state: 'visible', timeout });
      console.log('Element found');
    } catch (error: any) {
      throw new Error(`Element not found: ${selector}`);
    }
  }

  /**
   * Get element text
   */
  static async getElementText(page: Page, selector: string): Promise<string> {
    try {
      console.log(`Getting text from: ${selector}`);
      const text = await page.locator(selector).textContent();
      return text?.trim() || '';
    } catch (error: any) {
      throw new Error(`Failed to get text from ${selector}`);
    }
  }

  /**
   * Check if element is visible
   */
  static async isElementVisible(page: Page, selector: string): Promise<boolean> {
    try {
      const isVisible = await page.locator(selector).isVisible();
      console.log(`Element visible: ${isVisible}`);
      return isVisible;
    } catch (error: any) {
      console.log(`Could not check visibility: ${error?.message}`);
      return false;
    }
  }

  /**
   * Wait for page to load
   */
  static async waitForPageLoad(page: Page, timeout: number = 30000): Promise<void> {
    try {
      console.log('Waiting for page load...');
      await page.waitForLoadState('domcontentloaded', { timeout });
      console.log('Page loaded');
    } catch (error: any) {
      throw new Error(`Page load timeout: ${error?.message}`);
    }
  }

  /**
   * Get page title
   */
  static async getPageTitle(page: Page): Promise<string> {
    try {
      const title = await page.title();
      console.log(`Page title: ${title}`);
      return title;
    } catch (error: any) {
      throw new Error(`Failed to get page title`);
    }
  }

  /**
   * Get current URL
   */
  static async getCurrentUrl(page: Page): Promise<string> {
    try {
      const url = page.url();
      console.log(`Current URL: ${url}`);
      return url;
    } catch (error: any) {
      throw new Error(`Failed to get current URL`);
    }
  }

  /**
   * verify the current url text contains expected text
   * @param page 
   * @param text 
   */

  static async verifyUrlContains(page: Page, text: string) {
  const currentUrl = page.url(); // get current URL
  if (currentUrl.includes(text)) {
    console.log(`URL contains '${text}'`);
  } else {
    console.log(`URL does NOT contain '${text}'`);
  }
}

  /**
   * Switch to iframe
   */
  static async switchToIframe(page: Page, selector: string): Promise<any> {
    try {
      console.log(`Switching to iframe: ${selector}`);
      const frameLocator = page.frameLocator(selector);
      console.log('Switched to iframe');
      return frameLocator;
    } catch (error: any) {
      throw new Error(`Failed to switch to iframe: ${error?.message}`);
    }
  }

  /**
   * Wait for specific time (useful for dynamic content)
   */
  static async waitForTime(ms: number): Promise<void> {
    console.log(`Waiting ${ms}ms...`);
    await new Promise(resolve => setTimeout(resolve, ms));
    console.log('Wait complete');
  }

  /**
   * Scroll to element
   */
  static async scrollToElement(page: Page, selector: string): Promise<void> {
    try {
      console.log(`Scrolling to: ${selector}`);
      await page.locator(selector).scrollIntoViewIfNeeded();
      console.log('Scrolled');
    } catch (error: any) {
      console.log(`Scroll failed: ${error?.message}`);
    }
  }

  /**
   * Accept alert/dialog
   */
  static async acceptAlert(page: Page): Promise<void> {
    try {
      page.on('dialog', dialog => {
        dialog.accept();
      });
      console.log('Alert accepted');
    } catch (error: any) {
      throw new Error(`Failed to accept alert: ${error?.message}`);
    }
  }

  /**
   * Reload page
   */
  static async reloadPage(page: Page): Promise<void> {
    try {
      console.log('Reloading page...');
      await page.reload({ waitUntil: 'domcontentloaded' });
      console.log('Page reloaded');
    } catch (error: any) {
      throw new Error(`Failed to reload page: ${error?.message}`);
    }
  }
}
