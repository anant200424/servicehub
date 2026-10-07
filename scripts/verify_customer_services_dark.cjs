const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');

async function testDark() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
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
    localStorage.setItem('sh_theme', 'dark');
  });

  const page = await context.newPage();
  await page.goto('https://localhost:5173/#customer', { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(2000);

  // Click dark mode toggle if not already dark
  const isDarkApplied = await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark');
  if (!isDarkApplied) {
    const themeBtn = page.locator('button[aria-label*="theme" i], header button:has(svg)').first();
    // check theme toggle button
    const moonSunBtn = page.locator('header button').filter({ has: page.locator('svg') }).nth(2);
    if (await moonSunBtn.isVisible()) {
      await moonSunBtn.click();
      await page.waitForTimeout(500);
    }
  }

  const servicesNav = page.locator('button:has-text("Services"), a:has-text("Services")').first();
  if (await servicesNav.isVisible()) {
    await servicesNav.click();
    await page.waitForTimeout(1500);
  }

  const screenshotsDir = 'C:/Users/Admin/.gemini/antigravity-ide/brain/6f8c8a33-dd2b-40e3-8cb7-d95215266a39';
  await page.screenshot({ path: path.join(screenshotsDir, 'customer_services_dark_100pct.png') });
  console.log('Saved dark mode screenshot');

  // Click Electrician pill
  const elecPill = page.locator('.sh-category-pills-row button:has-text("Electrician")');
  await elecPill.click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, 'customer_services_dark_electrician.png') });
  console.log('Saved dark mode electrician screenshot');

  await browser.close();
}

testDark().catch(console.error);
