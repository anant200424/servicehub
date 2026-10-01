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

  test('should render customer overview with Spend Velocity Console and Donut Chart', async ({ page }) => {
    await page.goto('/#customer-dashboard');
    await page.waitForLoadState('domcontentloaded');

    // Check for Spend Console card
    const consoleCard = page.locator('.sh-spend-console-card').first();
    await expect(consoleCard).toBeVisible({ timeout: 10000 });

    // Metric toggle (Spend vs Visits)
    const visitsBtn = page.locator('button:has-text("Visits")').first();
    if (await visitsBtn.isVisible()) {
      await visitsBtn.click();
      await page.waitForTimeout(200);

      const spendBtn = page.locator('button:has-text("Spend")').first();
      await spendBtn.click();
      await page.waitForTimeout(200);
    }

    // Verify Donut Category Breakdown text is present
    const categoryTitle = page.locator('text=Spending by Category').first();
    await expect(categoryTitle).toBeVisible();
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
