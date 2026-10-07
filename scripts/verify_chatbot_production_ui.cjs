const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\6f8c8a33-dd2b-40e3-8cb7-d95215266a39';

async function verifyChatbotProductionUI() {
  console.log('🚀 Launching Playwright for Chatbot UI Verification...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1, // 100% zoom
    ignoreHTTPSErrors: true,
  });

  try {
    const page = await context.newPage();
    console.log('Navigating to https://localhost:5173/ ...');
    try {
      await page.goto('https://localhost:5173/', { waitUntil: 'networkidle', timeout: 15000 });
    } catch (e) {
      console.log('Retrying with http...');
      await page.goto('http://localhost:5173/', { waitUntil: 'networkidle', timeout: 15000 });
    }
    await page.waitForTimeout(1500);

    // 1. Capture launcher with teaser pill
    const launcherScreenshotPath = path.join(ARTIFACTS_DIR, 'chatbot_launcher_pill.png');
    await page.screenshot({ path: launcherScreenshotPath });
    console.log('Saved launcher screenshot to:', launcherScreenshotPath);

    // 2. Open Chatbot
    console.log('Clicking floating chatbot launcher...');
    const launcher = page.locator('#sh-main-chatbot-launcher, .sh-chatbot-launcher').first();
    await launcher.click();
    await page.waitForTimeout(1000);

    // 3. Capture normal window
    const normalScreenshotPath = path.join(ARTIFACTS_DIR, 'chatbot_normal_production.png');
    await page.screenshot({ path: normalScreenshotPath });
    console.log('Saved normal chatbot screenshot to:', normalScreenshotPath);

    // 4. Maximize Chatbot
    console.log('Maximizing chatbot window...');
    const maxBtn = page.locator('#sh-chatbot-maximize-toggle-btn').first();
    if (await maxBtn.isVisible()) {
      await maxBtn.click();
      await page.waitForTimeout(800);
    }

    // 5. Capture maximized window
    const maxScreenshotPath = path.join(ARTIFACTS_DIR, 'chatbot_maximized_production.png');
    await page.screenshot({ path: maxScreenshotPath });
    console.log('Saved maximized chatbot screenshot to:', maxScreenshotPath);

    // 6. Test interaction: click one of the quick suggestions or action buttons
    console.log('Clicking "Track My Booking" action or suggestion...');
    const trackBtn = page.locator('button:has-text("Track My Booking")').first();
    if (await trackBtn.isVisible()) {
      await trackBtn.click();
    } else {
      const firstChip = page.locator('.sh-no-scrollbar button').first();
      if (await firstChip.isVisible()) {
        await firstChip.click();
      }
    }
    await page.waitForTimeout(2500);

    // 7. Capture conversation flow
    const flowScreenshotPath = path.join(ARTIFACTS_DIR, 'chatbot_interactive_flow.png');
    await page.screenshot({ path: flowScreenshotPath });
    console.log('Saved interactive flow screenshot to:', flowScreenshotPath);

    console.log('✅ All verification screenshots captured successfully!');
  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
}

verifyChatbotProductionUI();
