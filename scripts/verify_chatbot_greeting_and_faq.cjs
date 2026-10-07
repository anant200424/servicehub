const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\6f8c8a33-dd2b-40e3-8cb7-d95215266a39';

async function verifyChatbotGreetingAndFaq() {
  console.log('🚀 Launching Playwright to verify Chatbot greeting, action buttons, and FAQ suggestions...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1, // 100% zoom
    ignoreHTTPSErrors: true,
  });

  const page = await context.newPage();

  const candidateUrls = [
    'https://localhost:5173/',
    'https://localhost:5174/',
    'http://localhost:5173/',
    'http://localhost:5174/',
  ];

  let connected = false;
  for (const url of candidateUrls) {
    try {
      console.log(`Trying ${url}...`);
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 6000 });
      console.log(`Connected successfully to ${url}`);
      connected = true;
      break;
    } catch (e) {
      console.log(`Failed connecting to ${url}: ${e.message}`);
    }
  }

  if (!connected) {
    console.error('Could not connect to any candidate URL');
    await browser.close();
    process.exit(1);
  }

  await page.waitForTimeout(1500);

  // Open Chatbot Launcher
  console.log('Locating chatbot floating launcher...');
  const launcher = page.locator('#sh-main-chatbot-launcher, .sh-chatbot-launcher').first();
  await launcher.waitFor({ state: 'visible', timeout: 5000 });
  await launcher.click();
  await page.waitForTimeout(1000);

  // Capture Chatbot Normal State with greeting & action buttons & suggestions
  console.log('Capturing normal chatbot view...');
  const normalShot = path.join(ARTIFACTS_DIR, 'chatbot_greeting_compact_verified.png');
  await page.screenshot({ path: normalShot });
  console.log('Saved screenshot to:', normalShot);

  // Test suggestion right scroll button
  console.log('Checking scroll buttons in suggestion chips bar...');
  const scrollRightBtn = page.locator('button[aria-label="Scroll options right"]').first();
  if (await scrollRightBtn.isVisible()) {
    console.log('Clicking scroll right button...');
    await scrollRightBtn.click();
    await page.waitForTimeout(500);
    const scrolledShot = path.join(ARTIFACTS_DIR, 'chatbot_suggestions_scrolled_verified.png');
    await page.screenshot({ path: scrolledShot });
    console.log('Saved scrolled suggestions screenshot to:', scrolledShot);
  } else {
    console.log('Scroll right button not visible (chips may already fit fully)');
  }

  // Click on one of the compact action buttons, e.g. "Rates & Pricing" or "Track Booking"
  console.log('Testing action button click...');
  const ratesBtn = page.locator('button:has-text("Rates & Pricing")').first();
  if (await ratesBtn.isVisible()) {
    console.log('Clicking "Rates & Pricing" action button...');
    await ratesBtn.click();
    await page.waitForTimeout(1200);
    const actionClickShot = path.join(ARTIFACTS_DIR, 'chatbot_action_response_verified.png');
    await page.screenshot({ path: actionClickShot });
    console.log('Saved action response screenshot to:', actionClickShot);
  }

  await browser.close();
  console.log('✅ Verification completed successfully!');
}

verifyChatbotGreetingAndFaq().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
