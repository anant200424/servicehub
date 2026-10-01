import puppeteer from 'puppeteer-core';
import path from 'path';

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCREENSHOT_DIR = path.resolve(process.cwd(), 'screenshots_verification');

async function verifyHaircutChat() {
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: 'new',
    defaultViewport: { width: 1366, height: 900 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });

    await page.evaluate(() => {
      localStorage.removeItem('servicehub_chat_messages');
      localStorage.removeItem('sh_chat_history_sessions');
    });
    await page.reload({ waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1200));

    const openChatBtn = await page.$('button[aria-label="Open AI Assistant"], .nova-chat-trigger, button[title*="Nova"], button[title*="Chat"]');
    if (openChatBtn) {
      await openChatBtn.click();
      await new Promise((r) => setTimeout(r, 1000));
    }

    const inputSelector = 'input[placeholder*="Ask anything"], textarea[placeholder*="Ask anything"], input[placeholder*="search services"]';
    await page.waitForSelector(inputSelector, { timeout: 10000 });

    await page.click(inputSelector);
    await page.type(inputSelector, 'hair cuting charge kya hai', { delay: 35 });
    await page.keyboard.press('Enter');

    await new Promise((r) => setTimeout(r, 4500));

    // Scroll chat messages container all the way down
    await page.evaluate(() => {
      const allDivs = Array.from(document.querySelectorAll('div'));
      const scrollable = allDivs.find(d => {
        const style = window.getComputedStyle(d);
        return (style.overflowY === 'auto' || style.overflowY === 'scroll') && d.scrollHeight > d.clientHeight;
      });
      if (scrollable) {
        scrollable.scrollTop = scrollable.scrollHeight;
      }
    });
    await new Promise((r) => setTimeout(r, 600));

    const shotPath = path.join(SCREENSHOT_DIR, 'haircut_grounding_bottom.png');
    await page.screenshot({ path: shotPath, fullPage: false });
    console.log('✓ Successfully captured screenshot to:', shotPath);

  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
}

verifyHaircutChat();
