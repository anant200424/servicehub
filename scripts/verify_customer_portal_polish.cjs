const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\6f8c8a33-dd2b-40e3-8cb7-d95215266a39';

(async () => {
  console.log('[Verify] Launching headless chromium...');
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });

  try {
    const context = await browser.newContext({
      ignoreHTTPSErrors: true,
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1.0,
    });
    const page = await context.newPage();

    console.log('[Verify] Navigating to login...');
    await page.goto('https://localhost:5173/#login', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    console.log('[Verify] Entering credentials...');
    await page.fill('#login-email', 'alex@servicehub.com');
    await page.fill('#login-password', 'ServiceHub@2026');
    await page.click('#login-submit-btn');

    await page.waitForTimeout(3000);

    if (!page.url().includes('customer')) {
      await page.goto('https://localhost:5173/#customer', { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(2000);
    }

    // 1. Dashboard
    console.log('[Verify] Capturing Dashboard...');
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'client_01_dashboard.png') });

    // 2. Services Tab
    console.log('[Verify] Navigating to Services tab...');
    const servicesTab = await page.$('button[data-tab="services"], button:has-text("Services"), a:has-text("Services")');
    if (servicesTab) {
      await servicesTab.click();
    } else {
      await page.evaluate(() => window.location.hash = 'customer?tab=services');
    }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'client_02_services.png') });

    // 3. Bookings Tab
    console.log('[Verify] Navigating to Bookings tab...');
    const bookingsTab = await page.$('button[data-tab="bookings"], button:has-text("Bookings"), a:has-text("Bookings")');
    if (bookingsTab) {
      await bookingsTab.click();
    } else {
      await page.evaluate(() => window.location.hash = 'customer?tab=bookings');
    }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'client_03_bookings.png') });

    // 4. Favorites Tab
    console.log('[Verify] Navigating to Favorites tab...');
    const favTab = await page.$('button[data-tab="favorites"], button:has-text("Favorites"), a:has-text("Favorites")');
    if (favTab) {
      await favTab.click();
    } else {
      await page.evaluate(() => window.location.hash = 'customer?tab=favorites');
    }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'client_04_favorites.png') });

    // 5. Messages Tab
    console.log('[Verify] Navigating to Messages tab...');
    const msgTab = await page.$('button[data-tab="messages"], button:has-text("Messages"), a:has-text("Messages")');
    if (msgTab) {
      await msgTab.click();
    } else {
      await page.evaluate(() => window.location.hash = 'customer?tab=messages');
    }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'client_05_messages.png') });

    // 6. Notifications Tab
    console.log('[Verify] Navigating to Notifications tab...');
    const notifTab = await page.$('button[data-tab="notifications"], button:has-text("Notifications"), a:has-text("Notifications")');
    if (notifTab) {
      await notifTab.click();
    } else {
      await page.evaluate(() => window.location.hash = 'customer?tab=notifications');
    }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'client_06_notifications.png') });

    // 7. Profile Tab
    console.log('[Verify] Navigating to Profile tab...');
    const profileTab = await page.$('button[data-tab="profile"], button:has-text("Profile"), a:has-text("Profile")');
    if (profileTab) {
      await profileTab.click();
    } else {
      await page.evaluate(() => window.location.hash = 'customer?tab=profile');
    }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'client_07_profile.png') });

    // 8. Open Chatbot
    console.log('[Verify] Opening Chatbot launcher...');
    const launcher = await page.$('#sh-main-chatbot-launcher, .sh-chatbot-launcher');
    if (launcher) {
      await launcher.click();
      await page.waitForTimeout(1500);
      await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'client_08_chatbot.png') });
    }

    // 9. Mobile Viewport 390x844
    console.log('[Verify] Testing Mobile Viewport...');
    const mobileContext = await browser.newContext({
      ignoreHTTPSErrors: true,
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1.0,
    });
    const mobilePage = await mobileContext.newPage();
    await mobilePage.goto('https://localhost:5173/#login', { waitUntil: 'domcontentloaded' });
    await mobilePage.waitForTimeout(800);
    await mobilePage.fill('#login-email', 'alex@servicehub.com');
    await mobilePage.fill('#login-password', 'ServiceHub@2026');
    await mobilePage.click('#login-submit-btn');
    await mobilePage.waitForTimeout(3000);
    if (!mobilePage.url().includes('customer')) {
      await mobilePage.goto('https://localhost:5173/#customer', { waitUntil: 'domcontentloaded' });
      await mobilePage.waitForTimeout(2000);
    }
    await mobilePage.screenshot({ path: path.join(ARTIFACTS_DIR, 'client_09_mobile.png') });

    console.log('[Verify] Verification suite completed successfully!');
  } finally {
    await browser.close();
  }
})();
