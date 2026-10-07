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

  // Ensure Dark Mode is enabled
  console.log('Enabling dark mode...');
  await page.evaluate(() => {
    localStorage.setItem('sh_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
  });

  // Also click the theme toggle button if currently in light mode
  const themeBtn = await page.$('button[title*="Theme"]');
  if (themeBtn) {
    const isDark = await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark');
    if (!isDark) {
      await themeBtn.click();
    }
  }

  await page.waitForTimeout(1200);

  // Take screenshot of Expanded Dashboard in Dark Mode
  console.log('Taking screenshot of Expanded Dashboard in Dark Mode...');
  await page.screenshot({ path: 'web/tests/admin-dark-expanded.png' });
  console.log('Saved web/tests/admin-dark-expanded.png');

  // Collapse sidebar
  console.log('Collapsing sidebar...');
  await page.click('aside.sh-dashboard-sidebar-desktop button[aria-label="Collapse Navigation Sidebar"]');
  await page.waitForTimeout(1000);

  // Take screenshot of Collapsed Dashboard in Dark Mode
  console.log('Taking screenshot of Collapsed Dashboard in Dark Mode...');
  await page.screenshot({ path: 'web/tests/admin-dark-collapsed.png' });
  console.log('Saved web/tests/admin-dark-collapsed.png');

  // Navigate to Payments tab in Dark Mode
  console.log('Navigating to Payments in Dark Mode...');
  await page.click('aside.sh-dashboard-sidebar-desktop button[title*="Payments"], aside.sh-dashboard-sidebar-desktop button[title*="भुगतान"]');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'web/tests/admin-dark-payments.png' });
  console.log('Saved web/tests/admin-dark-payments.png');

  await browser.close();
  console.log('Verification finished successfully!');
})();
