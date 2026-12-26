import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { UserModel } from '../src/models/User.js';
import { ProviderModel } from '../src/models/Provider.js';
import { ServiceModel } from '../src/models/Service.js';
import { CategoryModel } from '../src/models/Category.js';
import { BookingModel } from '../src/models/Booking.js';
import { ReviewModel } from '../src/models/Review.js';
import { OperationalAlertModel } from '../src/models/OperationalAlert.js';
import { SupportTicketModel } from '../src/models/SupportTicket.js';
import { ProviderPerformanceService } from '../src/services/providerPerformanceService.js';
import {
  PERFORMANCE_SCORE_STATUS,
  PERFORMANCE_THRESHOLDS,
} from '../src/constants/performance.js';
import { ALERT_TYPES, ALERT_SEVERITY, ALERT_STATUS, ENTITY_TYPES } from '../src/constants/sla.js';

let mongoServer: MongoMemoryServer;

describe('ServiceHub Enterprise Provider Performance & Quality Management Test Suite', () => {
  let adminUser: any;
  let customerUser: any;
  let providerUser1: any;
  let providerUser2: any;
  let provider1: any;
  let provider2: any;
  let testService: any;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);

    // 1. Create Users
    adminUser = await UserModel.create({
      firstName: 'Chief',
      lastName: 'Operations',
      email: 'chief.ops@servicehub.com',
      passwordHash: 'dummyhash',
      role: 'ADMIN',
      phone: '+91 9999900010',
    });

    customerUser = await UserModel.create({
      firstName: 'Aarav',
      lastName: 'Mehta',
      email: 'aarav.mehta@example.com',
      passwordHash: 'dummyhash',
      role: 'CUSTOMER',
      phone: '+91 9888800010',
    });

    providerUser1 = await UserModel.create({
      firstName: 'Ramesh',
      lastName: 'Kumar',
      email: 'ramesh.plumbing@servicehub.com',
      passwordHash: 'dummyhash',
      role: 'PROVIDER',
      phone: '+91 9777700011',
    });

    providerUser2 = await UserModel.create({
      firstName: 'Vikram',
      lastName: 'Electric',
      email: 'vikram.electric@servicehub.com',
      passwordHash: 'dummyhash',
      role: 'PROVIDER',
      phone: '+91 9777700012',
    });

    const category = await CategoryModel.create({
      name: 'Home Repairs',
      slug: 'home-repairs',
      description: 'Plumbing and Electrical',
      imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg',
    });

    testService = await ServiceModel.create({
      name: 'Pipe Replacement',
      slug: 'pipe-replacement',
      description: 'Expert pipe fixing and leak detection',
      categoryId: category._id,
      basePrice: 599,
      durationMinutes: 60,
      imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg',
    });

    // 2. Create Providers
    provider1 = await ProviderModel.create({
      userId: providerUser1._id,
      businessName: 'Ramesh Express Plumbing',
      bio: 'Professional plumbing specialist with 8 years experience',
      experienceYears: 8,
      rating: 4.8,
      reviewCount: 15,
      approvalStatus: 'APPROVED',
      city: 'Bengaluru',
      isAvailableToday: true,
      isOnline: true,
      kycStatus: 'VERIFIED',
    });

    provider2 = await ProviderModel.create({
      userId: providerUser2._id,
      businessName: 'Vikram Spark Works',
      bio: 'Residential electrician and solar specialist',
      experienceYears: 4,
      rating: 3.5,
      reviewCount: 3,
      approvalStatus: 'APPROVED',
      city: 'Mumbai',
      isAvailableToday: true,
      isOnline: true,
      kycStatus: 'VERIFIED',
    });
  });

  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('1. Low-volume provider protection: Classifies provider with < 3 completed bookings as INSUFFICIENT_DATA', async () => {
    // Provider 2 has 0 bookings initially
    const detail = await ProviderPerformanceService.getProviderPerformanceDetail(String(provider2._id));

    assert.equal(detail.reliability.totalBookings, 0);
    assert.equal(detail.reliability.completedBookings, 0);
    assert.equal(detail.score.status, PERFORMANCE_SCORE_STATUS.INSUFFICIENT_DATA);
    assert.equal(detail.score.isLowVolume, true);
    assert.ok(detail.score.riskFactors.some((f) => f.includes('Limited history')));
  });

  it('2. Authoritative metrics calculation: Accurately computes acceptance, completion, and cancellation rates', async () => {
    // Create bookings for Provider 1: 5 completed, 1 cancelled by provider
    const today = new Date().toISOString().split('T')[0];

    for (let i = 1; i <= 5; i++) {
      await BookingModel.create({
        bookingNumber: `BK-TEST-10${i}`,
        customerId: customerUser._id,
        providerId: provider1._id,
        serviceId: testService._id,
        addressId: new mongoose.Types.ObjectId(),
        scheduledDate: today,
        scheduledTimeSlot: `10:00 - 1${i}:00`,
        status: 'COMPLETED',
        totalAmount: 600,
      });
    }

    // 1 cancelled by provider
    await BookingModel.create({
      bookingNumber: 'BK-TEST-106',
      customerId: customerUser._id,
      providerId: provider1._id,
      serviceId: testService._id,
      addressId: new mongoose.Types.ObjectId(),
      scheduledDate: today,
      scheduledTimeSlot: '16:00 - 17:00',
      status: 'CANCELLED',
      cancelledBy: providerUser1._id,
      cancellationReason: 'Specialist emergency',
      totalAmount: 600,
    });

    const detail = await ProviderPerformanceService.getProviderPerformanceDetail(String(provider1._id));

    assert.equal(detail.reliability.totalBookings, 6);
    assert.equal(detail.reliability.completedBookings, 5);
    assert.equal(detail.reliability.cancelledBookings, 1);
    // Completion rate: 5 / (5 + 1) = 83%
    assert.equal(detail.reliability.completionRate, 83);
    // Cancellation rate: 1 / 6 = 17%
    assert.equal(detail.reliability.cancellationRate, 17);
  });

  it('3. Transparent explainable score formula generates positive factors and components', async () => {
    const detail = await ProviderPerformanceService.getProviderPerformanceDetail(String(provider1._id));

    assert.ok(detail.score.score > 0);
    assert.equal(detail.score.isLowVolume, false);
    assert.ok(detail.score.components.customerRating.score > 0);
    assert.ok(detail.score.components.completionRate.score > 0);
    assert.ok(detail.score.components.acceptanceRate.score > 0);
    assert.ok(detail.score.components.slaCompliance.score > 0);
    assert.ok(detail.score.formula.includes('Rating(25) + Completion(25)'));
    assert.ok(detail.score.positiveFactors.some((f) => f.includes('High customer rating')));
  });

  it('4. Operational Attention Trigger: Flags provider with high cancellation rate (>= 15%)', async () => {
    const detail = await ProviderPerformanceService.getProviderPerformanceDetail(String(provider1._id));

    // Cancellation rate is 17%, which exceeds 15% threshold
    assert.equal(detail.needsAttention, true);
    assert.ok(detail.attentionReasons.some((r) => r.includes('High cancellation rate')));
  });

  it('5. SLA & Operational Alert Integration: Detects SLA breaches and reduces SLA compliance rate', async () => {
    // Log an SLA breach alert for Provider 1
    await OperationalAlertModel.create({
      type: ALERT_TYPES.BOOKING_ACCEPTANCE_BREACH,
      severity: ALERT_SEVERITY.WARNING,
      status: ALERT_STATUS.OPEN,
      title: 'Booking acceptance delayed',
      description: 'Provider was delayed in acknowledging booking',
      entityType: ENTITY_TYPES.BOOKING,
      entityId: 'bk-9999',
      dedupKey: `alert_perf_${Date.now()}`,
      providerId: provider1._id,
    });

    const detail = await ProviderPerformanceService.getProviderPerformanceDetail(String(provider1._id));

    assert.ok(detail.sla.slaBreaches >= 1);
    // With 6 bookings and 1 breach: compliance is round((6-1)/6 * 100) = 83%
    assert.equal(detail.sla.slaCompliance, 83);
  });

  it('6. Complaints Integration: Links support ticket quality issues and applies explainable penalty', async () => {
    // Log a support complaint against Provider 1
    await SupportTicketModel.create({
      ticketNumber: 'SUP-PERF-001',
      subject: 'Pipe leaked again next morning',
      description: 'Quality issue with plumbing fix',
      category: 'SERVICE_QUALITY',
      priority: 'HIGH',
      status: 'OPEN',
      providerId: provider1._id,
      createdBy: customerUser._id,
      createdByRole: 'CUSTOMER',
      messages: [],
      activity: [],
    });

    const detail = await ProviderPerformanceService.getProviderPerformanceDetail(String(provider1._id));

    assert.equal(detail.quality.complaintCount, 1);
    assert.ok(detail.score.components.complaintsDeduction.score >= 3);
  });

  it('7. System-wide Overview KPIs: Computes real platform metrics without mocks', async () => {
    const overview = await ProviderPerformanceService.getPerformanceOverview('ALL');

    assert.ok(overview.totalActiveProviders >= 2);
    assert.ok(overview.totalBookings >= 6);
    assert.ok(overview.completedBookings >= 5);
    assert.ok(overview.averageRating > 0);
    assert.ok(overview.needsAttentionCount >= 1);
    assert.ok(overview.ratingDistribution !== undefined);
  });

  it('8. Server-side pagination & filtering: Correctly filters by city and rating threshold', async () => {
    // Filter by city Bengaluru (Provider 1)
    const bengaluruRes = await ProviderPerformanceService.getProviderPerformanceList({
      city: 'Bengaluru',
      page: 1,
      limit: 10,
    });

    assert.equal(bengaluruRes.items.length, 1);
    assert.equal(bengaluruRes.items[0].city, 'Bengaluru');

    // Filter by minRating 4.0 (Provider 1 has 4.8, Provider 2 has 3.5)
    const highRatingRes = await ProviderPerformanceService.getProviderPerformanceList({
      minRating: 4.0,
      page: 1,
      limit: 10,
    });

    assert.ok(highRatingRes.items.every((p) => p.rating >= 4.0));
  });

  it('9. Needs Attention operational triage query returns at-risk providers with reasons', async () => {
    const attentionList = await ProviderPerformanceService.getNeedsAttentionProviders(10);

    assert.ok(attentionList.length >= 1);
    const flagged = attentionList.find((p) => p.providerId === String(provider1._id));
    assert.ok(flagged);
    assert.ok(flagged.attentionReasons.length > 0);
  });

  it('10. Provider Self-Performance Scoped Query: Scopes strictly to authenticated user', async () => {
    const myPerf = await ProviderPerformanceService.getMyPerformance(String(providerUser1._id));

    assert.equal(myPerf.provider.id, String(provider1._id));
    assert.equal(myPerf.provider.businessName, 'Ramesh Express Plumbing');
    assert.equal(myPerf.reliability.completedBookings, 5);

    // Reject non-provider user
    await assert.rejects(
      async () => {
        await ProviderPerformanceService.getMyPerformance(String(customerUser._id));
      },
      (err: any) => err.statusCode === 404
    );
  });

  it('11. Historical quality trends: Computes weekly aggregated trends from real data', async () => {
    const trends = await ProviderPerformanceService.getPerformanceTrends('ALL');

    assert.ok(trends.points !== undefined);
    assert.ok(Array.isArray(trends.points));
    if (trends.points.length > 0) {
      assert.ok(trends.points[0].totalBookings >= 0);
      assert.ok(trends.points[0].completionRate >= 0);
    }
  });
});
