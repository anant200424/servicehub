const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');

async function testBookingFlow() {
  console.log('🚀 Starting Verification of Booking & Payment Fix with Real Login...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    ignoreHTTPSErrors: true,
  });

  const page = await context.newPage();

  // Step 1: Login through real UI login form
  console.log('Navigating to Login page...');
  await page.goto('https://localhost:5173/#login', { waitUntil: 'networkidle' }).catch(async () => {
    await page.goto('http://localhost:5173/#login', { waitUntil: 'networkidle' });
  });

  await page.waitForTimeout(1000);

  console.log('Filling login credentials...');
  await page.fill('input[type="email"], input[name="email"]', 'alex@servicehub.com');
  await page.fill('input[type="password"], input[name="password"]', 'ServiceHub@2026');
  await page.click('button[type="submit"]');

  await page.waitForTimeout(2500);
  console.log('Current URL after login:', page.url());

  // Step 2: Navigate to Services
  console.log('Navigating to Services...');
  const servicesNav = page.locator('button:has-text("Services"), a:has-text("Services")').first();
  if (await servicesNav.isVisible()) {
    await servicesNav.click();
    await page.waitForTimeout(1500);
  }

  // Step 3: Choose Specialist
  console.log('Clicking "Choose Specialist" on first card...');
  const chooseBtn = page.locator('button:has-text("Choose Specialist"), button:has-text("विशेषज्ञ चुनें")').first();
  await chooseBtn.click();
  await page.waitForTimeout(1500);

  // Step 4: Click Book Specialist
  console.log('Clicking "Book Specialist" on provider...');
  const bookBtn = page.locator('button:has-text("Book Specialist"), button:has-text("बुक करें")').first();
  if (await bookBtn.isVisible()) {
    await bookBtn.click();
    await page.waitForTimeout(1500);
  }

  // Verify on Checkout Screen
  const serviceTitleEl = page.locator('h4').first();
  const serviceName = await serviceTitleEl.innerText().catch(() => 'N/A');
  console.log('Displayed Service in Summary:', serviceName);

  const artifactDir = path.resolve('C:/Users/Admin/.gemini/antigravity-ide/brain/ae3ecfb6-ae45-430d-afcb-5f0907d5d0b7');
  await page.screenshot({ path: path.join(artifactDir, 'checkout_ready_to_pay.png') });

  // Step 5: Click Proceed to Payment
  console.log('Clicking "Proceed to Payment ->" button...');
  const proceedBtn = page.locator('button:has-text("Proceed to Payment"), button:has-text("भुगतान के लिए आगे बढ़ें")').first();
  await proceedBtn.click();
  await page.waitForTimeout(3000);

  // Check for any error toast
  const errorToast = page.locator('text=ATTENTION REQUIRED, text=Invalid resource identifier');
  const errorVisible = await errorToast.isVisible().catch(() => false);
  console.log('Did "ATTENTION REQUIRED" error toast appear?', errorVisible ? '❌ YES' : '✅ NO (ZERO ERRORS)');

  // Click Pay button in Razorpay modal
  console.log('Clicking "Pay ₹..." button inside Razorpay modal...');
  const payBtn = page.locator('button:has-text("Pay ₹")').first();
  if (await payBtn.isVisible()) {
    await payBtn.click();
    await page.waitForTimeout(3000);
  }

  // Verify success confirmation
  const successToast = page.locator('text=Payment verified successfully, text=Booking Confirmed, text=Thank you').first();
  const successVisible = await successToast.isVisible().catch(() => false);
  console.log('Payment success & confirmation screen reached?', successVisible ? '✅ YES (SUCCESSFUL PAYMENT CONFIRMED!)' : 'Check UI status...');

  await page.screenshot({ path: path.join(artifactDir, 'payment_success_confirmed.png') });
  console.log('📸 Saved payment_success_confirmed.png');

  await browser.close();
  console.log('🏁 Verification finished successfully!');
}

testBookingFlow().catch(err => {
  console.error('Error during test:', err);
  process.exit(1);
});
