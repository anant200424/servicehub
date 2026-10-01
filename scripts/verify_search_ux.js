import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs';

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SCREENSHOT_DIR = path.resolve(process.cwd(), 'screenshots_verification');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function runVerification() {
  console.log('--- Starting Production Search UX Verification ---');
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: 'new',
    defaultViewport: { width: 1366, height: 768 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();

    // 1. Visit Landing Page as Guest
    console.log('[1/6] Navigating to http://localhost:5173/ as guest...');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });
    await page.waitForSelector('#header-search-form');
    await page.waitForSelector('#hero-service-search');

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_landing_page_guest_searches.png') });
    console.log('✓ Captured 01_landing_page_guest_searches.png');

    // 2. Test Header Search Autocomplete with "deep"
    console.log('[2/6] Testing Header Search autocomplete with "deep"...');
    await page.click('#header-search-input');
    await page.type('#header-search-input', 'deep', { delay: 60 });
    await page.waitForSelector('.sh-header-search-suggestions', { visible: true });
    await new Promise((r) => setTimeout(r, 600));

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_header_search_autocomplete.png') });
    console.log('✓ Captured 02_header_search_autocomplete.png');

    // 3. Submit Header Search -> Navigate to Service Results Page
    console.log('[3/6] Submitting Header Search to navigate to Search Results...');
    await page.keyboard.press('Enter');
    await new Promise((r) => setTimeout(r, 1200));

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_search_results_page.png') });
    console.log('✓ Captured 03_search_results_page.png');

    // 4. Test Book Now as Guest -> Should open AuthRequiredBookingModal
    console.log('[4/6] Testing Book Now as guest on Search Results...');
    const bookButtons = await page.$$('button');
    let bookClicked = false;
    for (const btn of bookButtons) {
      const text = await page.evaluate((el) => el.textContent, btn);
      if (text && text.includes('Book')) {
        await btn.click();
        bookClicked = true;
        break;
      }
    }

    if (bookClicked) {
      await new Promise((r) => setTimeout(r, 600));
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_auth_required_booking_modal.png') });
      console.log('✓ Captured 04_auth_required_booking_modal.png');
    }

    // 5. Navigate back to Home and test Hero Search
    console.log('[5/8] Navigating back to Landing Page for Hero Search testing...');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });
    await page.waitForSelector('#hero-service-search');

    // 5a. Click Hero search when empty to capture Discovery mode with quick pills
    await page.click('#hero-service-search');
    await page.waitForSelector('.sh-search-suggestions-dropdown', { visible: true });
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05a_hero_search_empty_discovery.png') });
    console.log('✓ Captured 05a_hero_search_empty_discovery.png');

    // 5b. Test Custom Location Selector
    await page.click('#hero-location-select');
    await new Promise((r) => setTimeout(r, 400));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05b_hero_location_dropdown.png') });
    console.log('✓ Captured 05b_hero_location_dropdown.png');

    // Close location dropdown by clicking search input
    await page.click('#hero-service-search');
    await page.type('#hero-service-search', 'deep', { delay: 60 });
    await page.waitForSelector('.sh-search-suggestions-dropdown', { visible: true });
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05c_hero_search_autocomplete_deep.png') });
    console.log('✓ Captured 05c_hero_search_autocomplete_deep.png');

    // 6. Click Hero Search submit button -> Navigate to Search Results (NOT creating booking)
    console.log('[6/8] Submitting Hero Search via [Search] button...');
    await page.click('#hero-search-submit-btn');
    await new Promise((r) => setTimeout(r, 1200));

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_hero_search_results.png') });
    console.log('✓ Captured 06_hero_search_results.png');

    console.log('\n======================================================');
    console.log('ALL VERIFICATION FLOWS COMPLETED SUCCESSFULLY!');
    console.log('======================================================\n');
  } catch (err) {
    console.error('Verification error:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runVerification();
