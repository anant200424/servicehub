import { test, expect } from '@playwright/test';

test.describe('Production Auth & Chatbot UI/UX Polish Verification', () => {
  test('1. Verify Login Page UI/UX at 100% Zoom', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/#login');
    await page.waitForLoadState('domcontentloaded');

    // Header brand and back to home
    const backBtn = page.locator('#login-back-to-home-btn');
    await expect(backBtn).toBeVisible({ timeout: 8000 });
    const headerBrand = page.locator('.sh-auth-brand-btn');
    await expect(headerBrand).toBeVisible();

    // Check auth card
    const authCard = page.locator('.sh-auth-card');
    await expect(authCard).toBeVisible();

    // Main heading
    const heading = page.locator('#sh-login-main-heading');
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText(/sign in to your account|welcome back/i);

    // Inputs & CTA
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('#login-submit-btn')).toBeVisible();

    // Verify Chatbot teaser pill is NOT covering the login card
    const teaserPill = page.locator('.sh-launcher-teaser-pill');
    await expect(teaserPill).not.toBeVisible();

    // Take screenshot of polished Login screen
    await page.screenshot({ path: 'tests/01_login_desktop_polished.png', fullPage: true });
  });

  test('2. Verify Register Page UI/UX & Role Toggle at 100% Zoom', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 850 });
    await page.goto('/#register');
    await page.waitForLoadState('domcontentloaded');

    // Header & Stepper
    await expect(page.locator('#register-back-to-home-btn')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('.sh-register-stepper')).toBeVisible();

    // Title
    const mainTitle = page.locator('#sh-register-main-heading');
    await expect(mainTitle).toBeVisible();
    await expect(mainTitle).toHaveText(/create your account/i);

    // Role selector options
    const customerRole = page.locator('.sh-register-role-card').first();
    const partnerRole = page.locator('.sh-register-role-card').nth(1);
    await expect(customerRole).toBeVisible();
    await expect(partnerRole).toBeVisible();
    await expect(customerRole).toHaveClass(/active/);

    // Check customer copy
    await expect(customerRole).toContainText(/Customer/i);
    await expect(customerRole).toContainText(/trusted home services|विश्वसनीय सेवाएं/i);

    // Check partner copy
    await expect(partnerRole).toContainText(/Service Partner/i);
    await expect(partnerRole).toContainText(/grow your business|व्यापार बढ़ाएं/i);

    // Verify teaser pill is NOT covering the register card
    const teaserPill = page.locator('.sh-launcher-teaser-pill');
    await expect(teaserPill).not.toBeVisible();

    // Screenshot customer form
    await page.screenshot({ path: 'tests/02_register_customer_polished.png', fullPage: true });

    // Toggle to partner
    await partnerRole.click();
    await expect(partnerRole).toHaveClass(/active/);
    await expect(page.locator('#register-business-name')).toBeVisible();

    // Screenshot partner form
    await page.screenshot({ path: 'tests/03_register_partner_polished.png', fullPage: true });
  });

  test('3. Verify OTP Screen UI/UX Presentation', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/#register');
    await page.waitForLoadState('domcontentloaded');

    // Fill valid data to advance to OTP
    const uniqueSuffix = Date.now().toString().slice(-6);
    const testPhone = `98${Date.now().toString().slice(-8)}`;
    const testEmail = `user.${uniqueSuffix}@servicehub-verify.com`;

    await page.locator('#register-first-name').fill('Aarav');
    await page.locator('#register-last-name').fill('Patel');
    await page.locator('#register-email').fill(testEmail);
    await page.locator('#register-phone').fill(testPhone);
    await page.locator('#register-password').fill('ServiceHub@2026');
    await page.locator('#register-confirm-password').fill('ServiceHub@2026');
    await page.locator('#terms').check();

    const submitBtn = page.locator('#register-submit-btn');
    await expect(submitBtn).toBeEnabled();
    await submitBtn.click();

    // Should transition to OTP step
    const otpBox = page.locator('.sh-otp-box').first();
    await expect(otpBox).toBeVisible({ timeout: 10000 });

    // Verify OTP presentation
    const otpHeading = page.locator('#sh-register-main-heading');
    await expect(otpHeading).toHaveText(/verify your account/i);

    // Screenshot polished OTP screen
    await page.screenshot({ path: 'tests/04_otp_verification_polished.png', fullPage: true });
  });

  test('4. Verify Forgot Password and Reset Password UI/UX', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/#login');
    await page.waitForLoadState('domcontentloaded');

    // Click Forgot Password
    const forgotBtn = page.getByRole('button', { name: /Forgot Password/i });
    await expect(forgotBtn).toBeVisible({ timeout: 8000 });
    await forgotBtn.click();

    // Verify Forgot Password view
    await expect(page.locator('#forgot-email')).toBeVisible();
    await expect(page.locator('#send-reset-btn')).toBeVisible();
    await page.screenshot({ path: 'tests/05_forgot_password_request.png', fullPage: true });
  });

  test('5. Verify Chatbot Launcher, Header & Panel Polish', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    // Launcher button
    const launcher = page.locator('#sh-main-chatbot-launcher');
    await expect(launcher).toBeVisible({ timeout: 8000 });

    // Open chatbot
    await launcher.click();

    // Verify chatbot window is open
    const chatWindow = page.locator('.sh-chatbot-window');
    await expect(chatWindow).toBeVisible();

    // Verify clean header: ServiceHub Assistant and Online status
    await expect(chatWindow.getByText(/ServiceHub Assistant/i)).toBeVisible();
    await expect(chatWindow.getByText(/Online/i)).toBeVisible();

    // Verify minimize button exists
    await expect(page.locator('#sh-chatbot-minimize-btn')).toBeVisible();

    // Verify composer input
    const chatInput = chatWindow.locator('input[type="text"]');
    await expect(chatInput).toBeVisible();

    // Wait for popup animation to fully complete
    await page.waitForTimeout(350);

    // Screenshot polished open chatbot
    await page.screenshot({ path: 'tests/06_chatbot_panel_polished.png' });
  });

  test('6. Verify Mobile Viewport Layout (375x667)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/#login');
    await page.waitForLoadState('domcontentloaded');

    await expect(page.locator('#login-back-to-home-btn')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('#sh-login-main-heading')).toBeVisible();
    await expect(page.locator('#login-submit-btn')).toBeVisible();

    // Check no horizontal overflow
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);

    await page.screenshot({ path: 'tests/07_login_mobile_375.png', fullPage: true });

    // Check Register Mobile
    await page.goto('/#register');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.locator('#sh-register-main-heading')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('#register-submit-btn')).toBeVisible();

    const regScrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const regClientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(regScrollWidth).toBeLessThanOrEqual(regClientWidth + 2);

    await page.screenshot({ path: 'tests/08_register_mobile_375.png', fullPage: true });
  });
});
