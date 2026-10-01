import { test, expect } from '@playwright/test';

test.describe('Universal Single Sign-In Authentication Flow', () => {
  test('should render enterprise login page and validate input fields', async ({ page }) => {
    await page.goto('/#login');
    await page.waitForLoadState('domcontentloaded');

    // Verify brand heading / title
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible({ timeout: 10000 });

    // Verify universal email and password input fields exist
    const emailInput = page.locator('input[name="email"]');
    const passwordInput = page.locator('input[name="password"]');
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();

    // Verify submit button exists
    const submitBtn = page.locator('#login-submit-btn');
    await expect(submitBtn).toBeVisible();

    // Type email & test validation
    await emailInput.fill('client@example.com');
    await expect(emailInput).toHaveValue('client@example.com');

    // Type password
    await passwordInput.fill('Password123!');
    await expect(passwordInput).toHaveValue('Password123!');

    // Check remember me checkbox
    const rememberMeCheckbox = page.locator('input[type="checkbox"]').first();
    if (await rememberMeCheckbox.isVisible()) {
      await rememberMeCheckbox.check();
      await expect(rememberMeCheckbox).toBeChecked();
    }
  });
});
