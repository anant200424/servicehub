const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\6f8c8a33-dd2b-40e3-8cb7-d95215266a39';

async function verifyHindiChatbot() {
  console.log('🚀 Verifying Chatbot in Hindi mode...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1,
    ignoreHTTPSErrors: true,
  });

  const page = await context.newPage();
  await page.goto('https://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 10000 });
  await page.waitForTimeout(1000);

  // Switch to Hindi on navbar or chatbot
  const langBtn = page.locator('button:has-text("EN")').first();
  if (await langBtn.isVisible()) {
    await langBtn.click();
    await page.waitForTimeout(500);
  }

  // Open chatbot
  const launcher = page.locator('#sh-main-chatbot-launcher, .sh-chatbot-launcher').first();
  await launcher.click();
  await page.waitForTimeout(1000);

  const hindiShot = path.join(ARTIFACTS_DIR, 'chatbot_hindi_compact_verified.png');
  await page.screenshot({ path: hindiShot });
  console.log('Saved Hindi screenshot to:', hindiShot);

  await browser.close();
  console.log('✅ Hindi verification done!');
}

verifyHindiChatbot().catch(console.error);
