#!/usr/bin/env node

/**
 * Report cleanup script
 * Removes old Allure reports and generates fresh ones
 * Keeps only the latest reports
 */

import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const ALLURE_RESULTS_DIR = path.join(process.cwd(), 'allure-results');
const ALLURE_REPORT_DIR = path.join(process.cwd(), 'allure-report');
const SCREENSHOTS_DIR = path.join(ALLURE_RESULTS_DIR, 'screenshots');
const VIDEOS_DIR = path.join(ALLURE_RESULTS_DIR, 'videos');
const REPORTS_DIR = path.join(process.cwd(), 'reports');
const CUCUMBER_REPORT = path.join(process.cwd(), 'cucumber-report.html');

/**
 * Remove directory recursively
 */
function removeDirectory(dirPath: string): void {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
    console.log(`Removed: ${dirPath}`);
  }
}

/**
 * Remove file
 */
function removeFile(filePath: string): void {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    console.log(`Removed: ${filePath}`);
  }
}

/**
 * Clean old reports
 */
function cleanOldReports(): void {
  console.log('\nCleaning old reports...\n');

  // Remove old Allure report
  removeDirectory(ALLURE_REPORT_DIR);

  // Remove old JSON results (but keep structure)
  const resultsFiles = fs.readdirSync(ALLURE_RESULTS_DIR).filter(f => f.endsWith('.json'));
  for (const file of resultsFiles) {
    removeFile(path.join(ALLURE_RESULTS_DIR, file));
  }

  // Remove old attachments
  ['screenshots', 'videos'].forEach(dir => {
    removeDirectory(path.join(ALLURE_RESULTS_DIR, dir));
  });

  // Remove old history
  removeDirectory(path.join(ALLURE_RESULTS_DIR, 'history'));

  // Remove old Cucumber reports
  removeFile(CUCUMBER_REPORT);
  removeDirectory(REPORTS_DIR);

  console.log('Old reports cleaned\n');
}

/**
 * Create required directories
 */
function createRequiredDirectories(): void {
  const dirs = [ALLURE_RESULTS_DIR, SCREENSHOTS_DIR, VIDEOS_DIR, REPORTS_DIR];
  
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`Created: ${dir}`);
    }
  }
}

/**
 * Main cleanup process
 */
function main(): void {
  try {
    console.log('\nReport Cleanup Script Starting...\n');

    // Clean old reports
    cleanOldReports();

    // Create required directories
    createRequiredDirectories();

    console.log('Cleanup complete! Ready for fresh test run.\n');
  } catch (error: any) {
    console.error(`Cleanup failed: ${error?.message}`);
    process.exit(1);
  }
}

// Run cleanup
main();
