const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\6f8c8a33-dd2b-40e3-8cb7-d95215266a39';

async function verifyPasskeysTab() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1,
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
    localStorage.setItem('sh_token', 'mock_token');
  });

  const page = await context.newPage();
  await page.goto('https://localhost:5173/#customer', { waitUntil: 'domcontentloaded', timeout: 8000 });
  await page.waitForTimeout(1000);

  const securityNav = page.locator('button:has-text("Security")').first();
  await securityNav.click();
  await page.waitForTimeout(600);

  const prefTab = page.locator('button:has-text("Passkeys & Policies"), button:has-text("पास-की व नीतियां")').first();
  await prefTab.click();
  await page.waitForTimeout(500);

  const prefShot = path.join(ARTIFACTS_DIR, 'security_amazon_passkeys_verified.png');
  await page.screenshot({ path: prefShot });
  console.log('Saved Passkeys screenshot to:', prefShot);

  await browser.close();
}

verifyPasskeysTab().catch(console.error);
