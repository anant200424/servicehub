const { chromium } = require('../web/node_modules/@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('Navigating to login page...');
  await page.goto('https://localhost:5174/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#login-email', { timeout: 10000 });
  await page.waitForTimeout(500);

  // Fill in admin credentials
  console.log('Filling admin credentials...');
  await page.click('#login-email');
  await page.fill('#login-email', 'admin@servicehub.com');
  await page.click('#login-password');
  await page.fill('#login-password', 'ServiceHub@2026');
  await page.waitForTimeout(500);

  console.log('Submitting login form...');
  await page.click('#login-submit-btn');

  // Wait for redirect to admin or hash change
  await page.waitForTimeout(2500);
  console.log('Current URL after login:', page.url());

  if (!page.url().includes('#admin')) {
    console.log('Navigating directly to #admin...');
    await page.goto('https://localhost:5174/#admin', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
  }

  // 1. Screenshot with expanded sidebar
  await page.screenshot({ path: 'web/tests/admin-sidebar-expanded.png' });
  console.log('Saved web/tests/admin-sidebar-expanded.png');

  // 2. Collapse sidebar
  console.log('Collapsing sidebar...');
  const collapseBtn = await page.$('button[aria-label="Collapse Navigation Sidebar"]');
  if (collapseBtn) {
    await collapseBtn.click();
    console.log('Clicked collapse button');
  } else {
    const hamburgerBtn = await page.$('.sh-dashboard-hamburger');
    if (hamburgerBtn) {
      await hamburgerBtn.click();
      console.log('Clicked hamburger button');
    }
  }

  await page.waitForTimeout(1000);

  // 3. Screenshot with collapsed sidebar
  await page.screenshot({ path: 'web/tests/admin-sidebar-collapsed.png' });
  console.log('Saved web/tests/admin-sidebar-collapsed.png');

  // 4. Click Transactions tab ($) in collapsed rail
  console.log('Clicking Transactions ($) in collapsed rail...');
  const txBtn = await page.$('button[title*="Payments"], button[title*="भुगतान"]');
  if (txBtn) {
    await txBtn.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'web/tests/admin-sidebar-collapsed-transactions.png' });
    console.log('Saved web/tests/admin-sidebar-collapsed-transactions.png');
  }

  await browser.close();
  console.log('Done!');
})();
