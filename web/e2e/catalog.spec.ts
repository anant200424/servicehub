import { test, expect } from '@playwright/test';

test.describe('ServiceHub Service Catalog & Discovery', () => {
  test('should load the service catalog page and display verified services', async ({ page }) => {
    await page.goto('/#services');
    await page.waitForLoadState('domcontentloaded');

    // Verify catalog title / discovery banner
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();

    // Verify service search input exists
    const searchInput = page.locator('input[placeholder*="Search catalog"]');
    await expect(searchInput).toBeVisible();

    // Verify visible amenities button exists (sidebar or topbar action)
    const amenitiesBtn = page.locator('button:visible').filter({ hasText: /Amenities|Inclusions/ }).first();
    await expect(amenitiesBtn).toBeVisible();

    // Type in search bar to test dynamic client filter
    await searchInput.fill('Deep Cleaning');
    await page.waitForTimeout(300);

    // Verify search term is reflected in input
    await expect(searchInput).toHaveValue('Deep Cleaning');
  });

  test('should open and close the Amenities & Guarantees modal', async ({ page }) => {
    await page.goto('/#services');
    await page.waitForLoadState('domcontentloaded');

    // Click visible Amenities & Inclusions button
    const amenitiesBtn = page.locator('button:visible').filter({ hasText: /Amenities|Inclusions/ }).first();
    await expect(amenitiesBtn).toBeVisible();
    await amenitiesBtn.click();
    await page.waitForTimeout(300);

    // Verify modal is open by checking for Inclusions & Amenities header
    const modalHeader = page.locator('h2:has-text("Service Inclusions & Amenities")').first();
    await expect(modalHeader).toBeVisible();

    // Close modal via close button
    const closeBtn = page.locator('button[title="Close modal"], button:has-text("Cancel")').first();
    await expect(closeBtn).toBeVisible();
    await closeBtn.click();

    // Verify modal closes
    await expect(modalHeader).not.toBeVisible();
  });

  test('should toggle desktop filters visibility when clicking Hide/Show filters', async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'Desktop filter toggle is for viewport >= 960px');
    await page.goto('/#services');
    await page.waitForLoadState('domcontentloaded');

    const toggleBtn = page.locator('.sh-desktop-filter-toggle');
    if (await toggleBtn.isVisible()) {
      const initialText = await toggleBtn.innerText();
      expect(initialText).toContain('Hide Filters');

      // Click to hide
      await toggleBtn.click();
      await page.waitForTimeout(200);
      const afterText = await toggleBtn.innerText();
      expect(afterText).toContain('Show Filters');

      // Click to show again
      await toggleBtn.click();
      await page.waitForTimeout(200);
      const finalText = await toggleBtn.innerText();
      expect(finalText).toContain('Hide Filters');
    }
  });
});
