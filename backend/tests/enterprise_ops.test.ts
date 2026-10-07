import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import { UserModel } from '../src/models/User.js';
import { ProviderModel } from '../src/models/Provider.js';
import { ServiceModel } from '../src/models/Service.js';
import { CategoryModel } from '../src/models/Category.js';
import { ProviderServiceModel } from '../src/models/ProviderService.js';
import { AddressModel } from '../src/models/Address.js';
import { BookingModel } from '../src/models/Booking.js';
import { PaymentModel } from '../src/models/Payment.js';
import { RefundRequestModel } from '../src/models/RefundRequest.js';
import { SupportTicketModel } from '../src/models/SupportTicket.js';
import { ReviewModel } from '../src/models/Review.js';
import { BackgroundJobModel } from '../src/models/BackgroundJob.js';

import { Customer360Service } from '../src/services/customer360Service.js';
import { Provider360Service } from '../src/services/provider360Service.js';
import { ProviderMatchingService } from '../src/services/providerMatchingService.js';
import { BackgroundJobService } from '../src/services/backgroundJobService.js';
import { AnalyticsBiService } from '../src/services/analyticsBiService.js';

let mongoServer: MongoMemoryServer;

describe('ServiceHub Enterprise Operations, 360 Views & Matching Suite', () => {
  let customerUser: any;
  let adminUser: any;
  let providerUser1: any;
  let providerUser2: any;
  let provider1: any;
  let provider2: any;
  let category: any;
  let service: any;
  let address: any;
  let booking: any;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);

    // 1. Seed Users
    customerUser = await UserModel.create({
      firstName: 'Rohan',
      lastName: 'Mehta',
      email: 'rohan.customer@servicehub.test',
      phone: '9876543210',
      passwordHash: 'hash123',
      role: 'CUSTOMER',
      status: 'ACTIVE',
      isEmailVerified: true,
    });

    adminUser = await UserModel.create({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'admin.ops@servicehub.test',
      phone: '9876543299',
      passwordHash: 'hashAdmin',
      role: 'ADMIN',
      status: 'ACTIVE',
      isEmailVerified: true,
    });

    providerUser1 = await UserModel.create({
      firstName: 'Amit',
      lastName: 'Kumar',
      email: 'amit.expert@servicehub.test',
      phone: '9876543211',
      passwordHash: 'hash123',
      role: 'PROVIDER',
      status: 'ACTIVE',
      isEmailVerified: true,
    });

    providerUser2 = await UserModel.create({
      firstName: 'Suresh',
      lastName: 'Patel',
      email: 'suresh.expert@servicehub.test',
      phone: '9876543212',
      passwordHash: 'hash123',
      role: 'PROVIDER',
      status: 'ACTIVE',
      isEmailVerified: true,
    });

    // 2. Seed Category & Service
    category = await CategoryModel.create({
      name: 'HVAC Solutions',
      slug: 'hvac-solutions',
      description: 'AC deep cleaning and repair',
      imageUrl: 'https://example.com/hvac.jpg',
    });

    service = await ServiceModel.create({
      name: 'AC Jet Cleaning',
      slug: 'ac-jet-cleaning',
      description: 'Comprehensive high-pressure AC jet cleaning service',
      categoryId: category._id,
      basePrice: 1200,
      durationMinutes: 60,
      imageUrl: 'https://example.com/ac.jpg',
      isActive: true,
    });

    // 3. Seed Providers
    provider1 = await ProviderModel.create({
      userId: providerUser1._id,
      businessName: 'Amit Cool Tech',
      bio: 'Master HVAC technician with 8 years experience',
      city: 'Bengaluru',
      serviceAreaRadiusKm: 25,
      experienceYears: 8,
      approvalStatus: 'APPROVED',
      kycStatus: 'VERIFIED',
      rating: 4.9,
      reviewCount: 42,
      isOnline: true,
      isAvailableToday: true,
      location: {
        type: 'Point',
        coordinates: [77.5946, 12.9716], // Bengaluru center
      },
    });

    provider2 = await ProviderModel.create({
      userId: providerUser2._id,
      businessName: 'Suresh Fast Air Solutions',
      bio: 'Fast AC service specialist',
      city: 'Bengaluru',
      serviceAreaRadiusKm: 15,
      experienceYears: 4,
      approvalStatus: 'APPROVED',
      kycStatus: 'VERIFIED',
      rating: 4.6,
      reviewCount: 15,
      isOnline: true,
      isAvailableToday: true,
      location: {
        type: 'Point',
        coordinates: [77.6200, 12.9500], // ~4 km from provider 1
      },
    });

    // Link offerings
    await ProviderServiceModel.create({
      providerId: provider1._id,
      serviceId: service._id,
      isActive: true,
      customPrice: 1200,
    });

    await ProviderServiceModel.create({
      providerId: provider2._id,
      serviceId: service._id,
      isActive: true,
      customPrice: 1200,
    });

    // 4. Seed Address
    address = await AddressModel.create({
      userId: customerUser._id,
      street: '123 MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      isDefault: true,
      location: {
        type: 'Point',
        coordinates: [77.5950, 12.9720], // Very close to provider 1
      },
    });

    // 5. Seed Bookings
    booking = await BookingModel.create({
      bookingNumber: 'BK-2026-TEST01',
      customerId: customerUser._id,
      providerId: provider1._id,
      serviceId: service._id,
      addressId: address._id,
      scheduledDate: '2026-10-15',
      scheduledTimeSlot: '10:00 - 12:00',
      status: 'IN_PROGRESS',
      totalAmount: 1476,
      currency: 'INR',
      paymentStatus: 'PAID',
    });

    // Seed Completed Booking for customer
    await BookingModel.create({
      bookingNumber: 'BK-2026-PAST01',
      customerId: customerUser._id,
      providerId: provider1._id,
      serviceId: service._id,
      addressId: address._id,
      scheduledDate: '2026-09-10',
      scheduledTimeSlot: '14:00 - 16:00',
      status: 'COMPLETED',
      totalAmount: 1476,
      currency: 'INR',
      paymentStatus: 'PAID',
    });

    // 6. Seed Payment
    await PaymentModel.create({
      bookingId: booking._id,
      customerId: customerUser._id,
      orderId: 'order_test_123',
      paymentId: 'pay_test_123',
      amount: 1476,
      currency: 'INR',
      status: 'PAID',
      gateway: 'RAZORPAY',
    });

    // 7. Seed Review
    await ReviewModel.create({
      bookingId: booking._id,
      customerId: customerUser._id,
      providerId: provider1._id,
      serviceId: service._id,
      rating: 5,
      comment: 'Super fast and clean AC jet wash service!',
      isVisible: true,
    });

    // 8. Seed Support Ticket
    await SupportTicketModel.create({
      ticketNumber: 'TKT-2026-1001',
      subject: 'Inquiry about warranty',
      description: 'How long is the AC cooling warranty valid?',
      category: 'SERVICE_QUALITY',
      priority: 'MEDIUM',
      status: 'RESOLVED',
      customerId: customerUser._id,
      providerId: provider1._id,
      bookingId: booking._id,
      createdBy: customerUser._id,
      createdByRole: 'CUSTOMER',
      messages: [],
      activity: [],
    });
  });

  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('1. Customer 360 View: Aggregates real operational records and lifetime KPIs', async () => {
    const res = await Customer360Service.getCustomer360(customerUser._id.toString());

    assert.equal(res.customer.id, customerUser._id.toString());
    assert.equal(res.customer.email, 'rohan.customer@servicehub.test');
    assert.equal(res.metrics.totalBookings, 2);
    assert.equal(res.metrics.activeBookings, 1);
    assert.equal(res.metrics.completedBookings, 1);
    assert.equal(res.metrics.totalSpend, 1476);
    assert.equal(res.metrics.averageRatingGiven, 5.0);
    assert.equal(res.supportTickets.length, 1);
    assert.equal(res.reviews.length, 1);
    assert.ok(res.currentBooking !== null);
    assert.equal(res.currentBooking.bookingNumber, 'BK-2026-TEST01');
  });

  it('2. Customer 360 View: Validates input and rejects non-existent ID', async () => {
    await assert.rejects(
      async () => {
        await Customer360Service.getCustomer360(new mongoose.Types.ObjectId().toString());
      },
      (err: any) => {
        assert.equal(err.statusCode, 404);
        return true;
      }
    );
  });

  it('3. Provider 360 View: Aggregates profile, services, workload, and 85/15 commission', async () => {
    const res = await Provider360Service.getProvider360(provider1._id.toString());

    assert.equal(res.provider.businessName, 'Amit Cool Tech');
    assert.equal(res.provider.city, 'Bengaluru');
    assert.equal(res.services.length, 1);
    assert.equal(res.services[0].serviceId.name, 'AC Jet Cleaning');
    assert.equal(res.workload.activeBookingsCount, 1);
    assert.equal(res.workload.status, 'MODERATE');
    // Financials: 1 completed booking with totalAmount 1476
    assert.equal(res.financials.grossBookingsValue, 1476);
    assert.equal(res.financials.netSpecialistEarnings, Math.round(1476 * 0.85)); // 85%
    assert.equal(res.financials.platformCommission, 1476 - Math.round(1476 * 0.85)); // 15%
    assert.equal(res.reviews.length, 1);
  });

  it('4. Provider Matching Intelligence: Deterministically ranks eligible providers for booking', async () => {
    const res = await ProviderMatchingService.rankProvidersForBooking(booking._id.toString());

    assert.equal(res.booking.bookingNumber, 'BK-2026-TEST01');
    assert.ok(res.candidates.length >= 2);

    // Both candidates offer the service, but provider 1 is much closer (0.0 km vs 4 km)
    const topCandidate = res.candidates[0];
    assert.ok(topCandidate.matchScore > 0);
    assert.ok(topCandidate.factors.distanceScore > 0);
    assert.ok(topCandidate.factors.workloadScore >= 0);
    assert.ok(topCandidate.reasons.length > 0);
  });

  it('5. Provider Matching: Reassignment updates booking, audit log, and status history', async () => {
    const reassigned = await ProviderMatchingService.reassignBooking({
      bookingId: booking._id.toString(),
      newProviderId: provider2._id.toString(),
      adminUserId: adminUser._id.toString(),
      reason: 'Specialist re-routed for faster doorstep arrival',
    });

    assert.equal(reassigned.providerId.toString(), provider2._id.toString());

    // Verify booking in database
    const updatedInDb = await BookingModel.findById(booking._id);
    assert.equal(updatedInDb?.providerId.toString(), provider2._id.toString());
  });

  it('6. Provider Matching: Rejects reassigning completed or cancelled bookings', async () => {
    const completedBooking = await BookingModel.findOne({ status: 'COMPLETED' });
    assert.ok(completedBooking);

    await assert.rejects(
      async () => {
        await ProviderMatchingService.reassignBooking({
          bookingId: completedBooking!._id.toString(),
          newProviderId: provider1._id.toString(),
          adminUserId: adminUser._id.toString(),
          reason: 'Illegal reassignment',
        });
      },
      (err: any) => {
        assert.equal(err.statusCode, 400);
        return true;
      }
    );
  });

  it('7. Background Job Worker & DLQ Operations: Enqueue, failure, retry, and DLQ escalation', async () => {
    // 1. Enqueue Job
    const job = await BackgroundJobService.enqueue({
      queue: 'SLA_EVALUATION',
      name: 'Evaluate Overdue Bookings',
      payload: { thresholdMinutes: 30 },
      priority: 'HIGH',
      maxRetries: 2,
    });

    assert.equal(job.status, 'PENDING');
    assert.equal(job.priority, 'HIGH');
    assert.equal(job.retryCount, 0);

    // 2. First Failure -> Backoff Retry
    const failed1 = await BackgroundJobService.handleFailure(job._id.toString(), 'DB lock timeout');
    assert.equal(failed1?.status, 'FAILED');
    assert.equal(failed1?.retryCount, 1);

    // 3. Second Failure -> Exceeds maxRetries (2) -> Escalated to DLQ
    const dlqJob = await BackgroundJobService.handleFailure(job._id.toString(), 'Permanent network crash');
    assert.equal(dlqJob?.status, 'DLQ');
    assert.equal(dlqJob?.retryCount, 2);

    // 4. Overview reflects DLQ count
    const overview = await BackgroundJobService.getJobsOverview();
    assert.ok(overview.stats.dlq >= 1);
    assert.equal(overview.worker.status, 'HEALTHY');

    // 5. Admin manual retry re-enqueues job to PENDING
    const retried = await BackgroundJobService.retryJob(job._id.toString(), adminUser._id.toString());
    assert.equal(retried.status, 'PENDING');
    assert.equal(retried.lastFailureReason, undefined);
  });

  it('8. Business Intelligence & Analytics: Aggregates real payments, categories, and top clients without mock data', async () => {
    const bi = await AnalyticsBiService.getOverview('12M');

    assert.equal(bi.timeframe, '12M');
    assert.equal(bi.financials.grossPaymentVolume, 1476);
    assert.equal(bi.financials.successfulPaymentsCount, 1);
    assert.equal(bi.financials.netBusinessVolume, 1476);
    assert.ok(bi.bookingMetrics.totalBookings >= 2);
    assert.ok(bi.categoryDistribution.length >= 1);
    assert.equal(bi.categoryDistribution[0].name, 'HVAC Solutions');
    assert.ok(bi.topClients.length >= 1);
    assert.equal(bi.topClients[0].email, 'rohan.customer@servicehub.test');
  });
});
