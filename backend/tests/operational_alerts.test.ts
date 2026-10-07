process.env.USE_MEMORY_DB = 'true';
process.env.NODE_ENV = 'test';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { OperationalAlertService } from '../src/services/operationalAlertService.js';
import { OperationalAlertModel } from '../src/models/OperationalAlert.js';
import { UserModel } from '../src/models/User.js';
import { ProviderModel } from '../src/models/Provider.js';
import { BookingModel } from '../src/models/Booking.js';
import { PaymentModel } from '../src/models/Payment.js';
import { KycDocumentModel } from '../src/models/KycDocument.js';
import { AuditLogModel } from '../src/models/AuditLog.js';
import { ServiceModel } from '../src/models/Service.js';
import { CategoryModel } from '../src/models/Category.js';
import { AddressModel } from '../src/models/Address.js';
import { ALERT_TYPES, ALERT_SEVERITY, ALERT_STATUS, ENTITY_TYPES } from '../src/constants/sla.js';

describe('ServiceHub Enterprise SLA & Operational Alert Center Test Suite', () => {
  let adminUser: any;
  let customerUser: any;
  let providerUser: any;
  let testProvider: any;
  let testCategory: any;
  let testService: any;
  let testAddress: any;

  before(async () => {
    await connectDB();

    // Clean database before starting
    await Promise.all([
      OperationalAlertModel.deleteMany({}),
      UserModel.deleteMany({}),
      ProviderModel.deleteMany({}),
      BookingModel.deleteMany({}),
      PaymentModel.deleteMany({}),
      KycDocumentModel.deleteMany({}),
      AuditLogModel.deleteMany({}),
      ServiceModel.deleteMany({}),
      CategoryModel.deleteMany({}),
      AddressModel.deleteMany({}),
    ]);

    // 1. Create Admin
    adminUser = await UserModel.create({
      firstName: 'Ops',
      lastName: 'Commander',
      email: 'ops.commander@servicehub.com',
      passwordHash: 'hashed_password_123',
      phone: '+919800000001',
      role: 'ADMIN',
      status: 'ACTIVE',
    });

    // 2. Create Customer
    customerUser = await UserModel.create({
      firstName: 'Rahul',
      lastName: 'Verma',
      email: 'rahul.verma@example.com',
      passwordHash: 'hashed_password_456',
      phone: '+919800000002',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    });

    // 3. Create Provider User & Provider Record
    providerUser = await UserModel.create({
      firstName: 'Suresh',
      lastName: 'Kumar',
      email: 'suresh.kumar@example.com',
      passwordHash: 'hashed_password_789',
      phone: '+919800000003',
      role: 'PROVIDER',
      status: 'ACTIVE',
    });

    testCategory = await CategoryModel.create({
      name: 'Home Deep Cleaning',
      slug: 'home-deep-cleaning',
      description: 'Professional sanitization and cleaning',
      icon: 'sparkles',
      imageUrl: 'https://example.com/cleaning.jpg',
    });

    testService = await ServiceModel.create({
      categoryId: testCategory._id,
      name: 'Full Villa Deep Clean',
      slug: 'full-villa-deep-clean',
      description: 'Deep comprehensive villa cleaning',
      basePrice: 2499,
      durationMinutes: 180,
      currency: 'INR',
      imageUrl: 'https://example.com/villa.jpg',
    });

    testProvider = await ProviderModel.create({
      userId: providerUser._id,
      businessName: 'SparklePro Services',
      bio: 'Certified enterprise cleaning specialists',
      approvalStatus: 'APPROVED',
      rating: 4.9,
      reviewCount: 38,
      experienceYears: 5,
      isAvailableToday: true,
      isOnline: true,
      serviceAreaRadiusKm: 25,
      city: 'Mumbai',
      serviceIds: [testService._id],
    });

    testAddress = await AddressModel.create({
      userId: customerUser._id,
      label: 'Home',
      street: '402 Highrise Towers',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
      country: 'IN',
      isDefault: true,
    });
  });

  after(async () => {
    await disconnectDB();
  });

  it('1. Deterministic SLA breach calculation: Creates WARNING alert when booking is pending > 30 mins', async () => {
    // Create booking created 35 minutes ago
    const thirtyFiveMinsAgo = new Date(Date.now() - 35 * 60 * 1000);
    const booking = await BookingModel.create({
      bookingNumber: 'BK-TEST-SLA-01',
      customerId: customerUser._id,
      providerId: testProvider._id,
      serviceId: testService._id,
      addressId: testAddress._id,
      scheduledDate: '2026-10-10',
      scheduledTimeSlot: '10:00 - 12:00',
      status: 'PENDING',
      totalAmount: 2499,
      currency: 'INR',
      paymentStatus: 'PAID',
      createdAt: thirtyFiveMinsAgo,
    });

    const evalResult = await OperationalAlertService.evaluateSlaAlerts();
    assert.ok(evalResult.created >= 1, 'Should create at least 1 alert');

    const alert = await OperationalAlertModel.findOne({
      bookingId: booking._id,
      type: ALERT_TYPES.BOOKING_ACCEPTANCE_BREACH,
    });

    assert.ok(alert, 'Alert must exist for breached booking');
    assert.equal(alert.severity, ALERT_SEVERITY.WARNING, 'Should be WARNING at 35 minutes');
    assert.equal(alert.status, ALERT_STATUS.OPEN, 'Initial status must be OPEN');
    assert.equal(alert.entityType, ENTITY_TYPES.BOOKING);
  });

  it('2. Strict deduplication guarantee: Repeated evaluations do NOT duplicate active alerts', async () => {
    const countBefore = await OperationalAlertModel.countDocuments();

    // Run evaluation again
    const secondEval = await OperationalAlertService.evaluateSlaAlerts();
    assert.equal(secondEval.created, 0, 'Must NOT create duplicate alerts');

    const countAfter = await OperationalAlertModel.countDocuments();
    assert.equal(countAfter, countBefore, 'Alert count must remain identical');
  });

  it('3. Severity escalation: Escalates from WARNING to CRITICAL when booking crosses 60 mins', async () => {
    const booking = await BookingModel.findOne({ bookingNumber: 'BK-TEST-SLA-01' });
    assert.ok(booking);

    // Simulate crossing 65 minutes (using direct MongoDB collection to update createdAt)
    await BookingModel.collection.updateOne(
      { _id: booking._id },
      { $set: { createdAt: new Date(Date.now() - 65 * 60 * 1000) } }
    );

    const evalResult = await OperationalAlertService.evaluateSlaAlerts();
    assert.ok(evalResult.updated >= 1, 'Should update existing alert');

    const alert = await OperationalAlertModel.findOne({ bookingId: booking._id });
    assert.ok(alert);
    assert.equal(alert.severity, ALERT_SEVERITY.CRITICAL, 'Severity must escalate to CRITICAL');
    assert.equal(alert.status, ALERT_STATUS.OPEN, 'Status must remain OPEN');
  });

  it('4. Operational triage: Operator successfully acknowledges an open alert with audit logging', async () => {
    const alert = await OperationalAlertModel.findOne({ status: ALERT_STATUS.OPEN });
    assert.ok(alert);

    const updated = await OperationalAlertService.acknowledgeAlert(
      String(alert._id),
      String(adminUser._id),
      'ADMIN',
      'Contacting provider directly to confirm acceptance.'
    );

    assert.equal(updated.status, ALERT_STATUS.ACKNOWLEDGED);
    assert.ok(updated.acknowledgedAt);
    assert.equal(String(updated.acknowledgedBy), String(adminUser._id));

    // Verify Audit Trail entry was recorded
    const auditLog = await AuditLogModel.findOne({
      action: 'OPERATIONAL_ALERT_ACKNOWLEDGED',
      resourceId: String(alert._id),
    });
    assert.ok(auditLog, 'Audit log entry must be recorded on acknowledge');
    assert.equal(String(auditLog.actorId), String(adminUser._id));
  });

  it('5. Operational resolution: Operator resolves alert with mitigation notes', async () => {
    const alert = await OperationalAlertModel.findOne({ status: ALERT_STATUS.ACKNOWLEDGED });
    assert.ok(alert);

    const resolved = await OperationalAlertService.resolveAlert(
      String(alert._id),
      String(adminUser._id),
      'ADMIN',
      'Provider confirmed acceptance over phone. SLA incident closed.'
    );

    assert.equal(resolved.status, ALERT_STATUS.RESOLVED);
    assert.ok(resolved.resolvedAt);
    assert.equal(String(resolved.resolvedBy), String(adminUser._id));
    assert.equal(
      resolved.resolutionNotes,
      'Provider confirmed acceptance over phone. SLA incident closed.'
    );

    // Verify Audit Trail entry was recorded
    const auditLog = await AuditLogModel.findOne({
      action: 'OPERATIONAL_ALERT_RESOLVED',
      resourceId: String(alert._id),
    });
    assert.ok(auditLog, 'Audit log entry must be recorded on resolve');
  });

  it('6. Invalid transition rejection: Cannot acknowledge an already resolved alert', async () => {
    const resolvedAlert = await OperationalAlertModel.findOne({ status: ALERT_STATUS.RESOLVED });
    assert.ok(resolvedAlert);

    await assert.rejects(
      async () => {
        await OperationalAlertService.acknowledgeAlert(
          String(resolvedAlert._id),
          String(adminUser._id),
          'ADMIN'
        );
      },
      { message: /already been resolved/ }
    );
  });

  it('7. Auto-resolution: Evaluator automatically resolves alert when booking leaves PENDING state', async () => {
    // Create new pending booking
    const booking = await BookingModel.create({
      bookingNumber: 'BK-AUTO-RESOLVE-01',
      customerId: customerUser._id,
      providerId: testProvider._id,
      serviceId: testService._id,
      addressId: testAddress._id,
      scheduledDate: '2026-10-12',
      scheduledTimeSlot: '14:00 - 16:00',
      status: 'PENDING',
      totalAmount: 1800,
      currency: 'INR',
      paymentStatus: 'PAID',
      createdAt: new Date(Date.now() - 40 * 60 * 1000), // 40m old
    });

    await OperationalAlertService.evaluateSlaAlerts();

    const alert = await OperationalAlertModel.findOne({
      bookingId: booking._id,
      status: ALERT_STATUS.OPEN,
    });
    assert.ok(alert, 'Alert must be created in OPEN state');

    // Provider accepts the booking!
    booking.status = 'ACCEPTED';
    await booking.save();

    // Run evaluation
    const evalResult = await OperationalAlertService.evaluateSlaAlerts();
    assert.ok(evalResult.resolved >= 1, 'Evaluator must auto-resolve');

    const updatedAlert = await OperationalAlertModel.findById(alert._id);
    assert.equal(updatedAlert?.status, ALERT_STATUS.RESOLVED);
    assert.match(updatedAlert?.resolutionNotes || '', /Auto-resolved/);
  });

  it('8. Overdue KYC compliance detection: Flags provider document pending > 24 hours', async () => {
    const twentySixHoursAgo = new Date(Date.now() - 26 * 60 * 60 * 1000);
    const kycDoc = await KycDocumentModel.create({
      providerId: testProvider._id,
      userId: providerUser._id,
      documentType: 'PAN',
      originalFileName: 'pan_card.pdf',
      storageKey: `kyc/pan_${Date.now()}.pdf`,
      fileSize: 1024 * 500,
      mimeType: 'application/pdf',
      status: 'PENDING',
      createdAt: twentySixHoursAgo,
    });

    const evalResult = await OperationalAlertService.evaluateSlaAlerts();
    assert.ok(evalResult.created >= 1);

    const alert = await OperationalAlertModel.findOne({
      entityId: String(kycDoc._id),
      type: ALERT_TYPES.KYC_COMPLIANCE_OVERDUE,
    });
    assert.ok(alert, 'KYC overdue alert must be created');
    assert.equal(alert.severity, ALERT_SEVERITY.WARNING);
  });

  it('9. Server-side pagination & filtering: Returns correct page metadata and filtered sets', async () => {
    const listRes = await OperationalAlertService.getAlerts({
      page: 1,
      limit: 2,
      status: 'ALL',
    });

    assert.equal(listRes.page, 1);
    assert.equal(listRes.limit, 2);
    assert.ok(listRes.total >= 2);
    assert.ok(listRes.totalPages >= 1);
    assert.equal(listRes.items.length, 2);

    // Filter by RESOLVED only
    const resolvedRes = await OperationalAlertService.getAlerts({
      status: ALERT_STATUS.RESOLVED,
    });
    for (const item of resolvedRes.items) {
      assert.equal(item.status, ALERT_STATUS.RESOLVED);
    }
  });

  it('10. Summary KPI metrics: Computes real counts without hardcoded mock data', async () => {
    const summary = await OperationalAlertService.getSummary();
    assert.equal(typeof summary.total, 'number');
    assert.equal(typeof summary.open, 'number');
    assert.equal(typeof summary.critical, 'number');
    assert.equal(typeof summary.warning, 'number');
    assert.equal(typeof summary.acknowledged, 'number');
    assert.equal(typeof summary.resolvedToday, 'number');
    assert.ok(summary.resolvedToday >= 1, 'Should reflect resolved alert from today');
    assert.ok(summary.slaBreachRate >= 0 && summary.slaBreachRate <= 100);
  });
});
