const { chromium } = require('../web/node_modules/@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.goto('https://localhost:5174/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#login-email', { timeout: 10000 });
  await page.fill('#login-email', 'admin@servicehub.com');
  await page.fill('#login-password', 'ServiceHub@2026');
  await page.click('#login-submit-btn');
  await page.waitForTimeout(2000);

  if (!page.url().includes('#admin')) {
    await page.goto('https://localhost:5174/#admin', { waitUntil: 'networkidle' });
  }

  // Ensure Dark Mode is toggled on
  const isDarkInitial = await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark');
  if (!isDarkInitial) {
    const themeBtn = await page.waitForSelector('button[title="Toggle Theme"]');
    await themeBtn.click();
    await page.waitForTimeout(800);
  }

  // 1. Transactions tab
  console.log('Testing Transactions Tab in Dark Mode...');
  await page.click('aside.sh-dashboard-sidebar-desktop button:has-text("Payments & Ledger")');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'web/tests/dark-tab-transactions.png' });

  // 2. Bookings tab
  console.log('Testing Bookings Tab in Dark Mode...');
  await page.click('aside.sh-dashboard-sidebar-desktop button:has-text("Bookings & Orders")');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'web/tests/dark-tab-bookings.png' });

  // 3. Operations tab
  console.log('Testing Operations Tab in Dark Mode...');
  await page.click('aside.sh-dashboard-sidebar-desktop button:has-text("Operations Center")');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'web/tests/dark-tab-operations.png' });

  // 4. Settings tab
  console.log('Testing Settings Tab in Dark Mode...');
  await page.click('aside.sh-dashboard-sidebar-desktop button:has-text("Platform Settings")');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'web/tests/dark-tab-settings.png' });

  await browser.close();
  console.log('All tab tests complete!');
})();
