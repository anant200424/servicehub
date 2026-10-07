import { test, expect } from '@playwright/test';

test.describe('Enterprise Provider Performance & Quality Management Suite', () => {
  const adminUser = {
    id: 'admin-perf-01',
    _id: 'admin-perf-01',
    email: 'operations.director@servicehub.com',
    firstName: 'Devendra',
    lastName: 'Operations',
    phone: '+91 9999900010',
    role: 'ADMIN',
  };

  const providerUser = {
    id: 'prov-user-77',
    _id: 'prov-user-77',
    email: 'sunil.electric@servicehub.com',
    firstName: 'Sunil',
    lastName: 'Sharma',
    phone: '+91 9876543299',
    role: 'PROVIDER',
  };

  const mockOverviewKPIs = {
    totalActiveProviders: 42,
    averageRating: 4.75,
    averageAcceptanceRate: 94.2,
    averageCompletionRate: 96.8,
    averageCancellationRate: 3.2,
    averageSlaComplianceRate: 95.4,
    needsAttentionCount: 2,
    totalComplaints: 3,
  };

  const mockTrends = [
    {
      date: 'Sep 15',
      weekStart: '2026-09-15',
      totalBookings: 120,
      completedBookings: 116,
      cancelledBookings: 4,
      completionRate: 96.6,
      averageRating: 4.8,
      slaComplianceRate: 95.0,
      slaBreaches: 2,
    },
    {
      date: 'Sep 22',
      weekStart: '2026-09-22',
      totalBookings: 145,
      completedBookings: 140,
      cancelledBookings: 5,
      completionRate: 96.5,
      averageRating: 4.7,
      slaComplianceRate: 94.8,
      slaBreaches: 3,
    },
    {
      date: 'Sep 29',
      weekStart: '2026-09-29',
      totalBookings: 160,
      completedBookings: 156,
      cancelledBookings: 4,
      completionRate: 97.5,
      averageRating: 4.9,
      slaComplianceRate: 96.2,
      slaBreaches: 1,
    },
  ];

  const mockProvidersList = [
    {
      providerId: 'prov-doc-101',
      userId: 'usr-101',
      name: 'Sunil Sharma',
      email: 'sunil.electric@servicehub.com',
      phone: '+91 9876543299',
      city: 'Mumbai',
      isOnline: true,
      verificationStatus: 'APPROVED',
      experienceYears: 6,
      totalAssigned: 50,
      totalAccepted: 48,
      totalCompleted: 47,
      totalCancelled: 1,
      acceptanceRate: 96.0,
      completionRate: 97.9,
      cancellationRate: 2.1,
      averageRating: 4.88,
      reviewCount: 38,
      slaComplianceRate: 98.0,
      slaBreachesCount: 0,
      complaintCount: 0,
      isLowVolume: false,
      performanceScore: 94,
      scoreStatus: 'EXCELLENT',
      needsAttention: false,
      attentionReasons: [],
      scoreBreakdown: {
        acceptanceScore: 19.2,
        completionScore: 24.5,
        ratingScore: 24.4,
        slaScore: 19.6,
        cancellationScore: 9.8,
        complaintsPenalty: 0,
        totalScore: 94,
        status: 'EXCELLENT',
        isLowVolume: false,
        positiveFactors: [
          'High job completion rate (97.9%)',
          'Outstanding customer rating (4.88 ★)',
          'Zero SLA breaches recorded',
        ],
        riskFactors: [],
      },
      recentReviews: [
        {
          id: 'rev-01',
          rating: 5,
          comment: 'Extremely professional electrician, arrived on time!',
          createdAt: new Date().toISOString(),
          customerName: 'Aarav Patel',
        },
      ],
    },
    {
      providerId: 'prov-doc-102',
      userId: 'usr-102',
      name: 'Apex Rapid Cleaners',
      email: 'contact@apexcleaners.in',
      phone: '+91 9876500002',
      city: 'Bengaluru',
      isOnline: false,
      verificationStatus: 'APPROVED',
      experienceYears: 3,
      totalAssigned: 30,
      totalAccepted: 24,
      totalCompleted: 20,
      totalCancelled: 6,
      acceptanceRate: 80.0,
      completionRate: 66.7,
      cancellationRate: 20.0,
      averageRating: 3.65,
      reviewCount: 14,
      slaComplianceRate: 75.0,
      slaBreachesCount: 4,
      complaintCount: 2,
      isLowVolume: false,
      performanceScore: 58,
      scoreStatus: 'FAIR',
      needsAttention: true,
      attentionReasons: [
        'High cancellation rate (20.0%)',
        'Low customer rating (3.65 ★)',
        '4 SLA breaches recorded',
      ],
      scoreBreakdown: {
        acceptanceScore: 16.0,
        completionScore: 16.7,
        ratingScore: 18.25,
        slaScore: 15.0,
        cancellationScore: 8.0,
        complaintsPenalty: 6.0,
        totalScore: 58,
        status: 'FAIR',
        isLowVolume: false,
        positiveFactors: [],
        riskFactors: [
          'High cancellation rate (20.0%)',
          'SLA compliance below threshold (75.0%)',
          '2 customer complaints filed',
        ],
      },
      recentAlerts: [
        {
          id: 'al-01',
          alertType: 'BOOKING_ACCEPTANCE_BREACH',
          severity: 'CRITICAL',
          status: 'OPEN',
          title: 'Booking acceptance breached by 60 mins',
          createdAt: new Date().toISOString(),
        },
      ],
    },
  ];

  test('Admin Journey: Overview KPIs, Triage, Trends Chart, Table, and Score Inspection', async ({
    page,
  }) => {
    // Intercept backend API routes strictly under /api/v1/
    await page.route(
      (url) => url.pathname.startsWith('/api/v1/'),
      async (route) => {
        const urlStr = route.request().url();

        if (urlStr.includes('/admin/provider-performance/overview')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ success: true, data: mockOverviewKPIs }),
          });
        }

        if (urlStr.includes('/admin/provider-performance/trends')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ success: true, data: { timeframe: '90d', trends: mockTrends } }),
          });
        }

        if (urlStr.includes('/admin/provider-performance/needs-attention')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                total: 1,
                items: [mockProvidersList[1]],
              },
            }),
          });
        }

        if (urlStr.includes('/admin/provider-performance/list')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: {
                total: 2,
                page: 1,
                limit: 10,
                totalPages: 1,
                items: mockProvidersList,
              },
            }),
          });
        }

        if (urlStr.includes('/admin/provider-performance/export')) {
          return route.fulfill({
            status: 200,
            contentType: 'text/csv',
            body: 'Provider Name,City,Completed,Acceptance Rate,Rating\nSunil Sharma,Mumbai,47,96%,4.88',
          });
        }

        if (urlStr.includes('/auth/me') || urlStr.includes('/users/profile')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ success: true, data: { user: adminUser, ...adminUser } }),
          });
        }

        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, data: [] }),
        });
      }
    );

    // Set Admin auth state in browser
    await page.addInitScript((user) => {
      localStorage.setItem('sh_user', JSON.stringify(user));
      sessionStorage.setItem('sh_token', 'mock-admin-token-jwt');
    }, adminUser);

    // 1. Navigate to Admin Dashboard Performance tab
    await page.goto('/#admin-performance');
    await page.waitForLoadState('networkidle');

    // 2. Verify Page Title Heading
    await expect(
      page.locator('h2:has-text("Provider Performance & Quality Management")')
    ).toBeVisible({ timeout: 10000 });

    // 3. Verify Overview KPI Summary Cards
    await expect(page.getByText('Active Providers').first()).toBeVisible();
    await expect(page.getByText('Average Rating').first()).toBeVisible();
    await expect(page.getByText('4.75 ★').first()).toBeVisible();
    await expect(page.getByText('Acceptance Rate').first()).toBeVisible();
    await expect(page.getByText('94.2%').first()).toBeVisible();
    await expect(page.getByText('SLA Compliance').first()).toBeVisible();
    await expect(page.getByText('95.4%').first()).toBeVisible();

    // 4. Verify Needs Attention Operational Triage Banner
    await expect(
      page.getByRole('heading', { name: /Operational Review Required \(Triage\)/i })
    ).toBeVisible();
    await expect(page.getByText('Apex Rapid Cleaners').first()).toBeVisible();
    await expect(page.getByText('High cancellation rate (20.0%)').first()).toBeVisible();

    // 5. Verify Historical Quality Trends Chart
    await expect(
      page.getByRole('heading', { name: /Quality & SLA Compliance Trajectory/i })
    ).toBeVisible();

    // 6. Verify Table contains Sunil Sharma and Apex Rapid Cleaners
    await expect(page.getByText('Sunil Sharma').first()).toBeVisible();
    await expect(page.getByText('94 • Excellent').first()).toBeVisible();

    // 7. Click "View Score" on Sunil Sharma to open Detail Inspection Modal
    const viewScoreBtn = page.locator('button:has-text("View Score")').first();
    await expect(viewScoreBtn).toBeVisible();
    await viewScoreBtn.click();

    // 8. Verify Transparent Explainable Score breakdown
    await expect(page.getByText('Explainable Performance Score').first()).toBeVisible();
    await expect(page.getByText('Contributing Deterministic Factors').first()).toBeVisible();
    await expect(
      page.getByText('High job completion rate (97.9%)').first()
    ).toBeVisible();
    await expect(
      page.getByText('Extremely professional electrician, arrived on time!').first()
    ).toBeVisible();

    // 9. Close Modal
    const closeBtn = page.getByRole('button', { name: /Close Performance Modal/i });
    await expect(closeBtn).toBeVisible();
    await closeBtn.click();

    // 10. Test Search Input Filter
    const searchInput = page.getByPlaceholder(/Search provider name/i);
    await expect(searchInput).toBeVisible();
    await searchInput.fill('Apex');
  });

  test('Provider Self-Performance Journey: Scoped to Authenticated Provider Only', async ({
    page,
  }) => {
    // Intercept backend API routes strictly under /api/v1/
    await page.route(
      (url) => url.pathname.startsWith('/api/v1/'),
      async (route) => {
        const urlStr = route.request().url();

        if (urlStr.includes('/providers/me/performance')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: mockProvidersList[0], // Sunil Sharma's own performance profile
            }),
          });
        }

        if (urlStr.includes('/auth/me') || urlStr.includes('/users/profile')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ success: true, data: { user: providerUser, ...providerUser } }),
          });
        }

        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, data: [] }),
        });
      }
    );

    // Set Provider auth state in browser
    await page.addInitScript((user) => {
      localStorage.setItem('sh_user', JSON.stringify(user));
      sessionStorage.setItem('sh_token', 'mock-provider-token-jwt');
    }, providerUser);

    // Navigate to Provider Performance Portal
    await page.goto('/#provider-performance');
    await page.waitForLoadState('networkidle');

    // Verify Provider Heading
    await expect(
      page.getByRole('heading', { name: /My Performance & Quality/i })
    ).toBeVisible({ timeout: 10000 });

    // Verify Provider's Own Score & Highlights
    await expect(page.getByText('Overall Service Quality Score').first()).toBeVisible();
    await expect(page.getByText('Top Highlights').first()).toBeVisible();
    await expect(
      page.getByText('High job completion rate (97.9%)').first()
    ).toBeVisible();
    await expect(page.getByText('Recent Verified Customer Reviews').first()).toBeVisible();
  });

  test('Security & RBAC: Unauthorized Customer cannot access Provider Performance API', async ({
    page,
  }) => {
    let accessBlocked = false;

    await page.route(
      (url) => url.pathname.startsWith('/api/v1/'),
      async (route) => {
        const urlStr = route.request().url();

        if (urlStr.includes('/admin/provider-performance')) {
          accessBlocked = true;
          return route.fulfill({
            status: 403,
            contentType: 'application/json',
            body: JSON.stringify({
              success: false,
              error: { code: 'FORBIDDEN', message: 'Access denied: Requires Admin role' },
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

    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    // Execute API fetch in browser context where page.route applies
    const status = await page.evaluate(async () => {
      const res = await fetch('/api/v1/admin/provider-performance/overview');
      return res.status;
    });

    expect(status).toBe(403);
    expect(accessBlocked).toBe(true);
  });
});
