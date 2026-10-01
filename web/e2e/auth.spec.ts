import { test, expect } from '@playwright/test';

test.describe('Authentication & Role Switching Flow', () => {
  test('should render login page with role tabs and validate inputs', async ({ page }) => {
    await page.goto('/#login');
    await page.waitForLoadState('domcontentloaded');

    // Verify role tabs (Customer, Professional, Admin)
    const customerRoleBtn = page.locator('button:has-text("Customer")').first();
    const providerRoleBtn = page.locator('button:has-text("Professional")').first();
    const adminRoleBtn = page.locator('button:has-text("Admin")').first();

    await expect(customerRoleBtn).toBeVisible({ timeout: 10000 });
    await expect(providerRoleBtn).toBeVisible();
    await expect(adminRoleBtn).toBeVisible();

    // Switch role to Professional
    await providerRoleBtn.click();
    await page.waitForTimeout(200);

    // Switch back to Customer
    await customerRoleBtn.click();
    await page.waitForTimeout(200);

    // Verify email and password input fields exist
    const emailInput = page.locator('input[name="email"]');
    const passwordInput = page.locator('input[name="password"]');
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();

    // Type email
    await emailInput.fill('client@example.com');
    await expect(emailInput).toHaveValue('client@example.com');
  });
});
