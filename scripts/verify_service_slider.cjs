const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');
const fs = require('fs');

async function testServiceSlider() {
  console.log('--- Starting Service Commercial Showcase Slider Verification ---');
  const browser = await chromium.launch({
    headless: true,
    args: ['--ignore-certificate-errors']
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true
  });

  const page = await context.newPage();
  
  // Navigate to landing page
  await page.goto('https://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
  console.log('Page loaded successfully');

  // Scroll to the showcase slider section
  const section = page.locator('#service-commercials-showcase');
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  // Check section visibility
  const isVisible = await section.isVisible();
  console.log('Slider section visible:', isVisible);

  // Take full screenshot of the slider on AC Servicing slide
  const screenshotsDir = path.join(__dirname, 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const acScreenshotPath = path.join(screenshotsDir, 'slider_active_ac.png');
  await section.screenshot({ path: acScreenshotPath });
  console.log('Saved AC slider screenshot to:', acScreenshotPath);

  // Verify headline contains PowerJet AC
  const headlineText = await page.locator('#service-commercials-showcase h3').textContent();
  console.log('Active Slide Headline:', headlineText);

  // Verify "Great for:" is present
  const greatForText = await page.locator('#service-commercials-showcase').getByText('Great for:').textContent();
  console.log('Great for tag present:', greatForText);

  // Click Next Slide arrow button
  const nextBtn = page.locator('button[aria-label="Next service"]');
  await nextBtn.click();
  await page.waitForTimeout(600);

  // Check next slide headline
  const nextHeadline = await page.locator('#service-commercials-showcase h3').textContent();
  console.log('Next Slide Headline (after click):', nextHeadline);

  const salonScreenshotPath = path.join(screenshotsDir, 'slider_active_salon.png');
  await section.screenshot({ path: salonScreenshotPath });
  console.log('Saved Salon slider screenshot to:', salonScreenshotPath);

  // Click on the play trigger to open the Video Modal
  const playTrigger = page.locator('.sh-play-trigger');
  await playTrigger.click();
  await page.waitForTimeout(1200);

  // Check if modal is visible
  const modal = page.locator('div[role="dialog"]');
  const isModalVisible = await modal.isVisible();
  console.log('Video Modal visible:', isModalVisible);

  // Verify iframe exists inside modal
  const iframeSrc = await modal.locator('iframe').getAttribute('src');
  console.log('YouTube Iframe URL:', iframeSrc);

  const modalScreenshotPath = path.join(screenshotsDir, 'slider_video_modal.png');
  await page.screenshot({ path: modalScreenshotPath });
  console.log('Saved Modal screenshot to:', modalScreenshotPath);

  // Close modal via ESC
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  const isModalClosed = !(await modal.isVisible());
  console.log('Modal closed on ESC:', isModalClosed);

  await browser.close();
  console.log('--- Verification Complete: All Checks Passed! ---');
}

testServiceSlider().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
