import { test, expect } from '@playwright/test';

test.describe('ServiceHub Enterprise 360 Views, Matching & Operations E2E', () => {
  const adminUser = {
    id: 'admin-e2e-01',
    email: 'admin.enterprise@servicehub.com',
    firstName: 'Director',
    lastName: 'Operations',
    role: 'ADMIN',
  };

  test.beforeEach(async ({ page }) => {
    // 1. Intercept auth verification endpoints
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

    // 2. Intercept admin endpoints
    await page.route(
      (url) => url.pathname.startsWith('/api/v1/admin/'),
      async (route) => {
        const urlStr = route.request().url();

        // Customer 360 Telemetry
        if (urlStr.includes('/admin/customers/') && urlStr.includes('/360')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                customer: {
                  id: 'cust-101',
                  firstName: 'Rahul',
                  lastName: 'Sharma',
                  email: 'rahul.sharma@example.com',
                  phone: '+91 98765 43210',
                  role: 'CUSTOMER',
                  status: 'ACTIVE',
                  isEmailVerified: true,
                  createdAt: '2026-01-10T10:00:00Z',
                },
                metrics: {
                  totalBookings: 8,
                  activeBookings: 1,
                  completedBookings: 7,
                  cancelledBookings: 0,
                  cancellationRate: 0,
                  totalSpend: 11450,
                  totalRefunded: 0,
                  averageRatingGiven: 4.8,
                  supportTicketsCount: 1,
                  openTicketsCount: 0,
                  accountAgeDays: 240,
                },
                addresses: [
                  { street: 'Flat 402, Green Glen', city: 'Bengaluru', state: 'Karnataka', postalCode: '560103', isDefault: true },
                ],
                currentBooking: {
                  _id: 'bk-current',
                  bookingNumber: 'BK-2026-9921',
                  status: 'IN_PROGRESS',
                  totalAmount: 1499,
                  serviceId: { name: 'AC Jet Cleaning' },
                  providerId: { businessName: 'AeroCool Engineers' },
                  scheduledDate: '2026-10-10',
                  scheduledTimeSlot: '11:00 - 13:00',
                },
                recentBookings: [
                  {
                    _id: 'bk-1',
                    bookingNumber: 'BK-2026-9921',
                    status: 'IN_PROGRESS',
                    totalAmount: 1499,
                    serviceId: { name: 'AC Jet Cleaning' },
                    providerId: { businessName: 'AeroCool Engineers' },
                    scheduledDate: '2026-10-10',
                    scheduledTimeSlot: '11:00 - 13:00',
                  },
                ],
                payments: [
                  { _id: 'pay-1', orderId: 'order_9921', amount: 1499, gateway: 'RAZORPAY', status: 'PAID', createdAt: '2026-10-10' },
                ],
                refunds: [],
                supportTickets: [
                  { _id: 'tkt-1', ticketNumber: 'TKT-2026-0042', subject: 'Inquiry on filter specs', category: 'GENERAL', priority: 'LOW', status: 'RESOLVED', createdAt: '2026-09-01' },
                ],
                reviews: [
                  { _id: 'rev-1', rating: 5, comment: 'Punctual and very thorough job.', serviceId: { name: 'AC Jet Cleaning' } },
                ],
                notifications: [],
                auditLogs: [
                  { action: 'BOOKING_CREATED', resourceType: 'BOOKING', timestamp: new Date() },
                ],
              },
            }),
          });
        }

        // Provider 360 Telemetry
        if (urlStr.includes('/admin/providers/') && urlStr.includes('/360')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                provider: {
                  id: 'prov-201',
                  businessName: 'AeroCool Engineers',
                  city: 'Bengaluru',
                  serviceAreaRadiusKm: 20,
                  experienceYears: 6,
                  approvalStatus: 'APPROVED',
                  kycStatus: 'VERIFIED',
                  rating: 4.9,
                  reviewCount: 48,
                  isOnline: true,
                  isAvailableToday: true,
                  user: { firstName: 'Suresh', lastName: 'Kumar', email: 'suresh@aerocool.test' },
                },
                performance: {
                  score: {
                    score: 92,
                    status: 'OPTIMAL',
                    statusLabel: 'Top Tier Provider',
                    formula: 'Score = Rating(25) + Completion(25) + Acceptance(20) + SLA(20) + CancellationRetention(10) - Complaints(max 15)',
                    positiveFactors: ['High customer rating (4.9 ★)', 'Strong job completion rate (98%)'],
                    riskFactors: [],
                  },
                },
                workload: {
                  status: 'MODERATE',
                  activeBookingsCount: 1,
                  upcomingBookingsCount: 0,
                },
                financials: {
                  grossBookingsValue: 48000,
                  netSpecialistEarnings: 40800, // 85%
                  platformCommission: 7200,    // 15%
                  completedJobsCount: 32,
                },
                services: [
                  { serviceId: { name: 'AC Jet Cleaning', basePrice: 1200, durationMinutes: 60 } },
                ],
                activeBookings: [],
                recentBookings: [],
                reviews: [
                  { _id: 'r-1', rating: 5, comment: 'Fantastic specialist!', customerId: { firstName: 'Rahul', lastName: 'S' } },
                ],
                alerts: [],
                complaints: [],
                auditLogs: [],
              },
            }),
          });
        }

        // Matching candidates for booking
        if (urlStr.includes('/match-candidates')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                candidates: [
                  {
                    providerId: 'prov-cand-1',
                    businessName: 'Elite HVAC Artisans',
                    city: 'Bengaluru',
                    rating: 4.95,
                    reviewCount: 64,
                    distanceKm: 3.2,
                    activeWorkload: 0,
                    performanceScore: 95,
                    matchScore: 94,
                    reasons: ['Proximity: Only 3.2 km away', 'Immediate availability: 0 active field bookings'],
                    isAvailableSlot: true,
                  },
                  {
                    providerId: 'prov-cand-2',
                    businessName: 'Metro AC Experts',
                    city: 'Bengaluru',
                    rating: 4.7,
                    reviewCount: 38,
                    distanceKm: 7.5,
                    activeWorkload: 1,
                    performanceScore: 84,
                    matchScore: 81,
                    reasons: ['Within coverage boundary (7.5 km)', 'Current dispatch load: 1 active job'],
                    isAvailableSlot: true,
                  },
                ],
              },
            }),
          });
        }

        // Background Jobs Overview & List
        if (urlStr.includes('/jobs/overview')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                worker: { status: 'HEALTHY', activeWorkers: 4, concurrencyLimit: 10 },
                stats: { pending: 2, processing: 1, completed: 48, failed: 0, dlq: 1, total: 51 },
                queues: [{ queue: 'SLA_EVALUATION', pending: 1, processing: 0, failed: 0, dlq: 0 }],
              },
            }),
          });
        }

        if (urlStr.endsWith('/jobs') || urlStr.includes('/jobs?')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: [
                {
                  _id: 'job-1',
                  id: 'job-1',
                  name: 'Evaluate Overdue Bookings',
                  queue: 'SLA_EVALUATION',
                  status: 'DLQ',
                  priority: 'HIGH',
                  retryCount: 5,
                  maxRetries: 5,
                  lastError: 'External notification webhook timeout after 5 retries',
                },
              ],
            }),
          });
        }

        // Users List
        if (urlStr.endsWith('/users') || urlStr.includes('/users?')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: [
                {
                  id: 'cust-101',
                  _id: 'cust-101',
                  firstName: 'Rahul',
                  lastName: 'Sharma',
                  email: 'rahul.sharma@example.com',
                  phone: '+91 98765 43210',
                  role: 'CUSTOMER',
                  status: 'ACTIVE',
                  createdAt: '2026-01-10T10:00:00Z',
                },
              ],
            }),
          });
        }

        // Providers List
        if (urlStr.endsWith('/providers') || urlStr.includes('/providers?')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: [
                {
                  id: 'prov-201',
                  _id: 'prov-201',
                  userId: {
                    id: 'u-201',
                    firstName: 'Suresh',
                    lastName: 'Kumar',
                    email: 'suresh@aerocool.test',
                  },
                  businessName: 'AeroCool Engineers',
                  city: 'Bengaluru',
                  rating: 4.9,
                  approvalStatus: 'APPROVED',
                  status: 'ACTIVE',
                  servicesOffered: ['AC Jet Cleaning'],
                },
              ],
            }),
          });
        }

        // Bookings List
        if (urlStr.endsWith('/bookings') || urlStr.includes('/bookings?')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: [
                {
                  id: 'bk-current',
                  _id: 'bk-current',
                  bookingNumber: 'BK-2026-9921',
                  status: 'IN_PROGRESS',
                  totalPrice: 1499,
                  totalAmount: 1499,
                  scheduledDate: '2026-10-10',
                  scheduledTimeSlot: '11:00 - 13:00',
                  serviceId: { _id: 'srv-1', name: 'AC Jet Cleaning' },
                  customerId: { _id: 'cust-101', firstName: 'Rahul', lastName: 'Sharma' },
                  providerId: { _id: 'prov-201', businessName: 'AeroCool Engineers' },
                },
              ],
            }),
          });
        }

        // Timeline for booking
        if (urlStr.includes('/timeline')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                timeline: [
                  { status: 'PENDING', timestamp: new Date(Date.now() - 3600000).toISOString(), note: 'Booking initiated' },
                  { status: 'IN_PROGRESS', timestamp: new Date().toISOString(), note: 'Technician on-site' },
                ],
              },
            }),
          });
        }

        // Admin stats
        if (urlStr.includes('/stats')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                totalBookings: 120,
                activeBookings: 8,
                completedBookings: 104,
                cancelledBookings: 8,
                totalUsers: 54,
                activeProviders: 18,
                pendingProviders: 2,
                grossRevenue: 154000,
              },
            }),
          });
        }

        // Operations Intelligence
        if (urlStr.includes('/operations')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                activeBookings: 8,
                unassignedBookings: 1,
                providersOnline: 18,
                providersBusy: 6,
                pendingKyc: 2,
                paymentIssues: 0,
                bookingsAtRiskCount: 0,
                recentActivity: [],
              },
            }),
          });
        }

        if (urlStr.includes('/alerts')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ success: true, data: [] }),
          });
        }

        if (urlStr.includes('/system-health')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                status: 'HEALTHY',
                uptimeSeconds: 7200,
                checks: [{ name: 'MongoDB Database', status: 'HEALTHY', message: 'Connected' }],
                system: { heapUsedMb: 64, rssMb: 112, nodeVersion: 'v22.10.7' },
              },
            }),
          });
        }

        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, data: [] }),
        });
      }
    );

    // 3. Intercept notifications endpoint
    await page.route('**/api/v1/notifications**', async (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: [
            {
              id: 'notif-1',
              title: 'SLA Evaluation Cycle Complete',
              message: 'Processed 14 active appointments without breach.',
              type: 'SLA_ALERT',
              read: false,
              isRead: false,
              createdAt: new Date().toISOString(),
            },
          ],
        }),
      });
    });

    // 4. Initialize authenticated admin user in browser storage before DOM boots
    await page.addInitScript((user) => {
      localStorage.setItem('sh_user', JSON.stringify(user));
      sessionStorage.setItem('sh_token', 'mock_enterprise_admin_jwt');
    }, adminUser);
  });

  test('1. Customer 360 View: Admin can open dossier, inspect lifetime spend and addresses', async ({ page }) => {
    await page.goto('/#admin-users');
    await page.waitForLoadState('domcontentloaded');

    // Wait for the page content and user row
    await expect(page.locator('text=Rahul Sharma').first()).toBeVisible({ timeout: 10000 });

    // Click on Profile button for user
    const profileBtn = page.locator('button:has-text("Profile")').first();
    await profileBtn.click();

    // Verify Customer 360 modal opens
    await expect(page.locator('h3:has-text("Customer 360° Operations Dossier")')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=LIFETIME SPEND')).toBeVisible();
    await expect(page.locator('text=TOTAL BOOKINGS')).toBeVisible();
    await expect(page.locator('text=Saved Doorstep Delivery Addresses')).toBeVisible();

    // Switch to Bookings tab inside 360 modal
    await page.getByRole('dialog').getByRole('button', { name: /Bookings/i }).click();
    await expect(page.getByRole('dialog').getByText('AC Jet Cleaning').first()).toBeVisible();

    // Close dossier
    await page.locator('button:has-text("Close Dossier")').click();
    await expect(page.locator('h3:has-text("Customer 360° Operations Dossier")')).toBeHidden();
  });

  test('2. Provider 360 View: Admin can inspect explainable score, workload, and 85/15 commission', async ({ page }) => {
    await page.goto('/#admin-providers');
    await page.waitForLoadState('domcontentloaded');

    // Wait for providers view and AeroCool Engineers row
    await expect(page.locator('text=AeroCool Engineers').first()).toBeVisible({ timeout: 10000 });

    // Toggle Cards view if on mobile/compact viewport where table columns are collapsed
    const cardsBtn = page.locator('button:has-text("Cards")');
    if (await cardsBtn.isVisible()) {
      await cardsBtn.click();
      await page.waitForTimeout(400);
    }

    // Click Details button
    const detailsBtn = page.locator('button:has-text("Details")').first();
    await detailsBtn.click({ force: true });

    // Verify Provider 360 modal opens
    await expect(page.locator('h3:has-text("Provider 360° Operations Dossier")')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=PERFORMANCE SCORE')).toBeVisible();
    await expect(page.locator('text=SPECIALIST PAYOUT (85%)')).toBeVisible();
    await expect(page.locator('text=COMMISSION (15%)')).toBeVisible();

    // Switch to Quality & Scoring tab
    await page.getByRole('dialog').getByRole('button', { name: /Quality & Scoring/i }).click();
    await expect(page.getByRole('dialog').getByText('SCORE FORMULA').first()).toBeVisible();
    await expect(page.getByRole('dialog').getByText('POSITIVE FACTORS').first()).toBeVisible();

    // Close dossier
    await page.locator('button:has-text("Close Dossier")').click();
    await expect(page.locator('h3:has-text("Provider 360° Operations Dossier")')).toBeHidden();
  });

  test('3. Intelligent Specialist Matching: Admin can trigger candidate ranking on a booking', async ({ page }) => {
    await page.goto('/#admin-bookings');
    await page.waitForLoadState('domcontentloaded');

    await expect(page.locator('text=AC Jet Cleaning').first()).toBeVisible({ timeout: 10000 });

    // Open booking detail modal using Details button
    const detailsBtn = page.locator('button:has-text("Details")').first();
    await detailsBtn.click();

    // Verify booking verification modal opens
    await expect(page.locator('h3:has-text("Booking Order Verification & Dispatch")')).toBeVisible({ timeout: 10000 });

    // Trigger candidate matching
    const matchBtn = page.locator('button:has-text("Find Best Matches")');
    await expect(matchBtn).toBeVisible({ timeout: 10000 });
    await matchBtn.click();

    // Verify candidates with match scores appear
    await expect(page.locator('text=Elite HVAC Artisans')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=94% Match')).toBeVisible();
    await expect(page.locator('text=Proximity: Only 3.2 km away')).toBeVisible();
  });

  test('4. Operations Center: Displays Background Jobs & DLQ monitor', async ({ page }) => {
    await page.goto('/#admin-operations');
    await page.waitForLoadState('domcontentloaded');

    // Operations Center heading
    await expect(page.locator('h1, h2').filter({ hasText: /Operations/i }).first()).toBeVisible({ timeout: 10000 });

    // Verify Background Jobs & DLQ Monitor is visible
    await expect(page.locator('h3:has-text("Background Jobs & DLQ Monitor")')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=DLQ (EXHAUSTED)')).toBeVisible();
    await expect(page.locator('text=Worker: HEALTHY')).toBeVisible();
  });

  test('5. Enterprise Notification Center: Header bell opens notification dropdown', async ({ page }) => {
    await page.goto('/#admin-operations');
    await page.waitForLoadState('domcontentloaded');

    // Find notification bell in header
    const bellBtn = page.locator('div[title="Enterprise Notification Center"]');
    await expect(bellBtn).toBeVisible({ timeout: 10000 });

    // Click bell
    await bellBtn.click();

    // Verify dropdown opens with live notification
    await expect(page.locator('h4:has-text("Notifications")')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=SLA Evaluation Cycle Complete')).toBeVisible();
    await expect(page.locator('text=View Comprehensive Security Audit Trail')).toBeVisible();
  });
});
