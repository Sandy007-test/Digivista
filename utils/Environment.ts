import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/**
 * Environment configuration manager
 */
export class Environment {
  // Application URLs
  static readonly BASE_URL = process.env.DIGIVISTA_BASE_URL || 'https://digivista-test.vertiv.com/DigivistaDocumentManagementSystem';
  static readonly API_BASE_URL = process.env.API_BASE_URL || 'https://digivista-test.vertiv.com/api';
  
  // Login Credentials
  static readonly USERNAME = process.env.LOGIN_USERNAME || 'swapan';
  static readonly PASSWORD = process.env.LOGIN_PASSWORD || 'Vertiv@2026';

  // Browser Configuration
  static readonly HEADLESS_MODE = process.env.HEADLESS_MODE === 'true' || false;
  static readonly BROWSER = process.env.BROWSER || 'chromium';

  // Timeouts
  static readonly PAGE_LOAD_TIMEOUT = Number(process.env.PAGE_LOAD_TIMEOUT ?? 45000);
  static readonly ELEMENT_WAIT_TIMEOUT = parseInt(process.env.ELEMENT_WAIT_TIMEOUT || '30000', 10);
  static readonly NAVIGATION_TIMEOUT = parseInt(process.env.NAVIGATION_TIMEOUT || '45000', 10);

  // API path config
  static readonly API_BASE_PATH = process.env.API_BASE_PATH || '/api';

  // Screenshots & Videos
  static readonly CAPTURE_SCREENSHOTS = process.env.CAPTURE_SCREENSHOTS === 'true';
  static readonly CAPTURE_VIDEOS = process.env.CAPTURE_VIDEOS !== 'false';
  static readonly SCREENSHOT_FULL_PAGE = process.env.SCREENSHOT_FULL_PAGE !== 'false';

  // Reports
  static readonly REPORT_CLEANUP = process.env.REPORT_CLEANUP === 'true';
  static readonly KEEP_LATEST_REPORTS_ONLY = process.env.KEEP_LATEST_REPORTS_ONLY === 'true';

  // Logging
  static readonly LOG_LEVEL = process.env.LOG_LEVEL || 'info';

  /**
   * Validate required environment variables
   */
  static validateConfig(): void {
    const requiredVars = ['LOGIN_USERNAME', 'LOGIN_PASSWORD'];
    const missing: string[] = [];

    for (const envVar of requiredVars) {
      if (!process.env[envVar]) {
        missing.push(envVar);
      }
    }

    if (missing.length > 0) {
      console.warn(`Missing environment variables: ${missing.join(', ')}`);
      console.warn('Please update .env file with required credentials');
      if (process.env.NODE_ENV === 'production') {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
      }
    }
  }

  /**
   * Get all configuration as object
   */
  static getConfig() {
    return {
      baseUrl: this.BASE_URL,
      username: this.USERNAME,
      password: this.PASSWORD,
      headless: this.HEADLESS_MODE,
      browser: this.BROWSER,
      timeouts: {
        pageLoad: this.PAGE_LOAD_TIMEOUT,
        elementWait: this.ELEMENT_WAIT_TIMEOUT,
        navigation: this.NAVIGATION_TIMEOUT,
      },
      capture: {
        screenshots: this.CAPTURE_SCREENSHOTS,
        videos: this.CAPTURE_VIDEOS,
        fullPage: this.SCREENSHOT_FULL_PAGE,
      },
      reports: {
        cleanup: this.REPORT_CLEANUP,
        keepLatestOnly: this.KEEP_LATEST_REPORTS_ONLY,
      },
      logging: {
        level: this.LOG_LEVEL,
      },
    };
  }

  /**
   * Print configuration to console (without sensitive data)
   */
  static printConfig(): void {
    console.log('\nTest Configuration:');
    console.log(`   Base URL: ${this.BASE_URL}`);
    console.log(`   Browser: ${this.BROWSER}`);
    console.log(`   Headless: ${this.HEADLESS_MODE}`);
    console.log(`   Capture Screenshots: ${this.CAPTURE_SCREENSHOTS}`);
    console.log(`   Capture Videos: ${this.CAPTURE_VIDEOS}`);
    console.log(`   Report Cleanup: ${this.REPORT_CLEANUP}`);
    console.log('Configuration loaded\n');
  }
}

// Validate on module load
Environment.validateConfig();
