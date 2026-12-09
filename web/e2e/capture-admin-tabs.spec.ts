import { test, expect } from '@playwright/test';

test.describe('Capture Admin Portal Visual Verification at 100% Zoom', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const mockAdmin = {
        id: 'usr_admin_master',
        email: 'admin@servicehub.com',
        firstName: 'Vikram',
        lastName: 'Malhotra',
        role: 'ADMIN',
      };
      localStorage.setItem('sh_user', JSON.stringify(mockAdmin));
      sessionStorage.setItem('sh_token', 'mock-jwt-token-admin');
    });
  });

  test('Capture Overview, Operations, Analytics, Bookings, Support at 1366x768', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/#admin-dashboard');
    await page.waitForLoadState('networkidle');

    // 1. Overview Tab
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: 'C:/Users/Admin/.gemini/antigravity-ide/brain/efccf0aa-e613-429c-9e03-9d616df9beee/admin-overview-verification.png',
      fullPage: false,
    });

    // 2. Click Operations
    const opsBtn = page.locator('button.sh-admin-nav-item', { hasText: 'Operations' }).first();
    if (await opsBtn.isVisible()) {
      await opsBtn.click();
      await page.waitForTimeout(1200);
      await page.screenshot({
        path: 'C:/Users/Admin/.gemini/antigravity-ide/brain/efccf0aa-e613-429c-9e03-9d616df9beee/admin-operations-verification.png',
        fullPage: false,
      });
    }

    // 3. Click Analytics
    const analyticsBtn = page.locator('button.sh-admin-nav-item', { hasText: 'Analytics' }).first();
    if (await analyticsBtn.isVisible()) {
      await analyticsBtn.click();
      await page.waitForTimeout(1200);
      await page.screenshot({
        path: 'C:/Users/Admin/.gemini/antigravity-ide/brain/efccf0aa-e613-429c-9e03-9d616df9beee/admin-analytics-verification.png',
        fullPage: false,
      });
    }

    // 4. Click Bookings
    const bookingsBtn = page.locator('button.sh-admin-nav-item', { hasText: 'Bookings' }).first();
    if (await bookingsBtn.isVisible()) {
      await bookingsBtn.click();
      await page.waitForTimeout(1200);
      await page.screenshot({
        path: 'C:/Users/Admin/.gemini/antigravity-ide/brain/efccf0aa-e613-429c-9e03-9d616df9beee/admin-bookings-verification.png',
        fullPage: false,
      });
    }

    // 5. Click Support
    const supportBtn = page.locator('button.sh-admin-nav-item', { hasText: 'Support' }).first();
    if (await supportBtn.isVisible()) {
      await supportBtn.click();
      await page.waitForTimeout(1200);
      await page.screenshot({
        path: 'C:/Users/Admin/.gemini/antigravity-ide/brain/efccf0aa-e613-429c-9e03-9d616df9beee/admin-support-verification.png',
        fullPage: false,
      });
    }
  });
});
