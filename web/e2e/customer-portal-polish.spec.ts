import { test, expect } from '@playwright/test';

test.describe('Customer Portal Production-Grade UI/UX & Mobile Transformation Audit', () => {
  test.beforeEach(async ({ page }) => {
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
  });

  test('1. Verify Desktop Customer Home at 100% Zoom (1280x800)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/#customer-dashboard');
    await page.waitForLoadState('domcontentloaded');

    // Verify natural greeting
    await expect(page.getByText(/Alex 👋/i)).toBeVisible({ timeout: 8000 });

    // Verify primary search
    const searchInput = page.locator('.sh-customer-primary-search-form input');
    await expect(searchInput).toBeVisible();

    // Verify categories rail
    const categoryRail = page.locator('.sh-customer-category-rail');
    await expect(categoryRail).toBeVisible();

    // Verify upcoming booking card (if present)
    const upcomingCard = page.locator('.sh-upcoming-booking-card');
    await expect(upcomingCard).toBeVisible();

    // Verify recommended services grid
    const serviceGrid = page.locator('.sh-customer-services-adaptive-grid');
    await expect(serviceGrid).toBeVisible();

    // Verify zero horizontal overflow
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);

    await page.screenshot({ path: 'tests/09_customer_desktop_home.png' });
  });

  test('2. Verify iPhone 16 Pro Max Customer Home (430x932)', async ({ page }) => {
    await page.setViewportSize({ width: 430, height: 932 });
    await page.goto('/#customer-dashboard');
    await page.waitForLoadState('domcontentloaded');

    // Verify greeting
    await expect(page.getByText(/Alex 👋/i)).toBeVisible({ timeout: 8000 });

    // Verify mobile bottom nav
    const bottomNav = page.locator('.sh-customer-mobile-bottom-nav');
    await expect(bottomNav).toBeVisible();

    // Verify primary search input in body
    const searchInput = page.locator('.sh-customer-primary-search-form input');
    await expect(searchInput).toBeVisible();

    // Verify categories rail
    const categoryRail = page.locator('.sh-customer-category-rail');
    await expect(categoryRail).toBeVisible();

    // Verify zero horizontal overflow
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);

    // Initial viewport screenshot
    await page.screenshot({ path: 'tests/10_customer_iphone16_home.png' });

    // Scroll down slightly to see service cards
    await page.mouse.wheel(0, 450);
    await page.evaluate(() => window.scrollBy(0, 450));
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'tests/11_customer_iphone16_scrolled.png' });
  });

  test('3. Verify iPhone 16 Pro Max Customer Bookings Tab', async ({ page }) => {
    await page.setViewportSize({ width: 430, height: 932 });
    await page.goto('/#customer-bookings');
    await page.waitForLoadState('domcontentloaded');

    await expect(page.getByText(/My Service Bookings|मेरी सभी बुकिंग्स/i)).toBeVisible({ timeout: 8000 });

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);

    await page.screenshot({ path: 'tests/12_customer_iphone16_bookings.png' });
  });

  test('4. Verify iPhone 16 Pro Max Customer Public Catalog Tab', async ({ page }) => {
    await page.setViewportSize({ width: 430, height: 932 });
    await page.goto('/#services');
    await page.waitForLoadState('domcontentloaded');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);

    await page.screenshot({ path: 'tests/13_customer_iphone16_services.png' });
  });

  test('5. Verify iPhone 16 Pro Max Customer Profile Tab', async ({ page }) => {
    await page.setViewportSize({ width: 430, height: 932 });
    await page.goto('/#customer-profile');
    await page.waitForLoadState('domcontentloaded');

    await expect(page.getByText(/My Profile & Address Book|प्रोफ़ाइल एवं पते/i)).toBeVisible({ timeout: 8000 });

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);

    await page.screenshot({ path: 'tests/14_customer_iphone16_profile.png' });
  });

  test('6. Verify iPhone 16 Pro Max Dashboard Services Tab via Bottom Nav', async ({ page }) => {
    await page.setViewportSize({ width: 430, height: 932 });
    await page.goto('/#customer-dashboard');
    await page.waitForLoadState('domcontentloaded');

    // Click Services tab in bottom navigation
    const servicesBtn = page.locator('.sh-customer-mobile-bottom-nav button').filter({ hasText: /Services/i });
    await servicesBtn.click();
    await page.waitForTimeout(300);

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);

    await page.screenshot({ path: 'tests/15_customer_iphone16_dashboard_services.png' });
  });
});
