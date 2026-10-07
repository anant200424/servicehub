const { chromium } = require('../web/node_modules/@playwright/test');
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, 'screenshots', 'production_100zoom_final');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const VIEWPORTS = [
  { name: '1366x768_laptop', width: 1366, height: 768 },
  { name: '1440x900_desktop', width: 1440, height: 900 },
  { name: '1024x768_tablet', width: 1024, height: 768 },
  { name: '390x844_mobile', width: 390, height: 844 },
];

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });

  // 1. PUBLIC LANDING PAGE
  console.log('--- Testing Public Landing Page at 100% Zoom ---');
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1.0,
      ignoreHTTPSErrors: true,
    });
    const page = await ctx.newPage();
    await page.goto('https://localhost:5173/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    console.log(`[Landing ${vp.name}] scrollWidth: ${scrollWidth} vs innerWidth: ${vp.width} -> Overflow: ${scrollWidth > vp.width ? 'YES' : 'NO'}`);
    await page.screenshot({ path: path.join(OUTPUT_DIR, `landing_${vp.name}.png`) });
    await ctx.close();
  }

  // 2. CUSTOMER PORTAL
  console.log('--- Testing Customer Portal at 100% Zoom ---');
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1.0,
      ignoreHTTPSErrors: true,
    });
    const page = await ctx.newPage();
    await page.goto('https://localhost:5173/#login', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    await page.fill('#login-email', 'alex@servicehub.com');
    await page.fill('#login-password', 'ServiceHub@2026');
    await page.click('#login-submit-btn');
    await page.waitForTimeout(3000);
    if (!page.url().includes('customer')) {
      await page.goto('https://localhost:5173/#customer', { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1500);
    }
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    console.log(`[Customer ${vp.name}] scrollWidth: ${scrollWidth} vs innerWidth: ${vp.width} -> Overflow: ${scrollWidth > vp.width ? 'YES' : 'NO'}`);
    await page.screenshot({ path: path.join(OUTPUT_DIR, `customer_${vp.name}.png`) });
    await ctx.close();
  }

  // 3. ADMIN PORTAL
  console.log('--- Testing Admin Portal at 100% Zoom ---');
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1.0,
      ignoreHTTPSErrors: true,
    });
    const page = await ctx.newPage();
    await page.goto('https://localhost:5173/#login', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    await page.fill('#login-email', 'admin@servicehub.com');
    await page.fill('#login-password', 'ServiceHub@2026');
    await page.click('#login-submit-btn');
    await page.waitForTimeout(3000);
    if (!page.url().includes('admin')) {
      await page.goto('https://localhost:5173/#admin', { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1500);
    }
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    console.log(`[Admin ${vp.name}] scrollWidth: ${scrollWidth} vs innerWidth: ${vp.width} -> Overflow: ${scrollWidth > vp.width ? 'YES' : 'NO'}`);
    await page.screenshot({ path: path.join(OUTPUT_DIR, `admin_${vp.name}.png`) });
    await ctx.close();
  }

  await browser.close();
  console.log('=== All 100% zoom tests completed successfully! ===');
})();
