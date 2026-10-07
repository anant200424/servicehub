const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\efccf0aa-e613-429c-9e03-9d616df9beee';

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  
  // Test 1: 1280x800 at 100% browser zoom
  const context1280 = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1.0, // Strict 100% baseline
  });
  const page = await context1280.newPage();

  await page.goto('https://localhost:5173/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.fill('#login-email', 'alex@servicehub.com');
  await page.fill('#login-password', 'ServiceHub@2026');
  await page.click('#login-submit-btn');
  // Wait for login and toast dismissal
  await page.waitForTimeout(4000);

  if (!page.url().includes('customer')) {
    await page.goto('https://localhost:5173/#customer', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
  }

  const screenshotPath1280 = path.join(ARTIFACTS_DIR, 'customer-dashboard-1280-100zoom.png');
  await page.screenshot({ path: screenshotPath1280 });
  console.log('Saved 1280x800 screenshot to:', screenshotPath1280);

  // Test 2: 1366x768 at 100% browser zoom
  const context1366 = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1.0, // Strict 100% baseline
  });
  const page1366 = await context1366.newPage();
  await page1366.goto('https://localhost:5173/#login', { waitUntil: 'domcontentloaded' });
  await page1366.waitForTimeout(800);
  await page1366.fill('#login-email', 'alex@servicehub.com');
  await page1366.fill('#login-password', 'ServiceHub@2026');
  await page1366.click('#login-submit-btn');
  await page1366.waitForTimeout(4000);
  if (!page1366.url().includes('customer')) {
    await page1366.goto('https://localhost:5173/#customer', { waitUntil: 'domcontentloaded' });
    await page1366.waitForTimeout(2000);
  }

  const screenshotPath1366 = path.join(ARTIFACTS_DIR, 'customer-dashboard-1366-100zoom.png');
  await page1366.screenshot({ path: screenshotPath1366 });
  console.log('Saved 1366x768 screenshot to:', screenshotPath1366);

  await browser.close();
  console.log('Clean screenshots captured!');
})();
