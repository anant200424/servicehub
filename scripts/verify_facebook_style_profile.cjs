const { chromium } = require('../web/node_modules/@playwright/test');
const path = require('path');

async function testProfilePage() {
  console.log('🚀 Starting Verification of Facebook-Style Customer Profile & Settings Page...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    ignoreHTTPSErrors: true,
  });

  const page = await context.newPage();

  // Navigate to login
  await page.goto('https://localhost:5173/#login', { waitUntil: 'networkidle' }).catch(async () => {
    await page.goto('http://localhost:5173/#login', { waitUntil: 'networkidle' });
  });

  await page.waitForTimeout(1000);
  await page.fill('input[type="email"], input[name="email"]', 'alex@servicehub.com');
  await page.fill('input[type="password"], input[name="password"]', 'ServiceHub@2026');
  await page.click('button[type="submit"]');

  await page.waitForTimeout(4500);

  // Navigate to Profile tab
  console.log('Navigating to Profile tab...');
  const profileNav = page.locator('button:has-text("Profile"), a:has-text("Profile"), [data-tab="profile"]').first();
  if (await profileNav.isVisible()) {
    await profileNav.click();
    await page.waitForTimeout(1500);
  }

  const artifactDir = path.resolve('C:/Users/Admin/.gemini/antigravity-ide/brain/ae3ecfb6-ae45-430d-afcb-5f0907d5d0b7');

  // Screenshot 1: Full Facebook-Style Profile (Overview & About)
  await page.screenshot({ path: path.join(artifactDir, 'customer_profile_facebook_style.png') });
  console.log('📸 Saved customer_profile_facebook_style.png');

  // Test Sub-Tab 2: Saved Addresses
  console.log('Testing Address Book sub-tab...');
  const addrTab = page.locator('button:has-text("Address Book"), button:has-text("वितरण पते")').first();
  if (await addrTab.isVisible()) {
    await addrTab.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(artifactDir, 'customer_profile_addresses_tab.png') });
    console.log('📸 Saved customer_profile_addresses_tab.png');
  }

  // Test Sub-Tab 3: Security & Credentials
  console.log('Testing Security & Credentials sub-tab...');
  const secTab = page.locator('button:has-text("Security & Credentials"), button:has-text("सुरक्षा व पासकी")').first();
  if (await secTab.isVisible()) {
    await secTab.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(artifactDir, 'customer_profile_security_tab.png') });
    console.log('📸 Saved customer_profile_security_tab.png');
  }

  // Test Sub-Tab 4: Wallet & Escrow
  console.log('Testing Wallet & Escrow sub-tab...');
  const walletTab = page.locator('button:has-text("Wallet & Escrow"), button:has-text("एस्क्रो वॉलेट")').first();
  if (await walletTab.isVisible()) {
    await walletTab.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(artifactDir, 'customer_profile_wallet_tab.png') });
    console.log('📸 Saved customer_profile_wallet_tab.png');
  }

  // Also check Settings page
  console.log('Navigating to Settings tab...');
  const settingsNav = page.locator('button:has-text("Settings"), a:has-text("Settings")').first();
  if (await settingsNav.isVisible()) {
    await settingsNav.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(artifactDir, 'customer_settings_page.png') });
    console.log('📸 Saved customer_settings_page.png');
  }

  // Toggle Dark Mode and capture profile in dark mode
  console.log('Testing Dark Mode...');
  const themeToggle = page.locator('button[title*="theme"], button:has-text("EN"), [aria-label*="theme"]').first();
  // Click theme icon in top header
  const darkIcon = page.locator('header button:has(svg)').filter({ hasText: '' });
  const themeBtn = page.locator('text=EN').locator('..').locator('button, svg').first();
  const toggleBtn = page.locator('button:has(svg.lucide-moon), button:has(svg.lucide-sun)').first();
  if (await toggleBtn.isVisible()) {
    await toggleBtn.click();
    await page.waitForTimeout(1000);
    if (await profileNav.isVisible()) {
      await profileNav.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: path.join(artifactDir, 'customer_profile_facebook_style_dark.png') });
      console.log('📸 Saved customer_profile_facebook_style_dark.png');
    }
  }

  await browser.close();
  console.log('🏁 Verification script finished successfully!');
}

testProfilePage().catch(err => {
  console.error('Error in profile test:', err);
  process.exit(1);
});
