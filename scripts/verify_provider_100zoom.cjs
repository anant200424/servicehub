const { chromium } = require('../web/node_modules/@playwright/test');
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, 'screenshots', 'production_100zoom_final');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const ctx = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1.0,
    ignoreHTTPSErrors: true,
  });
  const page = await ctx.newPage();

  console.log('Navigating to login...');
  await page.goto('https://localhost:5173/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);

  const providerPill = await page.$('button[role="tab"]:has-text("Provider"), button[role="tab"]:has-text("पार्टनर")');
  if (providerPill) {
    await providerPill.click();
    await page.waitForTimeout(300);
  }
  await page.fill('#login-email', 'provider@servicehub.com');
  await page.fill('#login-password', 'ServiceHub@2026');
  await page.click('#login-submit-btn');
  await page.waitForTimeout(3000);

  if (!page.url().includes('provider')) {
    await page.goto('https://localhost:5173/#provider', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
  }

  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log(`[Provider 1366x768] scrollWidth: ${scrollWidth} vs innerWidth: 1366 -> Overflow: ${scrollWidth > 1366 ? 'YES' : 'NO'}`);
  await page.screenshot({ path: path.join(OUTPUT_DIR, 'provider_1366x768_laptop.png') });

  await browser.close();
  console.log('Provider test complete!');
})();
