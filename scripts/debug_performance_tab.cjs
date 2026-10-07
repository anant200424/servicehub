const { chromium } = require('../web/node_modules/@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', msg => {
    console.log(`[CONSOLE ${msg.type()}]:`, msg.text());
  });
  page.on('pageerror', err => {
    console.log('[PAGE ERROR]:', err.stack || err.message);
  });

  await page.goto('https://localhost:5174/#login');
  await page.waitForTimeout(1000);
  const pill = await page.$('button[role="tab"]:has-text("Provider"), button[role="tab"]:has-text("पार्टनर")');
  if (pill) await pill.click();
  await page.click('#login-submit-btn');
  await page.waitForTimeout(2000);

  console.log('Navigating to performance tab...');
  await page.click('#provider-nav-desktop-performance');
  await page.waitForTimeout(2000);
  await browser.close();
})();
