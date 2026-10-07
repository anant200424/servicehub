const { chromium } = require('../web/node_modules/@playwright/test');
(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ignoreHTTPSErrors: true });
  await context.addInitScript(() => {
    localStorage.setItem('sh_user', JSON.stringify({ id: 'usr_cust_01', email: 'alex@servicehub.com', firstName: 'Alex', role: 'CUSTOMER' }));
    localStorage.setItem('sh_token', 'mock_token');
  });
  const page = await context.newPage();
  await page.goto('https://localhost:5173/#customer').catch(() => page.goto('http://localhost:5173/#customer'));
  await page.waitForTimeout(2000);
  await page.locator('button:has-text("My Bookings")').first().click();
  await page.waitForTimeout(1000);
  
  // Scroll down so booking card is visible
  await page.evaluate(() => {
    const main = document.querySelector('.sh-dashboard-main') || window;
    main.scrollBy(0, 320);
  });
  await page.waitForTimeout(600);

  const chip = page.locator('span[title*="receipt formats"]').first();
  console.log('Chip count:', await chip.count());
  await chip.hover();
  await page.waitForTimeout(300);
  const receiptsHover = page.locator('text=RECEIPT FORMATS');
  console.log('Receipt formats visible on hover:', await receiptsHover.isVisible());

  await chip.click();
  await page.waitForTimeout(300);
  console.log('Receipt formats visible on click:', await receiptsHover.isVisible());

  await page.screenshot({ path: 'C:/Users/Admin/.gemini/antigravity-ide/brain/6f8c8a33-dd2b-40e3-8cb7-d95215266a39/test_chip_open.png' });
  await browser.close();
})();
