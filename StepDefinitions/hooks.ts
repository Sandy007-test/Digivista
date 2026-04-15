import { Before, After, AfterStep, Status, World, setWorldConstructor } from '@cucumber/cucumber';
import { chromium, request, Browser, Page, BrowserContext, APIRequestContext } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { Environment } from '../utils/Environment';
import { BrowserUtils } from '../utils/BrowserUtils';

// Create custom World class to hold context
class TestWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  apiRequest?: APIRequestContext;
  isApiScenario?: boolean;
  isUiScenario?: boolean;
  videoFile?: string;
  lastApiResponse?: any;
  lastResponseBody?: string;
  apiRequestData?: any;
  apiResponse?: any;
  apiResponseBody?: string;
}

// Set World class
setWorldConstructor(TestWorld as any);

// Directory configuration
const VIDEOS_DIR = path.join(process.cwd(), 'allure-results', 'videos');
const SCREENSHOTS_DIR = path.join(process.cwd(), 'allure-results', 'screenshots');

function ensureDirectory(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

ensureDirectory(VIDEOS_DIR);
ensureDirectory(SCREENSHOTS_DIR);

function getLatestVideoPath(): string | undefined {
  try {
    const latest = fs
      .readdirSync(VIDEOS_DIR)
      .filter((file) => file.endsWith('.webm'))
      .map((filename) => ({
        filepath: path.join(VIDEOS_DIR, filename),
        modifiedAt: fs.statSync(path.join(VIDEOS_DIR, filename)).mtime.getTime()
      }))
      .sort((a, b) => b.modifiedAt - a.modifiedAt)[0];

    return latest?.filepath;
  } catch {
    return undefined;
  }
}

/**
 * BEFORE SCENARIO: Initialize browser with video recording and navigate to base URL + login
 */
Before({ timeout: 60000 }, async function (scenario) {
  try {
    Environment.printConfig();
    console.log(`\n Starting Scenario: ${scenario.pickle.name}\n`);

    const tags = (scenario.pickle.tags || []).map((tag: any) => tag.name);
    this.isApiScenario = tags.includes('@api');
    this.isUiScenario = tags.includes('@ui');

    // Setup API request context for backend calls
    const apiBaseUrl = this.isApiScenario ? Environment.API_BASE_URL : Environment.BASE_URL;
    this.apiRequest = await request.newContext({
      baseURL: apiBaseUrl,
      ignoreHTTPSErrors: true,
      extraHTTPHeaders: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    if (this.isUiScenario) {
      this.browser = await chromium.launch({
        headless: Environment.HEADLESS_MODE,
      });

      const contextOptions: any = Environment.CAPTURE_VIDEOS
        ? { recordVideo: { dir: VIDEOS_DIR } }
        : {};

      this.context = await this.browser.newContext(contextOptions);
      this.page = await this.context.newPage();
      this.page.setDefaultTimeout(Environment.ELEMENT_WAIT_TIMEOUT);

      console.log('Browser initialized');
      try {
        await BrowserUtils.navigateToUrl(this.page, Environment.BASE_URL, Environment.NAVIGATION_TIMEOUT);
      } catch (navError: any) {
        throw new Error(
          `Environment unavailable: cannot reach ${Environment.BASE_URL}. ` +
          `Please verify VPN/network access and that the app is up. Original error: ${navError?.message}`
        );
      }

      const currentUrl = await BrowserUtils.getCurrentUrl(this.page);
      console.log(`Current URL after Before hook navigation: ${currentUrl}`);
    } else {
      console.log('API scenario detected; skipping UI browser launch');
    }

  } catch (error: any) {
    console.log(`Failed to initialize scenario: ${error?.message}`);
    throw error;
  }
});

/**
 * AFTER EACH STEP: Capture and attach screenshot to Allure
 */
AfterStep({ timeout: 15000 }, async function (result: any) {
  try {
    if (!Environment.CAPTURE_SCREENSHOTS || !this.page || this.page.isClosed?.()) {
      return;
    }

    const stepName = result.pickleStep?.text || 'unknown-step';
    const stepStatus = result.result?.status;
    const isPassed = stepStatus === Status.PASSED || stepStatus === 'PASSED';
    const statusIcon = isPassed ? 'yes' : 'no';
    const safeStepName = stepName
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
      .replace(/\s+/g, '_');

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${statusIcon}_${safeStepName}_${timestamp}.png`;
    const filepath = path.join(SCREENSHOTS_DIR, filename);

    await this.page.screenshot({
      path: filepath,
      fullPage: Environment.SCREENSHOT_FULL_PAGE
    });
    console.log(`  Screenshot: ${filename}`);

    try {
      const screenshotBuffer = fs.readFileSync(filepath);
      this.attach(screenshotBuffer, 'image/png');
    } catch (attachError: any) {
      // Continue if attachment fails
      console.log(`Could not attach screenshot: ${attachError?.message}`);
    }
  } catch (error: any) {
    // Silently ignore screenshot errors
  }
});

/**
 * AFTER SCENARIO: Cleanup and attach video to Allure
 */
After({ timeout: 30000 }, async function (scenario) {
  try {
    const status = scenario.result?.status === Status.PASSED ? ' PASSED' : ' FAILED';
    console.log(`\nScenario ${status}: ${scenario.pickle.name}\n`);

    if (this.page) {
      try {
        await this.page.close();
      } catch {
        // ignore
      }
    }

    if (this.context) {
      await this.context.close().catch(() => {});
    }

    if (this.browser) {
      await this.browser.close().catch(() => {});
    }

    if (Environment.CAPTURE_VIDEOS) {
      const videoPath = getLatestVideoPath();
      if (videoPath && fs.existsSync(videoPath)) {
        try {
          const videoBuffer = fs.readFileSync(videoPath);
          this.attach(videoBuffer, 'video/webm');
          console.log(`  Video attached: ${path.basename(videoPath)}`);
        } catch (error: any) {
          console.log(`Could not attach video: ${error?.message}`);
        }
      }
    }

    if (this.apiRequest) {
      await this.apiRequest.dispose().catch(() => {});
    }
  } catch (error: any) {
    console.log(`Cleanup error: ${error?.message}`);
  }
});
