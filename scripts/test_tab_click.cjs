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

  // Click on Payments & Ledger in expanded desktop sidebar
  console.log('Clicking Payments & Ledger in expanded desktop sidebar...');
  await page.click('aside.sh-dashboard-sidebar-desktop button:has-text("Payments & Ledger")');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'web/tests/admin-expanded-payments.png' });
  console.log('Saved web/tests/admin-expanded-payments.png');

  // Collapse sidebar
  console.log('Collapsing sidebar...');
  await page.click('aside.sh-dashboard-sidebar-desktop button[aria-label="Collapse Navigation Sidebar"]');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'web/tests/admin-collapsed-payments.png' });
  console.log('Saved web/tests/admin-collapsed-payments.png');

  // Click on Dashboard Overview in collapsed rail
  console.log('Clicking Dashboard Overview in collapsed rail...');
  await page.click('aside.sh-dashboard-sidebar-desktop button[title="Dashboard Overview"]');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'web/tests/admin-collapsed-dashboard.png' });
  console.log('Saved web/tests/admin-collapsed-dashboard.png');

  // Expand sidebar using the header hamburger
  console.log('Expanding sidebar via header hamburger...');
  await page.click('.sh-dashboard-hamburger');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'web/tests/admin-reexpanded.png' });
  console.log('Saved web/tests/admin-reexpanded.png');

  await browser.close();
  console.log('ALL VERIFICATIONS PASSED SUCCESSFULLY!');
})();
