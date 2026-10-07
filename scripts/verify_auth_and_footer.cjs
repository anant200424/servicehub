const { chromium } = require('../web/node_modules/@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // 1. Verify Register Page
  console.log('Navigating to Register page...');
  await page.goto('https://localhost:5174/#register', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'web/tests/register-centered-logo.png' });
  console.log('Saved web/tests/register-centered-logo.png');

  // 2. Verify Universal Login Page
  console.log('Navigating to Login page...');
  await page.goto('https://localhost:5174/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'web/tests/login-universal-centered-logo.png' });
  console.log('Saved web/tests/login-universal-centered-logo.png');

  // 3. Test Universal Login with email alex@servicehub.com / ServiceHub@2026
  console.log('Testing Universal Login input...');
  const emailInput = page.locator('input[name="email"]');
  const passwordInput = page.locator('input[name="password"]');
  await emailInput.fill('client@servicehub.com');
  await passwordInput.fill('ServiceHub@2026');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'web/tests/login-filled-clean.png' });
  console.log('Saved web/tests/login-filled-clean.png');

  // 4. Verify Enterprise Footer on Landing Page
  console.log('Navigating to Landing Page to capture footer...');
  await page.goto('https://localhost:5174/#landing', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);

  // Scroll to footer
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'web/tests/enterprise-footer-height.png' });
  console.log('Saved web/tests/enterprise-footer-height.png');

  console.log('All visual verification tests completed successfully!');
  await browser.close();
})();
