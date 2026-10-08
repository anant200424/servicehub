const { chromium } = require('../web/node_modules/@playwright/test');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  console.log('Navigating to login...');
  await page.goto('https://localhost:5173/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  await page.fill('input[type="email"]', 'admin@servicehub.com');
  await page.fill('input[type="password"]', 'ServiceHub@2026');
  await page.click('#login-submit-btn');

  await page.waitForTimeout(2000);
  if (!page.url().includes('admin')) {
    await page.goto('https://localhost:5173/#admin', { waitUntil: 'domcontentloaded' });
  }
  await page.waitForTimeout(1500);

  const analyticsNav = page.locator('button:has-text("Analytics"), button:has-text("एनालिटिक्स")').first();
  if (await analyticsNav.count() > 0) {
    console.log('Clicking Analytics tab...');
    await analyticsNav.click();
    await page.waitForTimeout(1500);
  }

  const outDir = path.join(__dirname, 'screenshots');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const screenshotPath = path.join(outDir, 'admin_analytics_tab.png');
  await page.screenshot({ path: screenshotPath });
  console.log('Saved analytics screenshot to:', screenshotPath);

  await browser.close();
})();
