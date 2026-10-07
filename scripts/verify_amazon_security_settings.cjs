const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\6f8c8a33-dd2b-40e3-8cb7-d95215266a39';

async function verifyAmazonSecuritySettings() {
  console.log('🚀 Running Amazon-Style Security Settings Verification...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1, // 100% desktop scale
    ignoreHTTPSErrors: true,
  });

  await context.addInitScript(() => {
    localStorage.setItem(
      'sh_user',
      JSON.stringify({
        id: 'usr_cust_01',
        email: 'alex@servicehub.com',
        firstName: 'Alex',
        lastName: 'Morgan',
        role: 'CUSTOMER',
      })
    );
    localStorage.setItem('sh_token', 'mock_token_for_verification');
  });

  const page = await context.newPage();

  const candidateUrls = [
    'https://localhost:5173/#customer',
    'https://localhost:5174/#customer',
    'http://localhost:5173/#customer',
    'http://localhost:5174/#customer',
  ];

  let connected = false;
  for (const url of candidateUrls) {
    try {
      console.log(`Trying ${url}...`);
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 8000 });
      console.log(`Connected to ${url}`);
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

  // 1. Click Security Tab in Sidebar
  console.log('Navigating to Security tab...');
  const securityNav = page.locator('button:has-text("Security")').first();
  await securityNav.click();
  await page.waitForTimeout(1000);

  // 2. Capture Full Overview with Executive Posture Score and Section Navigation
  const overviewShot = path.join(ARTIFACTS_DIR, 'security_amazon_overview_verified.png');
  await page.screenshot({ path: overviewShot });
  console.log('Saved Overview Screenshot to:', overviewShot);

  // 3. Test "Run Audit" button
  console.log('Testing "Run Audit" button in security posture banner...');
  const auditBtn = page.locator('button:has-text("Run Audit"), button:has-text("सुरक्षा ऑडिट चलाएं")').first();
  if (await auditBtn.isVisible()) {
    await auditBtn.click();
    await page.waitForTimeout(1500);
  }

  // 4. Test Section Tab Filtering: Two-Step Verification
  console.log('Testing Section Tab: Two-Step Verification...');
  const mfaTab = page.locator('button:has-text("Two-Step Verification"), button:has-text("दो-चरणीय प्रमाणीकरण")').first();
  if (await mfaTab.isVisible()) {
    await mfaTab.click();
    await page.waitForTimeout(600);
    const mfaShot = path.join(ARTIFACTS_DIR, 'security_amazon_mfa_tab_verified.png');
    await page.screenshot({ path: mfaShot });
    console.log('Saved 2FA Tab Screenshot to:', mfaShot);

    // Test Configure QR Code modal
    const qrBtn = page.locator('button:has-text("Configure QR Code")').first();
    if (await qrBtn.isVisible()) {
      await qrBtn.click();
      await page.waitForTimeout(600);
      const qrModalShot = path.join(ARTIFACTS_DIR, 'security_amazon_qr_modal_verified.png');
      await page.screenshot({ path: qrModalShot });
      console.log('Saved QR Modal Screenshot to:', qrModalShot);
      // Close modal
      const closeBtn = page.locator('button[aria-label="Close"], button:has-text("Cancel"), button:has-text("✕")').first();
      if (await closeBtn.isVisible()) await closeBtn.click();
      await page.waitForTimeout(400);
    }
  }

  // 5. Test Section Tab Filtering: Connected Devices
  console.log('Testing Section Tab: Connected Devices...');
  const devicesTab = page.locator('button:has-text("Connected Devices"), button:has-text("सक्रिय उपकरण")').first();
  if (await devicesTab.isVisible()) {
    await devicesTab.click();
    await page.waitForTimeout(600);
    const devicesShot = path.join(ARTIFACTS_DIR, 'security_amazon_devices_tab_verified.png');
    await page.screenshot({ path: devicesShot });
    console.log('Saved Devices Tab Screenshot to:', devicesShot);
  }

  // 6. Test Section Tab Filtering: Security Audit Log & Export
  console.log('Testing Section Tab: Security Audit Log...');
  const auditTab = page.locator('button:has-text("Security Audit Trail"), button:has-text("सुरक्षा ऑडिट ट्रेल")').first();
  if (await auditTab.isVisible()) {
    await auditTab.click();
    await page.waitForTimeout(600);
    const auditShot = path.join(ARTIFACTS_DIR, 'security_amazon_audit_tab_verified.png');
    await page.screenshot({ path: auditShot });
    console.log('Saved Audit Log Tab Screenshot to:', auditShot);

    // Test Export CSV click
    const exportBtn = page.locator('button:has-text("Export CSV")').first();
    if (await exportBtn.isVisible()) {
      await exportBtn.click();
      await page.waitForTimeout(500);
    }
  }

  // 7. Reset back to "All Sections" for full comprehensive view
  console.log('Resetting to All Sections...');
  const allTab = page.locator('button:has-text("All Sections"), button:has-text("सभी अनुभाग")').first();
  if (await allTab.isVisible()) {
    await allTab.click();
    await page.waitForTimeout(600);
    const allSectionsShot = path.join(ARTIFACTS_DIR, 'security_amazon_all_sections_verified.png');
    await page.screenshot({ path: allSectionsShot });
    console.log('Saved All Sections Screenshot to:', allSectionsShot);
  }

  await browser.close();
  console.log('✅ Amazon-Style Security Settings Verification completed!');
}

verifyAmazonSecuritySettings().catch((err) => {
  console.error('❌ Verification error:', err);
  process.exit(1);
});
