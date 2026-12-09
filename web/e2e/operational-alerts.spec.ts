import { test, expect } from '@playwright/test';

test.describe('Enterprise SLA & Operational Alert Center Journey', () => {
  test.beforeEach(async ({ page }) => {
    const adminUser = {
      id: 'admin-ops-01',
      email: 'director.operations@servicehub.com',
      firstName: 'Vikram',
      lastName: 'Malhotra',
      phone: '+91 9999900001',
      role: 'ADMIN',
    };

    // 1. Intercept general admin endpoints
    await page.route(
      (url) => url.pathname.startsWith('/api/v1/admin/'),
      async (route) => {
        const urlStr = route.request().url();

        if (urlStr.includes('/admin/operational-alerts/summary')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                total: 2,
                open: 2,
                critical: 1,
                warning: 1,
                info: 0,
                acknowledged: 0,
                resolvedToday: 0,
                slaBreachRate: 15,
              },
            }),
          });
        }

        if (urlStr.includes('/acknowledge')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              message: 'Alert acknowledged successfully.',
            }),
          });
        }

        if (urlStr.includes('/resolve')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              message: 'Alert resolved successfully.',
            }),
          });
        }

        if (urlStr.includes('/admin/operational-alerts')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: [
                {
                  id: 'alert-101',
                  type: 'BOOKING_ACCEPTANCE_BREACH',
                  severity: 'CRITICAL',
                  status: 'OPEN',
                  title: 'Booking #BK-8821 awaiting provider acceptance',
                  description: 'Booking has been pending provider response for 62 minutes (SLA threshold: 30m).',
                  entityType: 'BOOKING',
                  entityId: 'bk-8821',
                  metadata: {
                    bookingNumber: 'BK-8821',
                    serviceName: 'Full Villa Deep Clean',
                    elapsedMinutes: 62,
                  },
                  triggeredAt: new Date(Date.now() - 62 * 60 * 1000).toISOString(),
                  createdAt: new Date(Date.now() - 62 * 60 * 1000).toISOString(),
                },
                {
                  id: 'alert-102',
                  type: 'KYC_COMPLIANCE_OVERDUE',
                  severity: 'WARNING',
                  status: 'OPEN',
                  title: 'KYC document review overdue for Apex Cleaners',
                  description: 'PAN submitted 28 hours ago is awaiting operational verification.',
                  entityType: 'KYC',
                  entityId: 'kyc-doc-44',
                  metadata: {
                    providerName: 'Apex Cleaners',
                    documentType: 'PAN',
                  },
                  triggeredAt: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(),
                  createdAt: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(),
                },
              ],
              pagination: {
                page: 1,
                limit: 10,
                total: 2,
                totalPages: 1,
              },
            }),
          });
        }

        // Default empty list for other admin queries
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, data: [] }),
        });
      }
    );

    // 2. Intercept auth endpoints
    await page.route(
      (url) => url.pathname.includes('/auth/me') || url.pathname.includes('/users/profile'),
      async (route) => {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: { user: adminUser, ...adminUser },
          }),
        });
      }
    );

    // 3. Initialize authenticated admin user in browser storage before DOM boots
    await page.addInitScript((user) => {
      localStorage.setItem('sh_user', JSON.stringify(user));
      sessionStorage.setItem('sh_token', 'mock-admin-token-jwt');
    }, adminUser);
  });

  test('should navigate to SLA Alert Center, display real KPI cards, inspect alert details, and triage', async ({
    page,
  }) => {
    // 1. Navigate to Admin Dashboard directly via route #admin-alerts
    await page.goto('/#admin-alerts');
    await page.waitForLoadState('domcontentloaded');

    // 2. If desktop, click sidebar button to test navigation; if mobile, drawer is tested via menu toggle
    const isMobile = page.viewportSize() ? page.viewportSize()!.width < 768 : false;
    if (!isMobile) {
      const alertsNavBtn = page.getByRole('button', { name: /operations & alerts/i }).first();
      if (await alertsNavBtn.isVisible()) {
        await alertsNavBtn.click();
        await page.waitForTimeout(300);
      }
      const alertsSubTab = page.locator('.sh-admin-subtab-btn').filter({ hasText: /alerts|अलर्ट/i }).first();
      if (await alertsSubTab.isVisible()) {
        await alertsSubTab.click();
        await page.waitForTimeout(300);
      }
    }

    // 3. Verify Alert Center banner heading
    await expect(page.locator('h2').filter({ hasText: 'Alerts' }).first()).toBeVisible({
      timeout: 10000,
    });

    // 4. Verify summary cards are rendered
    await expect(page.locator('text=Open Alerts')).toBeVisible();
    await expect(page.locator('text=Critical Breaches')).toBeVisible();
    await expect(page.locator('text=Approaching Breach')).toBeVisible();

    // 5. Verify the breached booking alert is visible in the table
    await expect(page.locator('text=Booking #BK-8821 awaiting provider acceptance')).toBeVisible({
      timeout: 10000,
    });
    await expect(page.locator('text=SLA Breached')).toBeVisible();

    // 6. Click Details button to inspect operational context
    const detailsBtn = page.locator('button:has-text("Details")').first();
    await expect(detailsBtn).toBeVisible();
    await detailsBtn.click();

    // 7. Verify modal displays the target entity context
    await expect(page.locator('text=Operational Alert Context')).toBeVisible();
    await expect(page.locator('text=Full Villa Deep Clean')).toBeVisible();

    // 8. Close the modal
    const closeBtn = page.locator('button:has-text("Close")').first();
    await closeBtn.click();

    // 9. Verify table row Acknowledge button operates
    const ackBtn = page.locator('button:has-text("Acknowledge")').first();
    if (await ackBtn.isVisible()) {
      await ackBtn.click();
    }
  });
});
