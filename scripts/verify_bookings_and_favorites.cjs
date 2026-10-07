const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\6f8c8a33-dd2b-40e3-8cb7-d95215266a39';

async function runAudit() {
  console.log('🚀 Running My Bookings & Favorites Audit at 100% Zoom...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1, // 100% desktop scale
    ignoreHTTPSErrors: true,
  });

  await context.addInitScript(() => {
    localStorage.setItem('sh_user', JSON.stringify({
      id: 'usr_cust_01',
      email: 'alex@servicehub.com',
      firstName: 'Alex',
      lastName: 'Morgan',
      role: 'CUSTOMER',
    }));
    localStorage.setItem('sh_token', 'mock_token_for_verification');
  });

  try {
    const page = await context.newPage();
    console.log('Navigating to https://localhost:5173/#customer ...');
    try {
      await page.goto('https://localhost:5173/#customer', { waitUntil: 'networkidle', timeout: 15000 });
    } catch {
      await page.goto('http://localhost:5173/#customer', { waitUntil: 'networkidle', timeout: 15000 });
    }
    await page.waitForTimeout(2000);

    // 1. Navigate to My Bookings tab
    console.log('Clicking My Bookings tab...');
    const bookingsNav = page.locator('button:has-text("My Bookings")').first();
    await bookingsNav.click();
    await page.waitForTimeout(1500);

    // Capture My Bookings overview
    const bookingsOverviewPath = path.join(ARTIFACTS_DIR, 'customer_bookings_balanced.png');
    await page.screenshot({ path: bookingsOverviewPath });
    console.log('Saved Bookings Overview to:', bookingsOverviewPath);

    // 2. Hover / click transaction ID format menu on booking card
    console.log('Testing receipt format dropdown...');
    const txChip = page.locator('span:has-text("BK-2026")').first();
    await txChip.hover();
    await page.waitForTimeout(500);

    // Also click to ensure it's firmly open
    await txChip.click();
    await page.waitForTimeout(600);

    const formatDropdownPath = path.join(ARTIFACTS_DIR, 'customer_bookings_format_dropdown.png');
    await page.screenshot({ path: formatDropdownPath });
    console.log('Saved Format Dropdown screenshot to:', formatDropdownPath);

    // 3. Navigate to Favorites tab
    console.log('Clicking Favorites tab in sidebar...');
    const favoritesNav = page.locator('button:has-text("Favorites")').first();
    await favoritesNav.click();
    await page.waitForTimeout(1500);

    // Capture Favorites tab
    const favoritesPath = path.join(ARTIFACTS_DIR, 'customer_favorites_compact_100pct.png');
    await page.screenshot({ path: favoritesPath });
    console.log('Saved Favorites screenshot to:', favoritesPath);

    console.log('✅ Audit finished successfully!');
  } catch (err) {
    console.error('Audit failed:', err);
  } finally {
    await browser.close();
  }
}

runAudit();
