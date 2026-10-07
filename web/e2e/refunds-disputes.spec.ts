import { test, expect } from '@playwright/test';

test.describe('Enterprise Refunds & Dispute Management Journey', () => {
  test.beforeEach(async ({ page }) => {
    const adminUser = {
      id: 'admin-refund-01',
      _id: 'admin-refund-01',
      email: 'lead.refunds@servicehub.com',
      firstName: 'Anant',
      lastName: 'FinanceLead',
      phone: '+91 9999900003',
      role: 'ADMIN',
    };

    const mockRefunds = [
      {
        _id: 'rfnd-doc-001',
        refundNumber: 'RFND-2026-100245',
        bookingId: {
          _id: 'bk-9901',
          bookingNumber: 'BK-9901',
          status: 'COMPLETED',
          totalAmount: 1200,
        },
        paymentId: {
          _id: 'pay-001',
          orderId: 'order_test_rzp_001',
          amount: 1200,
          currency: 'INR',
          status: 'PAID',
          gateway: 'RAZORPAY',
        },
        customerId: {
          _id: 'cust-501',
          name: 'Rahul Sharma',
          email: 'rahul.sharma@example.com',
          phone: '+91 9876543210',
        },
        originalAmount: 1200,
        alreadyRefundedAmount: 0,
        remainingRefundableAmount: 1200,
        requestedAmount: 600,
        currency: 'INR',
        reason: 'CUSTOMER_DISSATISFACTION',
        customerNote: 'Technician was 2 hours late and water leak was not fully repaired.',
        status: 'REQUESTED',
        internalNotes: [
          {
            authorId: 'admin-refund-01',
            authorName: 'Anant FinanceLead',
            note: 'Provider logged completion without customer signature.',
            createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
          },
        ],
        timeline: [
          {
            action: 'REQUESTED',
            actorRole: 'CUSTOMER',
            details: 'Customer initiated refund claim of ₹600.',
            timestamp: new Date(Date.now() - 3600 * 1000).toISOString(),
          },
        ],
        createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
      },
      {
        _id: 'rfnd-doc-002',
        refundNumber: 'RFND-2026-100246',
        bookingId: {
          _id: 'bk-9902',
          bookingNumber: 'BK-9902',
          status: 'CANCELLED',
          totalAmount: 850,
        },
        paymentId: {
          _id: 'pay-002',
          orderId: 'order_test_rzp_002',
          amount: 850,
          currency: 'INR',
          status: 'PAID',
          gateway: 'RAZORPAY',
        },
        customerId: {
          _id: 'cust-502',
          name: 'Priya Verma',
          email: 'priya.verma@example.com',
        },
        originalAmount: 850,
        alreadyRefundedAmount: 850,
        remainingRefundableAmount: 0,
        requestedAmount: 850,
        approvedAmount: 850,
        currency: 'INR',
        reason: 'SERVICE_CANCELLED',
        status: 'PROCESSED',
        gatewayRefundId: 'rfnd_rzp_test_998877',
        timeline: [
          {
            action: 'REQUESTED',
            actorRole: 'CUSTOMER',
            timestamp: new Date(Date.now() - 86400 * 1000).toISOString(),
          },
          {
            action: 'PROCESSED',
            actorRole: 'ADMIN',
            details: 'Settled via gateway.',
            timestamp: new Date(Date.now() - 80000 * 1000).toISOString(),
          },
        ],
        createdAt: new Date(Date.now() - 86400 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 80000 * 1000).toISOString(),
      },
    ];

    const mockSummary = {
      total: 2,
      requested: 1,
      underReview: 0,
      approved: 0,
      processing: 0,
      processed: 1,
      failed: 0,
      rejected: 0,
      totalRefundedAmount: 850,
    };

    // 1. Intercept refunds API endpoints
    await page.route(
      (url) => url.pathname.includes('/api/v1/refunds'),
      async (route) => {
        const method = route.request().method();
        const urlStr = route.request().url();

        if (urlStr.includes('/refunds/summary')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ success: true, data: mockSummary }),
          });
        }

        if (urlStr.includes('/refunds/requests/') && (method === 'PATCH' || method === 'POST')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                ...mockRefunds[0],
                status: urlStr.includes('approve') ? 'APPROVED' : 'UNDER_REVIEW',
                approvedAmount: 600,
              },
            }),
          });
        }

        if (method === 'POST' && urlStr.endsWith('/refunds/requests')) {
          return route.fulfill({
            status: 201,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: mockRefunds[0],
            }),
          });
        }

        // List refund requests
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: {
              items: mockRefunds,
              total: 2,
              page: 1,
              limit: 10,
              totalPages: 1,
            },
          }),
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

    // 3. Intercept general admin endpoints
    await page.route(
      (url) => url.pathname.startsWith('/api/v1/admin/'),
      async (route) => {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, data: [] }),
        });
      }
    );

    // 4. Initialize session storage
    await page.addInitScript((user) => {
      localStorage.setItem('sh_user', JSON.stringify(user));
      sessionStorage.setItem('sh_token', 'mock-admin-refund-jwt');
    }, adminUser);
  });

  test('1. Admin Refunds Dashboard renders real KPI cards and refund table', async ({ page }) => {
    await page.goto('/#admin-refunds');
    await page.waitForLoadState('networkidle');

    // Verify Title & Subtitle
    await expect(page.locator('h1, h2').filter({ hasText: 'Refunds' }).first()).toBeVisible();

    // Verify Summary Cards
    await expect(page.locator('text=Pending Review').first()).toBeVisible();
    await expect(page.locator('text=Under Review').first()).toBeVisible();
    await expect(page.locator('text=Total Disbursed').first()).toBeVisible();

    // Verify Table rows rendered
    await expect(page.locator('text=RFND-2026-100245')).toBeVisible();
    await expect(page.locator('text=Rahul Sharma')).toBeVisible();
    await expect(page.locator('text=RFND-2026-100246')).toBeVisible();
    await expect(page.locator('text=Priya Verma')).toBeVisible();
  });

  test('2. Admin can open refund detail modal and inspect authoritative financial context', async ({ page }) => {
    await page.goto('/#admin-refunds');
    await page.waitForLoadState('networkidle');

    // Click on Manage button for the first refund
    const manageBtn = page.locator('button:has-text("Manage")').first();
    await expect(manageBtn).toBeVisible();
    await manageBtn.click();

    // Verify modal header & financial balance
    await expect(page.locator('text=Refund RFND-2026-100245')).toBeVisible();
    await expect(page.locator('text=Authoritative Financial Balance').first()).toBeVisible();
    await expect(page.locator('text=Remaining Refundable').first()).toBeVisible();

    // Verify Customer Note
    await expect(page.locator('text=Technician was 2 hours late and water leak was not fully repaired.')).toBeVisible();

    // Verify Business Action buttons
    await expect(page.locator('button:has-text("Approve Refund")')).toBeVisible();
    await expect(page.locator('button:has-text("Reject Request")')).toBeVisible();
  });

  test('3. Admin can switch tabs to view staff-only internal notes', async ({ page }) => {
    await page.goto('/#admin-refunds');
    await page.waitForLoadState('networkidle');

    // Open detail modal
    await page.locator('button:has-text("Manage")').first().click();

    // Click on Internal Staff Notes tab
    const notesTab = page.locator('button:has-text("Internal Staff Notes")');
    await expect(notesTab).toBeVisible();
    await notesTab.click();

    // Verify staff security disclaimer and existing note
    await expect(page.locator('text=Internal staff notes are strictly protected')).toBeVisible();
    await expect(page.locator('text=Provider logged completion without customer signature.')).toBeVisible();

    // Verify Add Note input exists
    await expect(page.locator('input[placeholder="Add confidential investigation note..."]')).toBeVisible();
  });

  test('4. Admin can approve refund with approved amount', async ({ page }) => {
    await page.goto('/#admin-refunds');
    await page.waitForLoadState('networkidle');

    // Open detail modal
    const manageBtn = page.locator('button:has-text("Manage")').first();
    await expect(manageBtn).toBeVisible({ timeout: 10000 });
    await manageBtn.scrollIntoViewIfNeeded();
    await manageBtn.click();

    // Click Approve Refund button
    const approveBtn = page.locator('button:has-text("Approve Refund")');
    await approveBtn.scrollIntoViewIfNeeded();
    await approveBtn.click({ force: true });

    // Verify inline confirmation form opens
    await expect(page.locator('text=Confirm Refund Approval')).toBeVisible();
    await expect(page.locator('button:has-text("Confirm Approval")')).toBeVisible();

    // Submit approval
    const confirmBtn = page.getByRole('button', { name: 'Confirm Approval' });
    await confirmBtn.click();

    // Verify Toast appears or modal completes
    await expect(page.locator('text=Refund request approved successfully')).toBeVisible({ timeout: 10000 });
  });
});
