const { chromium } = require('../web/node_modules/@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 1050 } });
  const page = await context.newPage();

  console.log('Navigating to register page...');
  await page.goto('https://localhost:5174/#register', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Verify elements are inside .sh-register-card
  const isNavInsideCard = await page.$eval('.sh-register-card .sh-register-card-nav', el => !!el);
  const isHeaderInsideCard = await page.$eval('.sh-register-card .sh-register-header', el => !!el);
  const isStepperInsideCard = await page.$eval('.sh-register-card .sh-register-stepper', el => !!el);
  console.log('Elements inside card check:', { isNavInsideCard, isHeaderInsideCard, isStepperInsideCard });

  // Test typing lowercase in First Name
  const firstNameInput = await page.$('#register-first-name');
  await firstNameInput.fill('vivekanand');
  const fnVal = await firstNameInput.inputValue();
  console.log('First Name value after typing vivekanand:', fnVal);

  // Test typing lowercase in Last Name
  const lastNameInput = await page.$('#register-last-name');
  await lastNameInput.fill('kumar');
  const lnVal = await lastNameInput.inputValue();
  console.log('Last Name value after typing kumar:', lnVal);

  // Click on Partner tab to view partner mode
  await page.click('button[role="radio"]:has-text("Service Partner")');
  await page.waitForTimeout(500);

  // Take screenshot
  await page.screenshot({ path: 'web/tests/register-unified-card-partner.png' });
  console.log('Saved screenshot to web/tests/register-unified-card-partner.png');

  // Switch back to Customer
  await page.click('button[role="radio"]:has-text("Customer")');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'web/tests/register-unified-card-customer.png' });
  console.log('Saved screenshot to web/tests/register-unified-card-customer.png');

  await browser.close();
})();
