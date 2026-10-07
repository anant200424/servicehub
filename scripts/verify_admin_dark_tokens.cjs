const { chromium } = require('../web/node_modules/@playwright/test');
const fs = require('fs');
const path = require('path');

(async () => {
  const screenshotsDir = path.join(__dirname, 'screenshots', 'admin_visual_verification');

  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  console.log('1. Navigating to login...');
  await page.goto('https://localhost:5173/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#login-email', { timeout: 10000 });

  await page.fill('#login-email', 'admin@servicehub.com');
  await page.fill('#login-password', 'ServiceHub@2026');
  await page.click('#login-submit-btn');

  await page.waitForTimeout(2000);
  if (!page.url().includes('#admin')) {
    await page.goto('https://localhost:5173/#admin', { waitUntil: 'networkidle' });
  }
  await page.waitForTimeout(1500);

  // Toggle dark mode via the header theme toggle
  console.log('2. Toggling dark mode...');
  const themeToggle = page.locator('button[aria-label*="theme" i], button[title*="theme" i], button:has(svg.lucide-moon), button:has(svg.lucide-sun)').first();
  if (await themeToggle.count() > 0) {
    await themeToggle.click();
    await page.waitForTimeout(1000);
  }

  // Screenshot Dark Mode Dashboard
  console.log('3. Capturing Dark Mode Dashboard...');
  await page.screenshot({ path: path.join(screenshotsDir, '10_dashboard_dark_1440.png'), fullPage: false });

  // Screenshot Dark Mode Operations
  console.log('4. Capturing Dark Mode Operations...');
  const opsNav = page.locator('button.sh-admin-nav-item:visible:has-text("Operations"), button.sh-admin-nav-item:visible:has-text("संचालन")').first();
  if (await opsNav.count() > 0) {
    await opsNav.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotsDir, '11_operations_dark_1440.png'), fullPage: false });
  }

  await browser.close();
  console.log('Dark mode verification complete!');
})();
