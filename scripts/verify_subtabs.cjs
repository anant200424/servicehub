const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1.0, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  await page.goto('https://localhost:5173/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  await page.fill('#login-email', 'admin@servicehub.com');
  await page.fill('#login-password', 'ServiceHub@2026');
  await page.click('#login-submit-btn');
  await page.waitForTimeout(2500);
  if (!page.url().includes('admin')) {
    await page.goto('https://localhost:5173/#admin');
    await page.waitForTimeout(1500);
  }
  
  // Click Bookings
  const bookingsBtn = await page.$('.sh-dashboard-sidebar-desktop button[title="Bookings"]');
  if (bookingsBtn) {
    await bookingsBtn.click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(__dirname, 'screenshots', 'production_100zoom_final', 'admin_bookings_1366x768.png') });
  }

  // Click Customers
  const customersBtn = await page.$('.sh-dashboard-sidebar-desktop button[title="Customers"]');
  if (customersBtn) {
    await customersBtn.click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(__dirname, 'screenshots', 'production_100zoom_final', 'admin_customers_1366x768.png') });
  }

  // Click Specialists
  const specialistsBtn = await page.$('.sh-dashboard-sidebar-desktop button[title="Specialists"]');
  if (specialistsBtn) {
    await specialistsBtn.click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(__dirname, 'screenshots', 'production_100zoom_final', 'admin_specialists_1366x768.png') });
  }

  await browser.close();
  console.log('Subtabs screenshot done');
})();
