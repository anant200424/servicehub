const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\6f8c8a33-dd2b-40e3-8cb7-d95215266a39';

async function runBookingDetailAudit() {
  console.log('🚀 Running Booking Card Scrolled & Dropdown Audit...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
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
    localStorage.setItem('sh_token', 'mock_token_for_verification');
  });

  try {
    const page = await context.newPage();
    await page.goto('https://localhost:5173/#customer', { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {
      return page.goto('http://localhost:5173/#customer', { waitUntil: 'networkidle', timeout: 15000 });
    });
    await page.waitForTimeout(2000);

    // Navigate to My Bookings
    const bookingsNav = page.locator('button:has-text("My Bookings")').first();
    await bookingsNav.click();
    await page.waitForTimeout(1500);

    // Scroll down to center the booking card
    await page.evaluate(() => {
      const main = document.querySelector('.sh-dashboard-main') || window;
      main.scrollBy(0, 320);
    });
    await page.waitForTimeout(800);

    const bookingCardScrolledPath = path.join(ARTIFACTS_DIR, 'customer_booking_card_scrolled.png');
    await page.screenshot({ path: bookingCardScrolledPath });
    console.log('Saved scrolled booking card screenshot to:', bookingCardScrolledPath);

    // Click the "Invoice" button on the first booking card to open its format menu
    console.log('Opening Invoice format menu...');
    const invoiceBtn = page.locator('button:has-text("Invoice")').first();
    await invoiceBtn.click();
    await page.waitForTimeout(600);

    const invoiceMenuOpenPath = path.join(ARTIFACTS_DIR, 'customer_booking_invoice_menu_open.png');
    await page.screenshot({ path: invoiceMenuOpenPath });
    console.log('Saved Invoice menu open screenshot to:', invoiceMenuOpenPath);

    // Also click the transaction ID chip to see its menu open
    console.log('Opening Tx ID chip format menu...');
    const txChip = page.locator('span:has-text("BK-2026")').first();
    await txChip.click();
    await page.waitForTimeout(600);

    const txMenuOpenPath = path.join(ARTIFACTS_DIR, 'customer_booking_txchip_menu_open.png');
    await page.screenshot({ path: txMenuOpenPath });
    console.log('Saved Tx Chip menu open screenshot to:', txMenuOpenPath);

    console.log('✅ Booking detail audit completed successfully!');
  } catch (err) {
    console.error('Audit failed:', err);
  } finally {
    await browser.close();
  }
}

runBookingDetailAudit();
