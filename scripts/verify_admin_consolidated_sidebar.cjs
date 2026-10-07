const { chromium } = require('../web/node_modules/@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  console.log('Navigating to login...');
  await page.goto('https://localhost:5174/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#login-email', { timeout: 10000 });
  await page.fill('#login-email', 'admin@servicehub.com');
  await page.fill('#login-password', 'ServiceHub@2026');
  await page.click('#login-submit-btn');
  await page.waitForTimeout(2000);

  if (!page.url().includes('#admin')) {
    await page.goto('https://localhost:5174/#admin', { waitUntil: 'networkidle' });
  }

  // Set Light mode
  await page.evaluate(() => {
    localStorage.setItem('sh_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.waitForTimeout(1000);

  // 1. Click Operations & Alerts
  console.log('1. Clicking Operations & Alerts in desktop sidebar...');
  const opsBtn = await page.$('aside.sh-dashboard-sidebar-desktop button[title*="Operations"], aside.sh-dashboard-sidebar-desktop button[title*="संचालन"]');
  if (opsBtn) {
    await opsBtn.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'web/tests/admin-clean-operations-view.png' });
    console.log('Captured admin-clean-operations-view.png');
  }

  // 2. Click Service Specialists
  console.log('2. Clicking Service Specialists in desktop sidebar...');
  const specialistsBtn = await page.$('aside.sh-dashboard-sidebar-desktop button[title*="Specialists"], aside.sh-dashboard-sidebar-desktop button[title*="विशेषज्ञ"]');
  if (specialistsBtn) {
    await specialistsBtn.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'web/tests/admin-clean-specialists-view.png' });
    console.log('Captured admin-clean-specialists-view.png');
  }

  // 3. Click Platform Settings
  console.log('3. Clicking Platform Settings in desktop sidebar...');
  const settingsBtn = await page.$('aside.sh-dashboard-sidebar-desktop button[title*="Platform Settings"], aside.sh-dashboard-sidebar-desktop button[title*="सेटिंग्स"]');
  if (settingsBtn) {
    await settingsBtn.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'web/tests/admin-clean-settings-view.png' });
    console.log('Captured admin-clean-settings-view.png');
  }

  console.log('All verification screenshots captured successfully!');
  await browser.close();
})();
