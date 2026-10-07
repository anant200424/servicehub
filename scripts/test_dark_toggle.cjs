const { chromium } = require('../web/node_modules/@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('Navigating to login page...');
  await page.goto('https://localhost:5174/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#login-email', { timeout: 10000 });
  await page.fill('#login-email', 'admin@servicehub.com');
  await page.fill('#login-password', 'ServiceHub@2026');
  await page.click('#login-submit-btn');
  await page.waitForTimeout(2000);

  if (!page.url().includes('#admin')) {
    await page.goto('https://localhost:5174/#admin', { waitUntil: 'networkidle' });
  }

  // Find the Theme toggle button in header
  console.log('Finding theme button...');
  const themeBtn = await page.waitForSelector('button[title="Toggle Theme"]', { timeout: 5000 });
  
  // Click theme button to toggle into dark mode
  console.log('Clicking Toggle Theme button...');
  await themeBtn.click();
  await page.waitForTimeout(1500);

  const currentTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  console.log('Current DOM data-theme after click:', currentTheme);

  // Take screenshot in Dark Mode
  await page.screenshot({ path: 'web/tests/admin-actual-dark-expanded.png' });
  console.log('Saved web/tests/admin-actual-dark-expanded.png');

  // Collapse sidebar in Dark Mode
  await page.click('aside.sh-dashboard-sidebar-desktop button[aria-label="Collapse Navigation Sidebar"]');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'web/tests/admin-actual-dark-collapsed.png' });
  console.log('Saved web/tests/admin-actual-dark-collapsed.png');

  await browser.close();
  console.log('Done!');
})();
