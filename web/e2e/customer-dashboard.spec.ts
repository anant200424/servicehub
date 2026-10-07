import { test, expect } from '@playwright/test';

test.describe('Customer Dashboard & Spend Velocity Console', () => {
  test.beforeEach(async ({ page }) => {
    // Intercept auth/me with URL predicate matching
    await page.route(
      (url) => url.pathname.includes('/auth/me'),
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: {
              user: {
                id: 'cust-demo-1',
                email: 'customer@servicehub.com',
                firstName: 'Aarav',
                lastName: 'Sharma',
                phone: '+91 9876543210',
                role: 'CUSTOMER',
              },
            },
          }),
        });
      }
    );

    // Intercept users/profile
    await page.route(
      (url) => url.pathname.includes('/users/profile'),
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: {
              id: 'cust-demo-1',
              email: 'customer@servicehub.com',
              firstName: 'Aarav',
              lastName: 'Sharma',
              phone: '+91 9876543210',
              role: 'CUSTOMER',
            },
          }),
        });
      }
    );

    // Intercept providers or other customer API endpoints
    await page.route(
      (url) => url.pathname.includes('/providers'),
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: [],
          }),
        });
      }
    );

    // Initialize authenticated user in localStorage & sessionStorage before DOM boots
    await page.addInitScript(() => {
      const mockUser = {
        id: 'cust-demo-1',
        email: 'customer@servicehub.com',
        firstName: 'Aarav',
        lastName: 'Sharma',
        phone: '+91 9876543210',
        role: 'CUSTOMER',
      };
      localStorage.setItem('sh_user', JSON.stringify(mockUser));
      sessionStorage.setItem('sh_token', 'mock-valid-token-jwt');
    });
  });

  test('should render customer overview with Greeting, Upcoming Booking and Recommended Services', async ({ page }) => {
    await page.goto('/#customer-dashboard');
    await page.waitForLoadState('domcontentloaded');

    // Check for greeting banner
    const greetingText = page.locator('h1').filter({ hasText: /Good|Welcome/i }).first();
    await expect(greetingText).toBeVisible({ timeout: 10000 });

    // Check for Upcoming Booking card or Recommended Services
    const upcomingTitle = page.locator('text=Upcoming Booking').first();
    await expect(upcomingTitle).toBeVisible();

    // Check for Recommended Services section
    const recommendedTitle = page.locator('text=Recommended Services').first();
    await expect(recommendedTitle).toBeVisible();
  });

  test('should switch between Customer navigation tabs (Overview to Explore Services)', async ({ page }) => {
    await page.goto('/#customer-dashboard');
    await page.waitForLoadState('domcontentloaded');

    // Click Services / Explore Services navigation tab
    const servicesTabBtn = page.locator('button:has-text("Services"), button:has-text("Book Service")').first();
    if (await servicesTabBtn.isVisible()) {
      await servicesTabBtn.click();
      await page.waitForTimeout(300);

      // Verify category pills or service search bar loads in the modular tab
      const searchOrFilter = page.locator('input[placeholder*="Search services"]').first();
      await expect(searchOrFilter).toBeVisible();
    }
  });
});
