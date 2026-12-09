import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { width: 320, height: 568, name: 'iPhone SE (small mobile)' },
  { width: 375, height: 667, name: 'iPhone 8 (standard mobile)' },
  { width: 390, height: 844, name: 'iPhone 12/13/14 (modern mobile)' },
  { width: 768, height: 1024, name: 'iPad (tablet)' },
  { width: 1024, height: 768, name: 'iPad Pro (laptop/small desktop)' },
  { width: 1280, height: 800, name: 'MacBook Air (medium desktop)' },
  { width: 1440, height: 900, name: 'Full HD Desktop' },
];

test.describe('Responsive Viewport Audit across Admin, Client, and Provider Portals', () => {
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

  for (const vp of VIEWPORTS) {
    test(`Admin Dashboard: Zero horizontal overflow at ${vp.width}px (${vp.name})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/#admin-dashboard');
      await page.waitForLoadState('domcontentloaded');

      const isOverflowing = await page.evaluate(() => {
        const docOverflow = document.documentElement.scrollWidth > window.innerWidth;
        const main = document.querySelector('.sh-dashboard-main');
        const mainOverflow = main ? main.scrollWidth > main.clientWidth : false;
        return docOverflow || mainOverflow;
      });

      expect(isOverflowing).toBe(false);
    });

    test(`Customer Portal: Zero horizontal overflow at ${vp.width}px (${vp.name})`, async ({ page }) => {
      await page.addInitScript(() => {
        const mockCustomer = {
          id: 'usr_cust_01',
          email: 'alex@example.com',
          firstName: 'Alex',
          lastName: 'Kumar',
          role: 'CUSTOMER',
        };
        localStorage.setItem('sh_user', JSON.stringify(mockCustomer));
      });

      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/#customer-dashboard');
      await page.waitForLoadState('domcontentloaded');

      const isOverflowing = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });

      expect(isOverflowing).toBe(false);
    });

    test(`Provider Portal: Zero horizontal overflow at ${vp.width}px (${vp.name})`, async ({ page }) => {
      await page.addInitScript(() => {
        const mockProvider = {
          id: 'usr_prov_01',
          email: 'rahul@provider.com',
          firstName: 'Rahul',
          lastName: 'Verma',
          role: 'PROVIDER',
        };
        localStorage.setItem('sh_user', JSON.stringify(mockProvider));
      });

      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/#provider-dashboard');
      await page.waitForLoadState('domcontentloaded');

      const isOverflowing = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });

      expect(isOverflowing).toBe(false);
    });
  }
});
