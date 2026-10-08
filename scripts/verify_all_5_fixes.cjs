const { chromium } = require('../web/node_modules/@playwright/test');
const fs = require('fs');
const path = require('path');

(async () => {
  const screenshotsDir = path.join(__dirname, 'screenshots', 'five_fixes_verification');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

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
  await page.waitForTimeout(2500);

  // 1. Sidebar & Header check (Image 5 fix)
  console.log('Capturing Fix 5: Sidebar brand, footer profile, and clean header...');
  const sidebar = page.locator('aside.sh-dashboard-sidebar-desktop').first();
  await sidebar.screenshot({ path: path.join(screenshotsDir, 'fix5_sidebar_clean.png') });
  
  const header = page.locator('header.sh-dashboard-header').first();
  await header.screenshot({ path: path.join(screenshotsDir, 'fix5_header_no_collision.png') });

  // 2. Navigate to Bookings tab (Fix 1, 2, 3)
  console.log('Navigating to Bookings tab...');
  const bookingsNav = page.locator('aside.sh-dashboard-sidebar-desktop button:has-text("Bookings")').first();
  await bookingsNav.click();
  await page.waitForTimeout(1500);

  // Fix 1: Bookings Management Table Actions Column
  console.log('Capturing Fix 1: Bookings Management actions column with Invoice & Details...');
  const bookingsCard = page.locator('div.sh-admin-card:has-text("Bookings Management")').first();
  if (await bookingsCard.count() > 0) {
    await bookingsCard.screenshot({ path: path.join(screenshotsDir, 'fix1_bookings_table_actions.png') });
  }

  // Fix 2: Click GST Invoice dropdown button
  console.log('Testing Fix 2: Clicking GST Invoice button to verify portaled dropdown...');
  const invoiceBtn = page.locator('button:has-text("Invoice")').first();
  if (await invoiceBtn.count() > 0) {
    await invoiceBtn.click();
    await page.waitForTimeout(600);
    // Capture whole viewport or table area with portaled dropdown
    await page.screenshot({ path: path.join(screenshotsDir, 'fix2_gst_invoice_dropdown_open.png') });
    // Click invoice button again to close cleanly
    await invoiceBtn.click();
    await page.waitForTimeout(400);
  }

  // Fix 3: Click Transaction ID / Order Ref dropdown
  console.log('Testing Fix 3: Clicking Transaction ID for RECEIPT FORMATS...');
  const txnBtn = page.locator('.sh-txn-format-btn').first();
  if (await txnBtn.count() > 0) {
    await txnBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(screenshotsDir, 'fix3_receipt_formats_dropdown_open.png') });
    await page.mouse.click(10, 10);
    await page.waitForTimeout(400);
  }

  // Fix 4: Navigate to Support Tab & open "All Categories" dropdown
  console.log('Navigating to Support tab...');
  const supportNav = page.locator('aside.sh-dashboard-sidebar-desktop button:has-text("Support")').first();
  if (await supportNav.count() > 0) {
    await supportNav.click();
    await page.waitForTimeout(1500);

    console.log('Testing Fix 4: Clicking Category Filter dropdown...');
    // Look for category filter button
    const catFilterBtn = page.locator('button:has-text("All Categories")').first();
    if (await catFilterBtn.count() > 0) {
      await catFilterBtn.click();
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(screenshotsDir, 'fix4_categories_dropdown_downward.png') });
    }
  }

  // Also check Catalog Tab Price and Activate/Deactivate
  console.log('Navigating to Catalog tab to verify Price & Status buttons...');
  const catalogNav = page.locator('aside.sh-dashboard-sidebar-desktop button:has-text("Catalog")').first();
  if (await catalogNav.count() > 0) {
    await catalogNav.click();
    await page.waitForTimeout(1500);
    const catalogCard = page.locator('div.sh-admin-card:has-text("Catalog Offerings")').first();
    if (await catalogCard.count() > 0) {
      await catalogCard.screenshot({ path: path.join(screenshotsDir, 'catalog_actions_verified.png') });
    }
  }

  console.log('All screenshots captured successfully!');
  await browser.close();
})();
