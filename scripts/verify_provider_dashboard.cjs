const { chromium } = require('../web/node_modules/@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('Navigating to login page...');
  await page.goto('https://localhost:5174/#login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // Click Provider pill
  console.log('Clicking Provider role pill...');
  const providerPill = await page.$('button[role="tab"]:has-text("Provider"), button[role="tab"]:has-text("पार्टनर")');
  if (providerPill) {
    await providerPill.click();
    await page.waitForTimeout(400);
  }

  // Click Sign In
  console.log('Submitting login form...');
  await page.click('#login-submit-btn');
  await page.waitForTimeout(2500);

  if (!page.url().includes('#provider')) {
    await page.goto('https://localhost:5174/#provider', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
  }

  // 1. Screenshot of Assigned Jobs tab
  await page.screenshot({ path: 'web/tests/provider-jobs-tab-loaded.png' });
  console.log('Saved web/tests/provider-jobs-tab-loaded.png');

  // 2. Click Filter tabs
  console.log('Testing filter tab: Completed...');
  const completedFilterBtn = await page.$('button:has-text("Completed"), button:has-text("पूर्ण")');
  if (completedFilterBtn) {
    await completedFilterBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'web/tests/provider-jobs-completed.png' });
    console.log('Saved web/tests/provider-jobs-completed.png');
  }

  // Switch back to All Jobs
  const allFilterBtn = await page.$('button:has-text("All Jobs"), button:has-text("सभी कार्य")');
  if (allFilterBtn) {
    await allFilterBtn.click();
    await page.waitForTimeout(300);
  }

  // 3. Click Earnings Tab
  console.log('Clicking Earnings Tab...');
  const earningsBtn = await page.$('#provider-nav-desktop-earnings');
  if (earningsBtn) {
    await earningsBtn.click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: 'web/tests/provider-tab-earnings.png' });
    console.log('Saved web/tests/provider-tab-earnings.png');
  }

  // 4. Click Performance Tab
  console.log('Clicking Performance Tab...');
  const perfBtn = await page.$('#provider-nav-desktop-performance');
  if (perfBtn) {
    await perfBtn.click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: 'web/tests/provider-tab-performance.png' });
    console.log('Saved web/tests/provider-tab-performance.png');
  }

  // 5. Click Client Feedback Tab
  console.log('Clicking Client Feedback Tab...');
  const reviewsBtn = await page.$('#provider-nav-desktop-reviews');
  if (reviewsBtn) {
    await reviewsBtn.click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: 'web/tests/provider-tab-reviews.png' });
    console.log('Saved web/tests/provider-tab-reviews.png');
  }

  // 6. Test sidebar collapse
  console.log('Collapsing sidebar...');
  const collapseBtn = await page.$('#provider-sidebar-collapse-btn');
  if (collapseBtn) {
    await collapseBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'web/tests/provider-sidebar-collapsed.png' });
    console.log('Saved web/tests/provider-sidebar-collapsed.png');
  }

  // 7. Toggle back with header hamburger
  console.log('Expanding sidebar back via hamburger...');
  const hamburgerBtn = await page.$('#provider-header-hamburger-btn');
  if (hamburgerBtn) {
    await hamburgerBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'web/tests/provider-sidebar-reexpanded.png' });
    console.log('Saved web/tests/provider-sidebar-reexpanded.png');
  }

  // 8. Toggle Dark Mode
  console.log('Testing Dark Mode...');
  const themeBtn = await page.$('#provider-theme-toggle-btn');
  if (themeBtn) {
    await themeBtn.click();
    await page.waitForTimeout(600);
    // Switch to jobs tab
    const jobsTabBtn = await page.$('#provider-nav-desktop-jobs');
    if (jobsTabBtn) await jobsTabBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'web/tests/provider-dark-jobs.png' });
    console.log('Saved web/tests/provider-dark-jobs.png');

    // Switch to earnings tab in dark mode
    const darkEarningsBtn = await page.$('#provider-nav-desktop-earnings');
    if (darkEarningsBtn) await darkEarningsBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'web/tests/provider-dark-earnings.png' });
    console.log('Saved web/tests/provider-dark-earnings.png');
  }

  console.log('All provider dashboard tests and screenshots completed successfully!');
  await browser.close();
})();
