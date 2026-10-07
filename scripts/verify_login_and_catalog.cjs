const { chromium } = require('../web/node_modules/@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('Navigating to login page...');
  await page.goto('https://localhost:5174/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // 1. Screenshot login page light mode
  await page.screenshot({ path: 'web/tests/login-enterprise-card-light.png' });
  console.log('Saved web/tests/login-enterprise-card-light.png');

  // 2. Click Provider role pill
  const providerPill = await page.$('button[role="tab"]:has-text("Provider"), button[role="tab"]:has-text("पार्टनर")');
  if (providerPill) {
    await providerPill.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'web/tests/login-provider-selected.png' });
    console.log('Saved web/tests/login-provider-selected.png');
  }

  // 3. Toggle dark mode
  const themeToggle = await page.$('button[aria-label*="dark"], button[aria-label*="theme"], button[title*="dark"], button[title*="theme"]');
  if (themeToggle) {
    await themeToggle.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'web/tests/login-enterprise-card-dark.png' });
    console.log('Saved web/tests/login-enterprise-card-dark.png');
    // Toggle back to light
    await themeToggle.click();
    await page.waitForTimeout(500);
  }

  // 4. Verify catalog sticky sidebar
  console.log('Navigating to #services...');
  await page.goto('https://localhost:5174/#services', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // Scroll down by 900px
  await page.evaluate(() => window.scrollBy(0, 900));
  await page.waitForTimeout(1000);

  await page.screenshot({ path: 'web/tests/catalog-services-sticky-verified.png' });
  console.log('Saved web/tests/catalog-services-sticky-verified.png');

  await browser.close();
})();
