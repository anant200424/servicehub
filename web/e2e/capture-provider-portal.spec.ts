import { test } from '@playwright/test';

test.describe('Capture Provider Portal Visual Verification at 100% Zoom', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const mockProvider = {
        id: 'usr_prov_01',
        email: 'vivekanand.barber@servicehub.com',
        firstName: 'Vivekanand',
        lastName: 'Kumar',
        role: 'PROVIDER',
        specialistName: 'Vivekanand Kumar',
      };
      localStorage.setItem('sh_user', JSON.stringify(mockProvider));
      sessionStorage.setItem('sh_token', 'mock-jwt-token-provider');
    });
  });

  test('Capture Provider Dashboard at 1366x768 Desktop (100% Zoom)', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/#provider-dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    await page.screenshot({
      path: 'C:/Users/Admin/.gemini/antigravity-ide/brain/efccf0aa-e613-429c-9e03-9d616df9beee/provider-dashboard-desktop-1366.png',
      fullPage: false,
    });

    // Also navigate to Earnings & Payouts tab
    const earningsTab = page.locator('#provider-nav-desktop-earnings');
    if (await earningsTab.isVisible()) {
      await earningsTab.click();
      await page.waitForTimeout(800);
      await page.screenshot({
        path: 'C:/Users/Admin/.gemini/antigravity-ide/brain/efccf0aa-e613-429c-9e03-9d616df9beee/provider-earnings-desktop-1366.png',
        fullPage: false,
      });
    }
  });

  test('Capture Provider Dashboard at 390x844 Mobile (Native Composition)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#provider-dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    await page.screenshot({
      path: 'C:/Users/Admin/.gemini/antigravity-ide/brain/efccf0aa-e613-429c-9e03-9d616df9beee/provider-dashboard-mobile-390.png',
      fullPage: false,
    });
  });
});
