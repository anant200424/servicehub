const { chromium } = require('../web/node_modules/@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--ignore-certificate-errors'] });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('Navigating to landing page...');
  await page.goto('https://localhost:5174/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  console.log('Clicking Services navigation...');
  const servicesNavBtn = await page.$('button:has-text("Services"), a:has-text("Services")');
  if (servicesNavBtn) {
    await servicesNavBtn.click();
  } else {
    await page.goto('https://localhost:5174/#services', { waitUntil: 'domcontentloaded' });
  }
  await page.waitForTimeout(2000);

  // Take screenshot 1: at top of services catalog
  await page.screenshot({ path: 'web/tests/catalog-initial.png' });
  console.log('Saved web/tests/catalog-initial.png');

  // Scroll down by 800px on window or document or main
  console.log('Scrolling down...');
  await page.evaluate(() => {
    // Try scrolling window
    window.scrollBy(0, 800);
    // Also try scrolling any scrollable parent
    const scrollables = document.querySelectorAll('*');
    for (const el of scrollables) {
      if (el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY === 'auto') {
        el.scrollTop += 800;
      }
    }
  });
  await page.waitForTimeout(1000);

  // Take screenshot 2: after scrolling down
  await page.screenshot({ path: 'web/tests/catalog-scrolled.png' });
  console.log('Saved web/tests/catalog-scrolled.png');

  // Also inspect layout of sidebar col and aside
  const sidebarInfo = await page.evaluate(() => {
    const col = document.querySelector('.sh-catalog-sidebar-col');
    const aside = document.querySelector('.sh-enterprise-filter-sidebar');
    const layout = document.querySelector('.sh-catalog-split-layout');
    return {
      col: col ? {
        rect: col.getBoundingClientRect(),
        style: {
          position: getComputedStyle(col).position,
          top: getComputedStyle(col).top,
          height: getComputedStyle(col).height,
        }
      } : null,
      aside: aside ? {
        rect: aside.getBoundingClientRect(),
        style: {
          position: getComputedStyle(aside).position,
          top: getComputedStyle(aside).top,
          height: getComputedStyle(aside).height,
          maxHeight: getComputedStyle(aside).maxHeight,
        }
      } : null,
      layout: layout ? {
        rect: layout.getBoundingClientRect(),
      } : null,
    };
  });
  console.log('Sidebar Debug Info:', JSON.stringify(sidebarInfo, null, 2));

  await browser.close();
})();
