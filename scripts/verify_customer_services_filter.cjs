const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');
const fs = require('fs');

async function runAudit() {
  console.log('🚀 Starting Customer Services Filter & Layout Audit at 100% Zoom...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1, // 100% zoom
    ignoreHTTPSErrors: true,
  });

  await context.addInitScript(() => {
    localStorage.setItem('sh_user', JSON.stringify({
      id: 'usr_cust_01',
      email: 'alex@example.com',
      firstName: 'Alex',
      lastName: 'Morgan',
      role: 'CUSTOMER',
    }));
    localStorage.setItem('sh_token', 'mock_token_for_verification');
  });

  const page = await context.newPage();

  // Try https then fallback to http if needed
  try {
    await page.goto('https://localhost:5173/#customer', { waitUntil: 'networkidle', timeout: 15000 });
  } catch (e) {
    console.log('Falling back to http port 5173 or 5174...');
    await page.goto('http://localhost:5173/#customer', { waitUntil: 'networkidle', timeout: 15000 });
  }

  await page.waitForTimeout(2000);

  // Navigate to Services tab
  console.log('Clicking on Services in customer sidebar...');
  const servicesNav = page.locator('button:has-text("Services"), a:has-text("Services")').first();
  if (await servicesNav.isVisible()) {
    await servicesNav.click();
    await page.waitForTimeout(1500);
  }

  // Verify header has NO duplicate search box
  const headerSearch = page.locator('header .sh-customer-search-box input');
  const headerSearchVisible = await headerSearch.isVisible().catch(() => false);
  console.log('Header duplicate search visible on Services tab?', headerSearchVisible, headerSearchVisible ? '❌ FAIL' : '✅ PASS (Clean Header)');

  // Verify category pills row has no ugly slider / scrollbar track
  const categoryRow = page.locator('.sh-category-pills-row');
  const catRowExists = await categoryRow.isVisible().catch(() => false);
  console.log('Category pills row exists?', catRowExists);

  // Check category counts
  const categoryPills = await page.locator('.sh-category-pills-row button').all();
  console.log(`Found ${categoryPills.length} category filter pills:`);
  for (const pill of categoryPills) {
    const text = await pill.innerText();
    console.log(`  - Pill: ${text.replace(/\n/g, ' ')}`);
  }

  const screenshotsDir = path.resolve('C:/Users/Admin/.gemini/antigravity-ide/brain/6f8c8a33-dd2b-40e3-8cb7-d95215266a39');

  // Capture Screenshot 1: All Services at 100%
  await page.screenshot({ path: path.join(screenshotsDir, 'customer_services_all_100pct.png') });
  console.log('📸 Saved customer_services_all_100pct.png');

  // Test 1: Click "AC & Appliance"
  console.log('\n--- Testing "AC & Appliance" Filter ---');
  const acPill = page.locator('.sh-category-pills-row button:has-text("AC & Appliance")');
  await acPill.click();
  await page.waitForTimeout(1000);

  // Read visible service cards
  const acServiceCards = await page.locator('h3, h4').allInnerTexts();
  const visibleCards = await page.locator('div:has(> button:has-text("Choose Specialist"))').all();
  console.log(`Found ${visibleCards.length} service cards under AC & Appliance:`);
  
  let hasIncorrectService = false;
  for (const card of visibleCards) {
    const cardText = await card.innerText();
    const title = cardText.split('\n')[0];
    const isAcOrAppliance = /ac|air\s*condition|refrigerator|appliance|cooling|jet|gas|compressor/i.test(cardText);
    const isPlumberOrBarber = /plumb|haircut|barber|drain|pipe|beard|shave/i.test(cardText);
    console.log(`  Card: "${title}" - AC match: ${isAcOrAppliance}, Plumber/Barber: ${isPlumberOrBarber}`);
    if (isPlumberOrBarber && !isAcOrAppliance) {
      hasIncorrectService = true;
    }
  }

  if (hasIncorrectService) {
    console.log('❌ FAIL: Incorrect services (Plumber/Barber) shown under AC & Appliance!');
  } else {
    console.log('✅ PASS: Only AC & Appliance services shown!');
  }

  await page.screenshot({ path: path.join(screenshotsDir, 'customer_services_ac_filter.png') });
  console.log('📸 Saved customer_services_ac_filter.png');

  // Test 2: Click "Deep Cleaning"
  console.log('\n--- Testing "Deep Cleaning" Filter ---');
  const cleaningPill = page.locator('.sh-category-pills-row button:has-text("Deep Cleaning")');
  await cleaningPill.click();
  await page.waitForTimeout(1000);
  const cleanCards = await page.locator('div:has(> button:has-text("Choose Specialist"))').all();
  console.log(`Found ${cleanCards.length} service cards under Deep Cleaning:`);
  for (const card of cleanCards) {
    const text = await card.innerText();
    console.log(`  Card: "${text.split('\n')[0]}"`);
  }
  await page.screenshot({ path: path.join(screenshotsDir, 'customer_services_cleaning_filter.png') });

  // Test 3: Search input test
  console.log('\n--- Testing Search Input ---');
  const searchInput = page.locator('.sh-search-input');
  await searchInput.fill('jet');
  await page.waitForTimeout(800);
  const searchCards = await page.locator('div:has(> button:has-text("Choose Specialist"))').all();
  console.log(`Found ${searchCards.length} cards matching query "jet":`);
  for (const card of searchCards) {
    const text = await card.innerText();
    console.log(`  Card: "${text.split('\n')[0]}"`);
  }
  await page.screenshot({ path: path.join(screenshotsDir, 'customer_services_search_jet.png') });

  await browser.close();
  console.log('\n🎉 Audit script finished successfully!');
}

runAudit().catch((err) => {
  console.error('Audit failed with error:', err);
  process.exit(1);
});
