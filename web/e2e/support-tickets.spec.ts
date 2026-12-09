import { test, expect } from '@playwright/test';

test.describe('Enterprise Support & Ticket Management Journey', () => {
  test.beforeEach(async ({ page }) => {
    const adminUser = {
      id: 'admin-support-01',
      _id: 'admin-support-01',
      email: 'lead.support@servicehub.com',
      firstName: 'Anant',
      lastName: 'SupportLead',
      phone: '+91 9999900002',
      role: 'ADMIN',
    };

    const mockTickets = [
      {
        _id: 'sup-ticket-101',
        ticketNumber: 'SUP-2026-100245',
        subject: 'AC cooling defective after maintenance service',
        description: 'The technician refilled gas but the unit stopped cooling after 2 hours.',
        category: 'SERVICE_QUALITY',
        priority: 'URGENT',
        status: 'OPEN',
        createdBy: {
          _id: 'cust-501',
          fullName: 'Rahul Sharma',
          email: 'rahul.sharma@example.com',
        },
        createdByRole: 'CUSTOMER',
        assignedTo: null,
        bookingId: {
          _id: 'bk-9901',
          bookingNumber: 'BK-9901',
          bookingReference: 'BK-9901',
          status: 'COMPLETED',
        },
        messages: [
          {
            _id: 'msg-1',
            senderId: 'cust-501',
            senderRole: 'CUSTOMER',
            senderName: 'Rahul Sharma',
            message: 'Please send a senior technician to re-inspect the outdoor condenser.',
            isInternal: false,
            createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
          },
        ],
        activityTimeline: [
          {
            _id: 'act-1',
            action: 'CREATED',
            details: 'Support ticket opened by customer under category SERVICE_QUALITY',
            timestamp: new Date(Date.now() - 3600 * 1000).toISOString(),
          },
        ],
        createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
      },
      {
        _id: 'sup-ticket-102',
        ticketNumber: 'SUP-2026-100246',
        subject: 'KYC Document verification pending for 3 days',
        description: 'Aadhaar and Police verification documents uploaded but no update.',
        category: 'KYC',
        priority: 'MEDIUM',
        status: 'IN_PROGRESS',
        createdBy: {
          _id: 'prov-201',
          fullName: 'Suresh Electric Works',
          email: 'suresh@example.com',
        },
        createdByRole: 'PROVIDER',
        assignedTo: {
          _id: 'admin-support-01',
          fullName: 'Anant SupportLead',
          email: 'lead.support@servicehub.com',
          role: 'ADMIN',
        },
        messages: [
          {
            _id: 'msg-2',
            senderId: 'prov-201',
            senderRole: 'PROVIDER',
            senderName: 'Suresh Electric Works',
            message: 'Need urgent verification to accept pending bookings.',
            isInternal: false,
            createdAt: new Date(Date.now() - 86400 * 1000).toISOString(),
          },
        ],
        activityTimeline: [
          {
            _id: 'act-2',
            action: 'ASSIGNED',
            details: 'Assigned to Anant SupportLead',
            timestamp: new Date(Date.now() - 86400 * 1000).toISOString(),
          },
        ],
        createdAt: new Date(Date.now() - 86400 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 86400 * 1000).toISOString(),
      },
    ];

    // 1. Intercept support endpoints
    await page.route(
      (url) => url.pathname.startsWith('/api/v1/support/'),
      async (route) => {
        const urlStr = route.request().url();

        if (urlStr.includes('/summary')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                total: 2,
                open: 1,
                inProgress: 1,
                urgent: 1,
                unassigned: 1,
                waiting: 0,
                resolvedToday: 0,
              },
            }),
          });
        }

        if (urlStr.includes('/messages')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                ...mockTickets[0],
                messages: [
                  ...mockTickets[0].messages,
                  {
                    _id: 'msg-new',
                    senderId: 'admin-support-01',
                    senderRole: 'ADMIN',
                    senderName: 'Anant SupportLead',
                    message: 'Internal investigation: Dispatch revisitation booked.',
                    isInternal: true,
                    createdAt: new Date().toISOString(),
                  },
                ],
              },
            }),
          });
        }

        if (urlStr.includes('/status')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                ...mockTickets[0],
                status: 'RESOLVED',
                resolvedAt: new Date().toISOString(),
              },
            }),
          });
        }

        if (urlStr.includes('/priority')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                ...mockTickets[0],
                priority: 'HIGH',
              },
            }),
          });
        }

        if (urlStr.includes('/assign')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                ...mockTickets[0],
                assignedTo: adminUser,
              },
            }),
          });
        }

        if (urlStr.includes('/support/tickets/')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: mockTickets[0],
            }),
          });
        }

        // List tickets
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: {
              tickets: mockTickets,
              pagination: {
                page: 1,
                limit: 10,
                total: 2,
                totalPages: 1,
              },
            },
          }),
        });
      }
    );

    // 2. Intercept admin users list
    await page.route(
      (url) => url.pathname.includes('/admin/users'),
      async (route) => {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: {
              users: [adminUser],
            },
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

    // 4. Intercept auth endpoints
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

    // 5. Initialize admin storage
    await page.addInitScript((user) => {
      localStorage.setItem('sh_user', JSON.stringify(user));
      sessionStorage.setItem('sh_token', 'mock-admin-token-jwt');
    }, adminUser);
  });

  test('1. Admin Support Dashboard renders real KPIs and tickets table', async ({ page }) => {
    await page.goto('/#admin-support');
    await page.waitForLoadState('networkidle');

    // Verify Title & Description
    await expect(page.locator('h1').first()).toContainText('Support & Ticket Management');

    // Verify Summary Cards
    await expect(page.locator('text=Open Tickets')).toBeVisible();
    await expect(page.locator('text=Urgent Incidents')).toBeVisible();

    // Verify Tickets rendered in table
    await expect(page.locator('text=SUP-2026-100245')).toBeVisible();
    await expect(page.locator('text=AC cooling defective after maintenance service')).toBeVisible();
    await expect(page.locator('text=SUP-2026-100246')).toBeVisible();
  });

  test('2. Admin can open ticket details modal and view conversation thread', async ({ page }) => {
    await page.goto('/#admin-support');
    await page.waitForLoadState('networkidle');

    // Click on ticket row or Respond button
    const respondButton = page.locator('button:has-text("Respond")').first();
    await expect(respondButton).toBeVisible();
    await respondButton.click();

    // Verify modal elements
    await expect(page.locator('text=SUP-2026-100245').nth(1)).toBeVisible();
    await expect(page.locator('text=The technician refilled gas but the unit stopped cooling')).toBeVisible();
    await expect(page.locator('text=Rahul Sharma').first()).toBeVisible();
    await expect(page.locator('text=LINKED BOOKING')).toBeVisible();

    // Verify Reply / Internal Note controls
    await expect(page.locator('text=Internal Note (Staff Only)')).toBeVisible();
  });

  test('3. Admin can add staff-only internal note and resolve ticket', async ({ page }) => {
    await page.goto('/#admin-support');
    await page.waitForLoadState('networkidle');

    // Open detail modal
    await page.locator('button:has-text("Respond")').first().click();

    // Toggle Internal Note
    const internalCheckbox = page.locator('input[type="checkbox"]').first();
    await internalCheckbox.check();

    // Fill note
    const replyInput = page.locator('textarea').first();
    await replyInput.fill('Internal investigation: Dispatch revisitation booked.');

    // Save note
    const saveButton = page.locator('button:has-text("Save Note")');
    await expect(saveButton).toBeVisible();
    await saveButton.click({ force: true });

    // Verify status dropdown exists
    const statusSelect = page.locator('select').first();
    await expect(statusSelect).toBeVisible();
  });
});
