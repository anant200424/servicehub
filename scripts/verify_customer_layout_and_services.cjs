const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\6f8c8a33-dd2b-40e3-8cb7-d95215266a39';

async function runCustomerAudit() {
  console.log('🚀 Running Customer Dashboard & Services Audit at 100% Zoom...');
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
    } catch (e) {
      console.log('Fallback to http...');
      await page.goto('http://localhost:5173/#customer', { waitUntil: 'networkidle', timeout: 15000 });
    }
    await page.waitForTimeout(2000);

    // 1. Capture Dashboard Home (Verify sleek 200px sidebar and quick categories)
    const homeScreenshotPath = path.join(ARTIFACTS_DIR, 'customer_dashboard_home_100pct.png');
    await page.screenshot({ path: homeScreenshotPath });
    console.log('Saved Home screenshot to:', homeScreenshotPath);

    // 2. Navigate to Services tab
    console.log('Clicking on Services in sidebar...');
    const servicesBtn = page.locator('button:has-text("Services")').first();
    await servicesBtn.click();
    await page.waitForTimeout(1500);

    // 3. Capture Explore & Book Services (Verify category pills wrap cleanly, Plumbing & Salon fully visible)
    const filterScreenshotPath = path.join(ARTIFACTS_DIR, 'customer_services_filter_wrapped.png');
    await page.screenshot({ path: filterScreenshotPath });
    console.log('Saved Services filter wrapped screenshot to:', filterScreenshotPath);

    // 4. Click "AC & Appliance" category pill
    console.log('Clicking "AC & Appliance" filter pill...');
    const acPill = page.locator('button:has-text("AC & Appliance")').first();
    await acPill.click();
    await page.waitForTimeout(1500);

    // 5. Capture AC services with authentic images
    const acScreenshotPath = path.join(ARTIFACTS_DIR, 'customer_services_ac_authentic.png');
    await page.screenshot({ path: acScreenshotPath });
    console.log('Saved AC services screenshot to:', acScreenshotPath);

    // 6. Scroll slightly to inspect Refrigerator and Washing Machine cards
    await page.evaluate(() => {
      const scrollContainer = document.querySelector('.sh-dashboard-main') || window;
      scrollContainer.scrollBy(0, 360);
    });
    await page.waitForTimeout(600);
    const acScrolledScreenshotPath = path.join(ARTIFACTS_DIR, 'customer_services_ac_scrolled.png');
    await page.screenshot({ path: acScrolledScreenshotPath });
    console.log('Saved scrolled AC & Appliance screenshot to:', acScrolledScreenshotPath);

    console.log('✅ All customer portal audit screenshots captured successfully!');
  } catch (err) {
    console.error('Error during customer audit:', err);
  } finally {
    await browser.close();
  }
}

runCustomerAudit();
