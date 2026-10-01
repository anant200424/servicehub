import puppeteer from 'puppeteer-core';
import path from 'path';

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCREENSHOT_DIR = path.resolve(process.cwd(), 'screenshots_verification');

async function testLoginPage() {
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: 'new',
    defaultViewport: { width: 1366, height: 768 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });

    // Click Login in navbar
    await page.evaluate(() => {
      const allButtons = Array.from(document.querySelectorAll('button, a'));
      const loginBtn = allButtons.find(b => b.textContent && b.textContent.trim().toLowerCase() === 'login');
      if (loginBtn) loginBtn.click();
    });

    await new Promise(r => setTimeout(r, 1200));

    // Focus on email input
    await page.click('#login-email');
    await new Promise(r => setTimeout(r, 600));

    // Verify no red error is showing on focus/click
    const errorText = await page.evaluate(() => {
      const err = document.querySelector('#login-email-error, .sh-form-error');
      return err ? err.textContent : null;
    });
    console.log('Error text on focus (should be null):', errorText);

    // Type or pick client@servicehub.com
    await page.type('#login-email', 'client@servicehub.com', { delay: 20 });
    await new Promise(r => setTimeout(r, 500));

    // Check if password was auto-populated
    const passwordValue = await page.$eval('#login-password', el => el.value);
    console.log('Password populated automatically?:', passwordValue ? 'YES (Length: ' + passwordValue.length + ')' : 'NO');

    const shotPath = path.join(SCREENSHOT_DIR, 'login_autofill_verified.png');
    await page.screenshot({ path: shotPath });
    console.log('✓ Captured screenshot to:', shotPath);

  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
}

testLoginPage();
