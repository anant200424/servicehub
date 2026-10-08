const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');
const fs = require('fs');

(async () => {
  const artifactDir = path.resolve('C:/Users/Admin/.gemini/antigravity-ide/brain/8102e034-489e-407f-8367-dfe62085abda');
  if (!fs.existsSync(artifactDir)) {
    fs.mkdirSync(artifactDir, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1280, height: 900 },
  });
  const page = await context.newPage();

  console.log('Navigating to https://localhost:5173/#register...');
  await page.goto('https://localhost:5173/#register', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Screenshot 1: Clean customer registration
  const customerShotPath = path.join(artifactDir, 'register_customer_redesign.png');
  await page.screenshot({ path: customerShotPath, fullPage: false });
  console.log('Captured customer view:', customerShotPath);

  // Click on Service Partner tab
  await page.click('button[role="radio"]:has-text("Service Partner")');
  await page.waitForTimeout(600);

  // Screenshot 2: Clean partner registration
  const partnerShotPath = path.join(artifactDir, 'register_partner_redesign.png');
  await page.screenshot({ path: partnerShotPath, fullPage: false });
  console.log('Captured partner view:', partnerShotPath);

  // Switch back to customer and fill valid form
  await page.click('button[role="radio"]:has-text("Customer")');
  await page.waitForTimeout(400);

  await page.fill('#register-first-name', 'Aarav');
  await page.fill('#register-last-name', 'Sharma');
  await page.fill('#register-email', 'aarav.sharma@example.com');
  await page.fill('#register-phone', '9876543210');
  await page.fill('#register-password', 'SecurePass@2026');
  await page.fill('#register-confirm-password', 'SecurePass@2026');
  await page.check('#terms');
  await page.waitForTimeout(600);

  // Screenshot 3: Valid active state
  const filledShotPath = path.join(artifactDir, 'register_valid_active_state.png');
  await page.screenshot({ path: filledShotPath, fullPage: false });
  console.log('Captured valid filled view:', filledShotPath);

  // Toggle Dark Mode
  await page.click('button.sh-auth-theme-btn');
  await page.waitForTimeout(500);
  const darkShotPath = path.join(artifactDir, 'register_dark_mode.png');
  await page.screenshot({ path: darkShotPath, fullPage: false });
  console.log('Captured dark mode view:', darkShotPath);

  await browser.close();
  console.log('Verification finished successfully!');
})();
