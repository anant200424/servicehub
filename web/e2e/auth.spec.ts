import { test, expect } from '@playwright/test';

test.describe('Universal Single Sign-In Authentication Flow', () => {
  test('should render enterprise login page and validate input fields', async ({ page }) => {
    await page.goto('/#login');
    await page.waitForLoadState('domcontentloaded');

    // 1. Verify Back to Home arrow button is visible
    const backBtn = page.locator('#login-back-to-home-btn');
    await expect(backBtn).toBeVisible({ timeout: 10000 });
    await expect(backBtn).toHaveText(/Back to Home|होम पर वापस जाएं/i);

    // 2. Verify brand heading / title
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();

    // 3. Verify universal email and password input fields exist
    const emailInput = page.locator('input[name="email"]');
    const passwordInput = page.locator('input[name="password"]');
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();

    // 4. Verify submit button exists and is initially DISABLED when fields are empty
    const submitBtn = page.locator('#login-submit-btn');
    await expect(submitBtn).toBeVisible();
    await expect(submitBtn).toBeDisabled();

    // 5. Type email & password and test that button enables only when valid
    await emailInput.fill('alex@servicehub.com');
    await expect(submitBtn).toBeDisabled(); // password still empty

    await passwordInput.fill('ServiceHub@2026');
    await expect(submitBtn).toBeEnabled();

    // 6. Check remember me checkbox
    const rememberMeCheckbox = page.locator('input[type="checkbox"]').first();
    if (await rememberMeCheckbox.isVisible()) {
      await rememberMeCheckbox.check();
      await expect(rememberMeCheckbox).toBeChecked();
    }

    // 7. Click Back to Home and verify navigation
    await backBtn.click();
    await page.waitForTimeout(500);
    expect(page.url()).not.toContain('login');
  });

  test('should render enterprise register page and enforce strict validation & button state matrix', async ({ page }) => {
    await page.goto('/#register');
    await page.waitForLoadState('domcontentloaded');

    // 1. Verify Register page loads with clean header and stepper
    const mainTitle = page.locator('.sh-register-main-title');
    await expect(mainTitle).toBeVisible({ timeout: 10000 });
    await expect(mainTitle).toHaveText(/create your account/i);

    const stepper = page.locator('.sh-register-stepper');
    await expect(stepper).toBeVisible();

    // 2. Verify Create Account button is initially DISABLED
    const submitBtn = page.locator('#register-submit-btn');
    await expect(submitBtn).toBeVisible();
    await expect(submitBtn).toBeDisabled();

    // Capture initial clean registration card screenshot
    await page.screenshot({ path: `tests/register-empty-${test.info().project.name}.png`, fullPage: true });

    // 3. Test Customer & Provider role selection toggle
    const customerRadio = page.locator('.sh-register-role-card').first();
    const providerRadio = page.locator('.sh-register-role-card').nth(1);

    await expect(customerRadio).toHaveClass(/active/);
    await providerRadio.click();
    await expect(providerRadio).toHaveClass(/active/);
    await expect(page.locator('#register-business-name')).toBeVisible();

    // Switch back to customer
    await customerRadio.click();
    await expect(customerRadio).toHaveClass(/active/);
    await expect(page.locator('#register-business-name')).not.toBeVisible();

    // 4. Test field inputs
    const firstNameInput = page.locator('#register-first-name');
    const lastNameInput = page.locator('#register-last-name');
    const emailInput = page.locator('#register-email');
    const phoneInput = page.locator('#register-phone');
    const passwordInput = page.locator('#register-password');
    const confirmPasswordInput = page.locator('#register-confirm-password');
    const termsCheckbox = page.locator('#terms');

    // Fill partially: First Name only
    await firstNameInput.fill('Anant');
    await expect(submitBtn).toBeDisabled();

    // Fill Last Name
    await lastNameInput.fill('Kumar');
    await expect(submitBtn).toBeDisabled();

    // Fill Email
    await emailInput.fill('anant@gmail.com');
    await expect(submitBtn).toBeDisabled();

    // Fill Phone
    await phoneInput.fill('9876543210');
    await expect(submitBtn).toBeDisabled();

    // Fill Password
    await passwordInput.fill('ServiceHub@2026');
    await expect(submitBtn).toBeDisabled();

    // Password mismatch
    await confirmPasswordInput.fill('DifferentPass@123');
    await expect(submitBtn).toBeDisabled();

    // Password match
    await confirmPasswordInput.fill('ServiceHub@2026');
    // Still disabled because terms unchecked!
    await expect(submitBtn).toBeDisabled();

    // 5. Accept Terms -> Button becomes ENABLED
    await termsCheckbox.check();
    await expect(termsCheckbox).toBeChecked();
    await expect(submitBtn).toBeEnabled();

    // 6. Test invalid first name disables button
    await firstNameInput.fill('');
    await expect(submitBtn).toBeDisabled();
    await firstNameInput.fill('Anant');
    await expect(submitBtn).toBeEnabled();

    // 7. Verify restrained trust note is visible without unverified claims
    const trustNote = page.locator('.sh-register-trust-note');
    await expect(trustNote).toBeVisible();
    await expect(trustNote).not.toContainText('256-Bit SSL Encrypted');
    await expect(trustNote).not.toContainText('Zero Spam Guarantee');

    // 8. Capture visual screenshots for verification
    await page.screenshot({ path: `tests/register-${test.info().project.name}.png`, fullPage: true });
  });
});
