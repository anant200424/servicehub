const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');
const fs = require('fs');

async function verifyImages() {
  console.log('🚀 Starting Verification of Distinct Service Images...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    ignoreHTTPSErrors: true,
  });

  await context.addInitScript(() => {
    localStorage.setItem('sh_user', JSON.stringify({
      id: 'usr_cust_01',
      email: 'alex@example.com',
      firstName: 'Alex',
      lastName: 'Morgan',
      role: 'CUSTOMER',
    }));
    localStorage.setItem('sh_token', 'mock_token_for_verification');
  });

  const page = await context.newPage();

  try {
    await page.goto('https://localhost:5173/#customer', { waitUntil: 'networkidle', timeout: 15000 });
  } catch (e) {
    console.log('Trying http://localhost:5173/#customer ...');
    await page.goto('http://localhost:5173/#customer', { waitUntil: 'networkidle', timeout: 15000 });
  }

  await page.waitForTimeout(2000);

  // Navigate to Services tab
  console.log('Clicking on Services in customer sidebar...');
  const servicesNav = page.locator('button:has-text("Services"), a:has-text("Services")').first();
  if (await servicesNav.isVisible()) {
    await servicesNav.click();
    await page.waitForTimeout(1500);
  }

  // Click on "Deep Cleaning" category filter pill
  console.log('Clicking on Deep Cleaning category pill...');
  const deepCleaningPill = page.locator('.sh-category-pills-row button:has-text("Deep Cleaning"), button:has-text("डीप क्लीनिंग")').first();
  if (await deepCleaningPill.isVisible()) {
    await deepCleaningPill.click();
    await page.waitForTimeout(1000);
  }

  // Extract all cards and their image src and natural sizes
  const cards = await page.evaluate(() => {
    const cardEls = document.querySelectorAll('.sh-customer-service-card, [style*="border-radius: 14px"], [style*="borderRadius: 14px"]');
    const results = [];
    cardEls.forEach(card => {
      const titleEl = card.querySelector('h3, [style*="fontWeight: 700"], [style*="font-weight: 700"]');
      const imgEl = card.querySelector('img');
      if (titleEl && imgEl) {
        results.push({
          title: titleEl.innerText.trim(),
          src: imgEl.src,
          naturalWidth: imgEl.naturalWidth,
          naturalHeight: imgEl.naturalHeight,
          complete: imgEl.complete
        });
      }
    });
    return results;
  });

  console.log('\n--- Deep Cleaning Services Images ---');
  console.log(`Found ${cards.length} cards:`);
  const imageSources = new Set();
  cards.forEach((c, idx) => {
    console.log(`[${idx + 1}] ${c.title}`);
    console.log(`    Image: ${c.src}`);
    console.log(`    Loaded: ${c.complete && c.naturalWidth > 0 ? 'YES' : 'NO'} (${c.naturalWidth}x${c.naturalHeight}px)`);
    imageSources.add(c.src);
  });

  const allDistinct = imageSources.size === cards.length;
  console.log(`\nUnique images count: ${imageSources.size} / ${cards.length}`);
  console.log(allDistinct ? '✅ PASS: Every Deep Cleaning service has a UNIQUE distinct image!' : '❌ DUPLICATES FOUND');

  const artifactDir = path.resolve('C:/Users/Admin/.gemini/antigravity-ide/brain/ae3ecfb6-ae45-430d-afcb-5f0907d5d0b7');
  const screenshotPath = path.join(artifactDir, 'customer_deep_cleaning_distinct_images.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log(`📸 Screenshot saved to: ${screenshotPath}`);

  // Scroll the actual scrollable container (.sh-dashboard-main)
  await page.evaluate(() => {
    const main = document.querySelector('.sh-dashboard-main');
    if (main) main.scrollTop = 400;
  });
  await page.waitForTimeout(500);
  const screenshotScrolledPath = path.join(artifactDir, 'customer_deep_cleaning_row2.png');
  await page.screenshot({ path: screenshotScrolledPath, fullPage: false });
  console.log(`📸 Row 2 screenshot saved to: ${screenshotScrolledPath}`);

  // Also check AC & Appliance category
  console.log('\n--- Checking AC & Appliance Category ---');
  const acPill = page.locator('.sh-category-pills-row button:has-text("AC & Appliance"), button:has-text("एसी व उपकरण")').first();
  if (await acPill.isVisible()) {
    await acPill.click();
    await page.waitForTimeout(1000);

    const acCards = await page.evaluate(() => {
      const cardEls = document.querySelectorAll('.sh-customer-service-card, [style*="border-radius: 14px"], [style*="borderRadius: 14px"]');
      const results = [];
      cardEls.forEach(card => {
        const titleEl = card.querySelector('h3, [style*="fontWeight: 700"], [style*="font-weight: 700"]');
        const imgEl = card.querySelector('img');
        if (titleEl && imgEl) {
          results.push({
            title: titleEl.innerText.trim(),
            src: imgEl.src,
            naturalWidth: imgEl.naturalWidth,
          });
        }
      });
      return results;
    });

    console.log(`Found ${acCards.length} AC & Appliance cards:`);
    acCards.forEach((c, idx) => {
      console.log(`[${idx + 1}] ${c.title} -> ${c.src}`);
    });
  }

  await browser.close();
  console.log('\n🏁 Audit completed!');
}

verifyImages().catch(err => {
  console.error('Error during verification:', err);
  process.exit(1);
});
