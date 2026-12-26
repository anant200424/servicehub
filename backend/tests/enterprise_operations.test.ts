process.env.USE_MEMORY_DB = 'true';
process.env.NODE_ENV = 'test';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { AdminService } from '../src/services/adminService.js';
import { UserModel } from '../src/models/User.js';
import { ProviderModel } from '../src/models/Provider.js';
import { BookingModel } from '../src/models/Booking.js';
import { PaymentModel } from '../src/models/Payment.js';
import { AuditLogModel } from '../src/models/AuditLog.js';
import { BookingStatusHistoryModel } from '../src/models/BookingStatusHistory.js';
import { ServiceModel } from '../src/models/Service.js';
import { CategoryModel } from '../src/models/Category.js';
import { AddressModel } from '../src/models/Address.js';

describe('ServiceHub Zero-Cost Enterprise Operations & Intelligence Test Suite', () => {
  let adminUser: any;
  let testCustomer: any;
  let testProvider: any;
  let testService: any;
  let testBooking: any;

  before(async () => {
    await connectDB();

    // Clean test collections
    await Promise.all([
      UserModel.deleteMany({}),
      ProviderModel.deleteMany({}),
      BookingModel.deleteMany({}),
      PaymentModel.deleteMany({}),
      AuditLogModel.deleteMany({}),
      BookingStatusHistoryModel.deleteMany({}),
      ServiceModel.deleteMany({}),
      CategoryModel.deleteMany({}),
      AddressModel.deleteMany({}),
    ]);

    // 1. Create Admin User
    adminUser = await UserModel.create({
      firstName: 'Ops',
      lastName: 'Director',
      email: 'ops.director@servicehub.com',
      passwordHash: 'hashed_pass_123',
      phone: '+919999000001',
      role: 'ADMIN',
      status: 'ACTIVE',
    });

    // 2. Create Customer User
    testCustomer = await UserModel.create({
      firstName: 'Pooja',
      lastName: 'Sharma',
      email: 'pooja.sharma@example.com',
      passwordHash: 'hashed_pass_456',
      phone: '+919876543210',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    });

    // 3. Create Provider User & Provider Profile
    const provUser = await UserModel.create({
      firstName: 'Vikram',
      lastName: 'Malhotra',
      email: 'vikram.hvac@example.com',
      passwordHash: 'hashed_pass_789',
      phone: '+919876500000',
      role: 'PROVIDER',
      status: 'ACTIVE',
    });

    testProvider = await ProviderModel.create({
      userId: provUser._id,
      businessName: 'Vikram HVAC & Cooling Solutions',
      bio: 'Certified HVAC master technician with 8 years experience.',
      experienceYears: 8,
      rating: 4.8,
      reviewCount: 36,
      approvalStatus: 'APPROVED',
      isOnline: true,
      kycStatus: 'VERIFIED',
      city: 'Delhi NCR',
      serviceAreaRadiusKm: 25,
      isSuspended: false,
    });

    // 4. Create Category, Service, and Address
    const cat = await CategoryModel.create({
      name: 'Appliance Repair',
      slug: 'appliance-repair',
      description: 'Expert home appliance repair and maintenance services.',
      imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto/v1798301800/servicehub/catalog/photo-1581092918056-0c4c3acd3789.jpg',
      icon: 'wrench',
      isActive: true,
      sortOrder: 1,
    });

    testService = await ServiceModel.create({
      categoryId: cat._id,
      name: 'AC Master Overhaul & Gas Refill',
      slug: 'ac-master-overhaul',
      description: 'Comprehensive deep chemical cleaning and pressure testing.',
      durationMinutes: 90,
      basePrice: 1499,
      imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto/v1798301816/servicehub/catalog/photo-1621905251189-08b45d6a269e.jpg',
      isActive: true,
    });

    const addr = await AddressModel.create({
      userId: testCustomer._id,
      label: 'Home',
      street: '14A Green Park',
      city: 'Delhi',
      state: 'Delhi',
      postalCode: '110016',
      isDefault: true,
    });

    // 5. Create Test Booking & Payment
    testBooking = await BookingModel.create({
      bookingNumber: 'BK-OPS-1001',
      customerId: testCustomer._id,
      providerId: testProvider._id,
      serviceId: testService._id,
      addressId: addr._id,
      scheduledDate: new Date().toISOString().split('T')[0],
      scheduledTimeSlot: '14:00 - 15:30',
      status: 'IN_PROGRESS',
      totalAmount: 1499,
      currency: 'INR',
      paymentStatus: 'PAID',
    });

    await PaymentModel.create({
      bookingId: testBooking._id,
      customerId: testCustomer._id,
      orderId: 'order_ops_test_9001',
      paymentId: 'pay_ops_test_9001',
      amount: 1499,
      currency: 'INR',
      status: 'PAID',
      gateway: 'RAZORPAY',
    });

    // 6. Record Status History
    await BookingStatusHistoryModel.create({
      bookingId: testBooking._id,
      fromStatus: 'PENDING',
      toStatus: 'ACCEPTED',
      changedBy: provUser._id,
      notes: 'Provider accepted dispatch assignment.',
    });

    await BookingStatusHistoryModel.create({
      bookingId: testBooking._id,
      fromStatus: 'ACCEPTED',
      toStatus: 'IN_PROGRESS',
      changedBy: provUser._id,
      notes: 'Specialist commenced service at client site.',
    });

    // 7. Record Audit Log
    await AuditLogModel.create({
      actorId: adminUser._id,
      actorRole: 'ADMIN',
      action: 'BOOKING_DISPATCHED',
      resourceType: 'BOOKING',
      resourceId: testBooking._id.toString(),
      result: 'SUCCESS',
      ipAddress: '127.0.0.1',
    });
  });

  after(async () => {
    await disconnectDB();
  });

  it('1. should fetch operations overview with accurate counts, active bookings, and real activity', async () => {
    const overview = await AdminService.getOperationsOverview();

    assert.ok(overview, 'Overview data must be returned');
    assert.equal(typeof overview.activeBookings, 'number');
    assert.ok(overview.activeBookings >= 1, 'Active bookings must count our IN_PROGRESS test booking');
    assert.equal(typeof overview.providersOnline, 'number');
    assert.ok(overview.providersOnline >= 1, 'Providers online must count our online provider');
    assert.equal(typeof overview.providersBusy, 'number');
    assert.ok(overview.providersBusy >= 1, 'Providers busy must count provider with IN_PROGRESS booking');
    assert.ok(Array.isArray(overview.recentActivity), 'Recent activity must be an array');
    assert.ok(overview.recentActivity.length > 0, 'Recent activity must include our status history and audit events');
  });

  it('2. should detect and return deterministic operational alerts from database state', async () => {
    const alerts = await AdminService.getOperationalAlerts();

    assert.ok(Array.isArray(alerts), 'Alerts must return an array');
    for (const alert of alerts) {
      assert.ok(alert.id, 'Alert must have an id');
      assert.ok(['CRITICAL', 'HIGH', 'MEDIUM', 'INFO'].includes(alert.severity), 'Alert must have standard severity');
      assert.ok(alert.message, 'Alert must have an informative message');
      assert.ok(alert.createdAt, 'Alert must have a creation timestamp');
    }
  });

  it('3. should execute global admin search across multiple entities without leaking secrets', async () => {
    // Search by customer name
    const searchRes = await AdminService.globalSearch({ q: 'Pooja', limit: 10 });
    assert.ok(searchRes.users.length > 0, 'Must find customer Pooja');
    assert.equal(searchRes.users[0].firstName, 'Pooja');
    assert.equal((searchRes.users[0] as any).passwordHash, undefined, 'Must NOT expose password hash');

    // Search by booking number
    const bookingRes = await AdminService.globalSearch({ q: 'BK-OPS', limit: 10 });
    assert.ok(bookingRes.bookings.length > 0, 'Must find booking by prefix');
    assert.equal(bookingRes.bookings[0].bookingNumber, 'BK-OPS-1001');

    // Search by provider business name
    const provRes = await AdminService.globalSearch({ q: 'HVAC', limit: 10 });
    assert.ok(provRes.providers.length > 0, 'Must find provider by business name query');
    assert.equal(provRes.providers[0].businessName, 'Vikram HVAC & Cooling Solutions');
  });

  it('4. should reconstruct true chronological booking timeline from status history and payment events', async () => {
    const timelineData = await AdminService.getBookingTimeline(testBooking._id.toString());

    assert.ok(timelineData.booking, 'Must return base booking details');
    assert.ok(Array.isArray(timelineData.timeline), 'Must return timeline events array');
    assert.ok(timelineData.timeline.length >= 3, 'Timeline must include Creation, Payment, and Status transitions');

    // Verify chronological order
    for (let i = 0; i < timelineData.timeline.length - 1; i++) {
      const curr = new Date(timelineData.timeline[i].timestamp).getTime();
      const next = new Date(timelineData.timeline[i + 1].timestamp).getTime();
      assert.ok(curr <= next, `Timeline event ${i} must occur before or at same time as event ${i + 1}`);
    }

    // Verify first event is Created
    assert.equal(timelineData.timeline[0].stage, 'CREATED');
  });

  it('5. should calculate transparent provider performance metrics and explainable health score', async () => {
    const performance = await AdminService.getProviderPerformance(testProvider._id.toString());

    assert.ok(performance, 'Performance object must be returned');
    assert.equal(performance.businessName, 'Vikram HVAC & Cooling Solutions');
    assert.equal(typeof performance.completionRate, 'number');
    assert.equal(typeof performance.netEarnings, 'number');

    // Verify Health Score
    assert.ok(performance.healthScore, 'Health score must be present');
    assert.ok(performance.healthScore.score >= 0 && performance.healthScore.score <= 100, 'Score must be between 0 and 100');
    assert.ok(performance.healthScore.breakdown, 'Health score breakdown must explain each component');
    assert.equal(typeof performance.healthScore.breakdown.ratingComponent.score, 'number');
    assert.equal(typeof performance.healthScore.breakdown.completionComponent.score, 'number');
    assert.equal(typeof performance.healthScore.breakdown.kycComponent.score, 'number');
    assert.equal(typeof performance.healthScore.breakdown.standingComponent.score, 'number');
    assert.ok(performance.healthScore.formula.includes('Health Score'), 'Must include transparent formula');
  });

  it('6. should report verified live system health checks without fake metrics', async () => {
    const health = await AdminService.getSystemHealth();

    assert.ok(health, 'Health response must be present');
    assert.ok(health.uptimeSeconds >= 0, 'Uptime must be a non-negative number');
    assert.ok(Array.isArray(health.checks), 'Checks must be an array');

    const dbCheck = health.checks.find((c) => c.name.includes('Database'));
    assert.ok(dbCheck, 'Must contain database check');
    assert.equal(dbCheck.status, 'HEALTHY', 'In-memory test DB must be reported as HEALTHY');
    assert.ok(dbCheck.latencyMs >= 0, 'Latency must be measurable');

    assert.ok(health.system, 'System metrics must be present');
    assert.ok(health.system.heapUsedMb > 0, 'Heap memory must be positive');
  });

  it('7. should stream sanitized CSV export for bookings, providers, payments, and audit logs', async () => {
    const bookingCsv = await AdminService.exportEntityCsv('bookings');
    assert.ok(bookingCsv.includes('Booking Number'), 'CSV must contain Booking Number header');
    assert.ok(bookingCsv.includes('BK-OPS-1001'), 'CSV must contain our test booking record');
    assert.ok(!bookingCsv.includes('passwordHash'), 'CSV must never leak passwordHash');

    const providerCsv = await AdminService.exportEntityCsv('providers');
    assert.ok(providerCsv.includes('Business Name'), 'CSV must contain Business Name header');
    assert.ok(providerCsv.includes('Vikram HVAC & Cooling Solutions'), 'CSV must contain our test provider');

    const paymentCsv = await AdminService.exportEntityCsv('payments');
    assert.ok(paymentCsv.includes('Order ID'), 'CSV must contain Order ID header');
    assert.ok(paymentCsv.includes('order_ops_test_9001'), 'CSV must contain our test payment order');

    const auditCsv = await AdminService.exportEntityCsv('audit-logs');
    assert.ok(auditCsv.includes('Action'), 'CSV must contain Action header');
    assert.ok(auditCsv.includes('BOOKING_DISPATCHED'), 'CSV must contain our test audit action');
  });
});
