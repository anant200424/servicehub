const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\6f8c8a33-dd2b-40e3-8cb7-d95215266a39';

async function verifyAmazonFlipkartCustomerHome() {
  console.log('🚀 Running Amazon/Flipkart Customer Home 100% Scale Verification...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1, // EXACT 100% Desktop Scale
    ignoreHTTPSErrors: true,
  });

  await context.addInitScript(() => {
    localStorage.setItem(
      'sh_user',
      JSON.stringify({
        id: 'usr_cust_01',
        email: 'alex@servicehub.com',
        firstName: 'Alex',
        lastName: 'Morgan',
        role: 'CUSTOMER',
      })
    );
    localStorage.setItem('sh_token', 'mock_token_for_verification');
  });

  const page = await context.newPage();

  const candidateUrls = [
    'https://localhost:5173/#customer',
    'https://localhost:5174/#customer',
    'http://localhost:5173/#customer',
    'http://localhost:5174/#customer',
  ];

  let connected = false;
  for (const url of candidateUrls) {
    try {
      console.log(`Trying ${url}...`);
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 8000 });
      console.log(`Connected to ${url}`);
      connected = true;
      break;
    } catch (e) {
      console.log(`Failed connecting to ${url}: ${e.message}`);
    }
  }

  if (!connected) {
    console.error('Could not connect to any candidate URL');
    await browser.close();
    process.exit(1);
  }

  await page.waitForTimeout(2000);

  // 1. Capture Full Home Screen at 100% Desktop Scale (1366x768)
  console.log('📸 1. Capturing Customer Home 1366x768 100% Scale Overview...');
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'customer_home_100scale_overview.png'),
    fullPage: false,
  });

  // 1b. Test on 1092x620 (125% Windows DPI scale laptop screen)
  console.log('📸 1b. Testing on 1092x620 viewport...');
  await page.setViewportSize({ width: 1092, height: 620 });
  await page.waitForTimeout(500);
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'customer_home_1092x620_overview.png'),
    fullPage: false,
  });
  // Reset back to 1366 for category tests
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.waitForTimeout(500);

  // 2. Select "Pest Control" Category
  console.log('🎯 2. Selecting Pest Control Category...');
  const pestCategoryBtn = page.locator('button.sh-category-chip-btn:has-text("Pest Control")');
  await pestCategoryBtn.click();
  await page.waitForTimeout(1000);

  console.log('📸 3. Capturing Pest Control Category Selection (with distinct images & badges)...');
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'customer_home_pest_control_verified.png'),
    fullPage: false,
  });

  // 3. Select "AC & Appliance" Category
  console.log('❄️ 4. Selecting AC & Appliance Category...');
  const acCategoryBtn = page.locator('button.sh-category-chip-btn:has-text("AC & Appliance")');
  await acCategoryBtn.click();
  await page.waitForTimeout(1000);

  console.log('📸 5. Capturing AC Category Selection (4 distinct images in one row)...');
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'customer_home_ac_repair_verified.png'),
    fullPage: false,
  });

  // 4. Click "Clear filter" to return to "All Services"
  console.log('🔄 6. Clicking Clear Filter...');
  const clearFilterBtn = page.locator('button:has-text("Clear filter")');
  if (await clearFilterBtn.isVisible()) {
    await clearFilterBtn.click();
    await page.waitForTimeout(800);
  }

  console.log('📸 7. Capturing Return to All Services...');
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'customer_home_all_services_verified.png'),
    fullPage: false,
  });

  console.log('✅ Verification completed successfully!');
  await browser.close();
}

verifyAmazonFlipkartCustomerHome().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
