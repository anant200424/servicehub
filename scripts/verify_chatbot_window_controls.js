import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs';

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCREENSHOT_DIR = path.resolve(process.cwd(), 'screenshots_verification');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function verifyChatbotControls() {
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: 'new',
    defaultViewport: { width: 1366, height: 768 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1000));

    // 1. Open the Chatbot
    console.log('Clicking floating chatbot launcher...');
    await page.evaluate(() => {
      const launcher = document.querySelector('#sh-main-chatbot-launcher') || document.querySelector('.sh-chatbot-launcher');
      if (launcher) launcher.click();
    });

    await new Promise(r => setTimeout(r, 800));

    // 2. Check if Chatbot Window and Controls are visible and not clipped
    const windowInfo = await page.evaluate(() => {
      const win = document.querySelector('.sh-chatbot-window');
      const closeBtn = document.querySelector('#sh-chatbot-close-btn');
      const maxBtn = document.querySelector('#sh-chatbot-maximize-toggle-btn');
      const minBtn = document.querySelector('#sh-chatbot-minimize-btn');

      if (!win) return { error: 'Chatbot window not found' };

      const winRect = win.getBoundingClientRect();
      const closeRect = closeBtn ? closeBtn.getBoundingClientRect() : null;
      const maxRect = maxBtn ? maxBtn.getBoundingClientRect() : null;
      const minRect = minBtn ? minBtn.getBoundingClientRect() : null;

      const isCloseInside = closeRect && (closeRect.right <= winRect.right + 2) && (closeRect.left >= winRect.left);
      const isMaxInside = maxRect && (maxRect.right <= winRect.right + 2) && (maxRect.left >= winRect.left);

      return {
        windowWidth: winRect.width,
        windowHeight: winRect.height,
        closeVisible: !!closeBtn && closeRect.width > 0,
        closeInside: isCloseInside,
        closePos: closeRect,
        maxVisible: !!maxBtn && maxRect.width > 0,
        maxInside: isMaxInside,
        maxPos: maxRect,
        minVisible: !!minBtn,
      };
    });

    console.log('Window Info & Control Placement:', JSON.stringify(windowInfo, null, 2));

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'chatbot_normal_controls.png') });
    console.log('Saved normal chatbot screenshot.');

    // 3. Test Maximize (Bada Karna)
    console.log('Clicking Maximize Button (#sh-chatbot-maximize-toggle-btn)...');
    await page.click('#sh-chatbot-maximize-toggle-btn');
    await new Promise(r => setTimeout(r, 600));

    const maximizedInfo = await page.evaluate(() => {
      const win = document.querySelector('.sh-chatbot-window');
      const isMaxClass = win.classList.contains('sh-maximized');
      const rect = win.getBoundingClientRect();
      return {
        isMaxClass,
        width: rect.width,
        height: rect.height,
      };
    });
    console.log('Maximized Info:', JSON.stringify(maximizedInfo, null, 2));

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'chatbot_maximized.png') });
    console.log('Saved maximized chatbot screenshot.');

    // 4. Test Restore from Maximize
    console.log('Clicking Restore Button (#sh-chatbot-maximize-toggle-btn)...');
    await page.click('#sh-chatbot-maximize-toggle-btn');
    await new Promise(r => setTimeout(r, 600));

    // 5. Test Close (Close Karna)
    console.log('Clicking Close Button (#sh-chatbot-close-btn)...');
    await page.click('#sh-chatbot-close-btn');
    await new Promise(r => setTimeout(r, 600));

    const closedInfo = await page.evaluate(() => {
      const win = document.querySelector('.sh-chatbot-window');
      const launcher = document.querySelector('#sh-main-chatbot-launcher');
      return {
        windowClosed: !win,
        launcherVisible: !!launcher,
      };
    });
    console.log('Closed Info:', JSON.stringify(closedInfo, null, 2));

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'chatbot_closed.png') });
    console.log('Saved closed chatbot screenshot.');

  } catch (err) {
    console.error('Error during test:', err);
  } finally {
    await browser.close();
  }
}

verifyChatbotControls();
