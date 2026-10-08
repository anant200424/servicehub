const { chromium } = require('../web/node_modules/@playwright/test');
const fs = require('fs');
const path = require('path');

(async () => {
  const screenshotsDir = path.join(__dirname, 'screenshots', 'order_statistics_redesign');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  console.log('Navigating to login...');
  await page.goto('https://localhost:5173/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#login-email', { timeout: 10000 });

  await page.fill('#login-email', 'admin@servicehub.com');
  await page.fill('#login-password', 'ServiceHub@2026');
  await page.click('#login-submit-btn');

  await page.waitForTimeout(2000);
  if (!page.url().includes('#admin')) {
    await page.goto('https://localhost:5173/#admin', { waitUntil: 'networkidle' });
  }
  await page.waitForTimeout(2000);

  // Locate the Order Statistics card
  const chartCard = page.locator('div.sh-admin-card:has-text("Order Statistics")').first();
  await chartCard.waitFor({ state: 'visible', timeout: 8000 });

  // 1. Capture Order Statistics in Light Mode
  console.log('Capturing Order Statistics Light Mode...');
  await chartCard.screenshot({ path: path.join(screenshotsDir, 'order_statistics_light.png') });

  // 2. Hover over October bar to check tooltip & interactive state
  console.log('Hovering over October column...');
  const octGroup = chartCard.locator('svg g[style*="cursor: pointer"]').nth(9);
  if (await octGroup.count() > 0) {
    await octGroup.hover();
    await page.waitForTimeout(500);
    await chartCard.screenshot({ path: path.join(screenshotsDir, 'order_statistics_hover_oct.png') });
  }

  // 3. Click on "Gross GMV" tab
  console.log('Clicking Gross GMV tab...');
  const gmvBtn = chartCard.locator('button:has-text("Gross GMV")').first();
  if (await gmvBtn.count() > 0) {
    await gmvBtn.click();
    await page.waitForTimeout(600);
    await chartCard.screenshot({ path: path.join(screenshotsDir, 'gross_gmv_spline_light.png') });
  }

  // 4. Switch back to Order Statistics
  const orderStatsBtn = chartCard.locator('button:has-text("Order Statistics")').first();
  await orderStatsBtn.click();
  await page.waitForTimeout(500);

  // 5. Toggle Dark Mode
  console.log('Enabling Dark Mode...');
  const themeBtn = page.locator('button[title*="Theme"], button[title*="थीम"]').first();
  if (await themeBtn.count() > 0) {
    await themeBtn.click();
    await page.waitForTimeout(600);
  } else {
    await page.evaluate(() => {
      localStorage.setItem('sh_theme', 'dark');
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.classList.add('dark');
    });
    await page.waitForTimeout(600);
  }
  await chartCard.screenshot({ path: path.join(screenshotsDir, 'order_statistics_dark.png') });

  console.log('Verification finished! Screenshots saved in:', screenshotsDir);
  await browser.close();
})();
