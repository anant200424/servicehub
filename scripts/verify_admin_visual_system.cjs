const { chromium } = require('../web/node_modules/@playwright/test');
const fs = require('fs');
const path = require('path');

(async () => {
  const screenshotsDir = path.join(__dirname, 'screenshots', 'admin_visual_verification');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  
  // 1. Standard 1440x900 at 100% zoom
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1, // 100% zoom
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
  await page.waitForTimeout(1500);

  // Check horizontal overflow
  const checkOverflow = async (label) => {
    const isOverflowing = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth;
    });
    console.log(`[${label}] Horizontal overflow: ${isOverflowing ? 'YES (ISSUE!)' : 'NO (CLEAN)'}`);
    return isOverflowing;
  };

  // Capture Dashboard Overview
  console.log('2. Capturing Dashboard Overview (1440x900)...');
  await checkOverflow('1440x900 Dashboard Overview');
  await page.screenshot({ path: path.join(screenshotsDir, '01_dashboard_overview_1440.png'), fullPage: false });

  // Switch to Operations Tab
  console.log('3. Navigating to Operations...');
  const opsNav = page.locator('button.sh-admin-nav-item:visible:has-text("Operations"), button.sh-admin-nav-item:visible:has-text("संचालन")').first();
  if (await opsNav.count() > 0) {
    await opsNav.click();
    await page.waitForTimeout(1200);
    await checkOverflow('Operations Tab');
    await page.screenshot({ path: path.join(screenshotsDir, '02_operations_tab_1440.png'), fullPage: false });
  }

  // Switch to Analytics Tab
  console.log('4. Navigating to Analytics...');
  const analyticsNav = page.locator('button.sh-admin-nav-item:visible:has-text("Analytics"), button.sh-admin-nav-item:visible:has-text("एनालिटिक्स")').first();
  if (await analyticsNav.count() > 0) {
    await analyticsNav.click();
    await page.waitForTimeout(1200);
    await checkOverflow('Analytics Tab');
    await page.screenshot({ path: path.join(screenshotsDir, '03_analytics_tab_1440.png'), fullPage: false });
  }

  // Switch to Bookings Tab
  console.log('5. Navigating to Bookings...');
  const bookingsNav = page.locator('button.sh-admin-nav-item:visible:has-text("Bookings"), button.sh-admin-nav-item:visible:has-text("बुकिंग्स")').first();
  if (await bookingsNav.count() > 0) {
    await bookingsNav.click();
    await page.waitForTimeout(1200);
    await checkOverflow('Bookings Tab');
    await page.screenshot({ path: path.join(screenshotsDir, '04_bookings_tab_1440.png'), fullPage: false });
  }

  // Switch to Specialists & KYC
  console.log('6. Navigating to Specialists...');
  const providersNav = page.locator('button.sh-admin-nav-item:visible:has-text("Specialists"), button.sh-admin-nav-item:visible:has-text("विशेषज्ञ")').first();
  if (await providersNav.count() > 0) {
    await providersNav.click();
    await page.waitForTimeout(1200);
    await checkOverflow('Specialists Tab');
    await page.screenshot({ path: path.join(screenshotsDir, '05_specialists_tab_1440.png'), fullPage: false });

    // Click KYC Subtab if present
    const kycBtn = page.locator('button.sh-admin-subtab-btn:visible:has-text("KYC"), button.sh-admin-subtab-btn:visible:has-text("केवाईसी")').first();
    if (await kycBtn.count() > 0) {
      await kycBtn.click();
      await page.waitForTimeout(1200);
      await checkOverflow('KYC Subtab');
      await page.screenshot({ path: path.join(screenshotsDir, '06_kyc_subtab_1440.png'), fullPage: false });
    }
  }

  // 1920x1080 Full HD Check
  console.log('7. Testing 1920x1080 Full HD...');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.waitForTimeout(600);
  await checkOverflow('1920x1080 Resolution');
  await page.screenshot({ path: path.join(screenshotsDir, '07_fullhd_1920.png'), fullPage: false });

  // 1024x768 Tablet Check
  console.log('8. Testing 1024x768 Tablet...');
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForTimeout(600);
  await checkOverflow('1024x768 Tablet');
  await page.screenshot({ path: path.join(screenshotsDir, '08_tablet_1024.png'), fullPage: false });

  // 390x844 Mobile View Check
  console.log('9. Testing 390x844 Mobile...');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  await checkOverflow('390x844 Mobile');
  await page.screenshot({ path: path.join(screenshotsDir, '09_mobile_390.png'), fullPage: false });

  await browser.close();
  console.log('Visual verification finished successfully!');
})();
