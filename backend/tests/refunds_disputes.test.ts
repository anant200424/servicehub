process.env.USE_MEMORY_DB = 'true';
process.env.NODE_ENV = 'test';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { RefundService } from '../src/services/refundService.js';
import { RefundRequestModel } from '../src/models/RefundRequest.js';
import { UserModel } from '../src/models/User.js';
import { ProviderModel } from '../src/models/Provider.js';
import { BookingModel } from '../src/models/Booking.js';
import { PaymentModel } from '../src/models/Payment.js';
import { CategoryModel } from '../src/models/Category.js';
import { ServiceModel } from '../src/models/Service.js';
import { AddressModel } from '../src/models/Address.js';
import { OperationalAlertService } from '../src/services/operationalAlertService.js';
import { OperationalAlertModel } from '../src/models/OperationalAlert.js';
import { ALERT_TYPES, ALERT_STATUS } from '../src/constants/sla.js';

describe('ServiceHub Enterprise Refund & Dispute Management Test Suite', () => {
  let adminUser: any;
  let customerUser1: any;
  let customerUser2: any;
  let providerUser: any;
  let testProvider: any;
  let customer1Booking: any;
  let customer1Payment: any;
  let customer2Booking: any;
  let customer2Payment: any;
  let createdRefund: any;

  before(async () => {
    await connectDB();

    // Clean test collections
    await Promise.all([
      RefundRequestModel.deleteMany({}),
      UserModel.deleteMany({}),
      ProviderModel.deleteMany({}),
      BookingModel.deleteMany({}),
      PaymentModel.deleteMany({}),
      CategoryModel.deleteMany({}),
      ServiceModel.deleteMany({}),
      AddressModel.deleteMany({}),
      OperationalAlertModel.deleteMany({}),
    ]);

    // 1. Create Admin & Customers
    adminUser = await UserModel.create({
      firstName: 'Refund',
      lastName: 'Officer',
      email: 'officer@servicehub.com',
      passwordHash: 'dummy_hash',
      phone: '+919900000010',
      role: 'ADMIN',
      status: 'ACTIVE',
    });

    customerUser1 = await UserModel.create({
      firstName: 'Rahul',
      lastName: 'Verma',
      email: 'rahul.verma@example.com',
      passwordHash: 'dummy_hash',
      phone: '+919900000011',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    });

    customerUser2 = await UserModel.create({
      firstName: 'Sneha',
      lastName: 'Rao',
      email: 'sneha.rao@example.com',
      passwordHash: 'dummy_hash',
      phone: '+919900000012',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    });

    // 2. Create Provider
    providerUser = await UserModel.create({
      firstName: 'Vikram',
      lastName: 'Singh',
      email: 'vikram.singh@example.com',
      passwordHash: 'dummy_hash',
      phone: '+919900000013',
      role: 'PROVIDER',
      status: 'ACTIVE',
    });

    testProvider = await ProviderModel.create({
      userId: providerUser._id,
      businessName: 'Singh Plumbing & Home Care',
      bio: 'Certified plumbing specialist with 10 years experience',
      city: 'Delhi',
      approvalStatus: 'APPROVED',
      rating: 4.8,
      ratingCount: 15,
      isAvailable: true,
      serviceAreas: ['Central Delhi'],
    });

    const category = await CategoryModel.create({
      name: 'Plumbing Services',
      slug: 'plumbing-services-refund',
      description: 'Plumbing and leak fixes',
      icon: 'wrench',
      imageUrl: 'https://example.com/plumbing.jpg',
      isActive: true,
    });

    const service = await ServiceModel.create({
      name: 'Pipe Leakage Fix',
      slug: 'pipe-leakage-fix-refund-test',
      categoryId: category._id,
      description: 'Pipe leakage and repair',
      basePrice: 1200,
      durationMinutes: 60,
      currency: 'INR',
      imageUrl: 'https://example.com/plumbing-service.jpg',
      isActive: true,
    });

    const address1 = await AddressModel.create({
      userId: customerUser1._id,
      label: 'Home',
      street: '42 Ring Road',
      city: 'Delhi',
      state: 'Delhi',
      postalCode: '110001',
      country: 'India',
      isDefault: true,
    });

    const address2 = await AddressModel.create({
      userId: customerUser2._id,
      label: 'Home',
      street: '15 Park Street',
      city: 'Delhi',
      state: 'Delhi',
      postalCode: '110002',
      country: 'India',
      isDefault: true,
    });

    // 3. Create Bookings & Payments
    customer1Booking = await BookingModel.create({
      bookingNumber: 'BK-RFND-001',
      customerId: customerUser1._id,
      providerId: testProvider._id,
      serviceId: service._id,
      addressId: address1._id,
      scheduledDate: new Date(),
      scheduledTimeSlot: '10:00 - 11:00',
      totalAmount: 1200,
      paymentMethod: 'ONLINE',
      paymentStatus: 'PAID',
      status: 'COMPLETED',
    });

    customer1Payment = await PaymentModel.create({
      orderId: 'order_test_rfnd_001',
      bookingId: customer1Booking._id,
      customerId: customerUser1._id,
      amount: 1200,
      currency: 'INR',
      status: 'PAID',
      gateway: 'RAZORPAY',
      paymentId: 'pay_test_rfnd_001',
      signature: 'sig_test_rfnd_001',
    });

    customer2Booking = await BookingModel.create({
      bookingNumber: 'BK-RFND-002',
      customerId: customerUser2._id,
      providerId: testProvider._id,
      serviceId: service._id,
      addressId: address2._id,
      scheduledDate: new Date(),
      scheduledTimeSlot: '14:00 - 15:00',
      totalAmount: 800,
      paymentMethod: 'ONLINE',
      paymentStatus: 'PAID',
      status: 'CANCELLED',
    });

    customer2Payment = await PaymentModel.create({
      orderId: 'order_test_rfnd_002',
      bookingId: customer2Booking._id,
      customerId: customerUser2._id,
      amount: 800,
      currency: 'INR',
      status: 'PAID',
      gateway: 'RAZORPAY',
      paymentId: 'pay_test_rfnd_002',
      signature: 'sig_test_rfnd_002',
    });
  });

  after(async () => {
    await disconnectDB();
  });

  it('1. Refund request creation: Customer successfully requests refund on eligible booking', async () => {
    const refund = await RefundService.requestRefund(
      String(customerUser1._id),
      'CUSTOMER',
      {
        bookingId: String(customer1Booking._id),
        reason: 'CUSTOMER_DISSATISFACTION',
        customerNote: 'Plumber arrived late and leak was not completely resolved.',
        requestedAmount: 600, // Partial refund
      }
    );

    assert.ok(refund, 'Refund request should be returned');
    assert.match(refund.refundNumber, /^RFND-\d{4}-\d{6}$/, 'Refund number should match enterprise pattern');
    assert.equal(refund.originalAmount, 1200, 'Original amount must match payment');
    assert.equal(refund.alreadyRefundedAmount, 0, 'Already refunded amount should be 0');
    assert.equal(refund.remainingRefundableAmount, 1200, 'Remaining refundable amount should be 1200');
    assert.equal(refund.requestedAmount, 600, 'Requested amount must match');
    assert.equal(refund.status, 'REQUESTED', 'Initial status must be REQUESTED');
    assert.equal(refund.timeline.length, 1, 'Timeline must record initial request event');

    createdRefund = refund;
  });

  it('2. Authoritative financial balance: Rejects refund request exceeding remaining refundable amount', async () => {
    await assert.rejects(
      async () => {
        await RefundService.requestRefund(
          String(customerUser1._id),
          'CUSTOMER',
          {
            bookingId: String(customer1Booking._id),
            reason: 'DUPLICATE_PAYMENT',
            customerNote: 'Attempting to refund more than paid.',
            requestedAmount: 2000, // Exceeds 1200
          }
        );
      },
      {
        message: /exceeds maximum remaining refundable balance/i,
      }
    );
  });

  it('3. Authoritative financial balance: Rejects non-positive refund amount', async () => {
    await assert.rejects(
      async () => {
        await RefundService.requestRefund(
          String(customerUser1._id),
          'CUSTOMER',
          {
            bookingId: String(customer1Booking._id),
            reason: 'DUPLICATE_PAYMENT',
            requestedAmount: -100,
          }
        );
      },
      {
        message: /greater than zero/i,
      }
    );
  });

  it('4. Security / IDOR: Customer cannot request refund for another customer booking', async () => {
    await assert.rejects(
      async () => {
        await RefundService.requestRefund(
          String(customerUser2._id),   // Attempted by customer2
          'CUSTOMER',
          {
            bookingId: String(customer1Booking._id), // Belongs to customer1
            reason: 'OTHER',
            customerNote: 'Malicious cross-customer request',
          }
        );
      },
      {
        message: /unauthorized|do not have permission/i,
      }
    );
  });

  it('5. Double-refund prevention: Rejects duplicate refund request on booking with active request', async () => {
    await assert.rejects(
      async () => {
        await RefundService.requestRefund(
          String(customerUser1._id),
          'CUSTOMER',
          {
            bookingId: String(customer1Booking._id),
            reason: 'CUSTOMER_DISSATISFACTION',
            customerNote: 'Second request while first is still pending.',
          }
        );
      },
      {
        message: /already has an active refund request/i,
      }
    );
  });

  it('6. Operational Triage: Admin moves refund to UNDER_REVIEW', async () => {
    const reviewed = await RefundService.reviewRefund(
      String(createdRefund._id),
      {
        _id: String(adminUser._id),
        name: 'Refund Officer',
        email: 'officer@servicehub.com',
        role: 'ADMIN',
      },
      'Reviewing customer grievance and specialist report'
    );

    assert.equal(reviewed.status, 'UNDER_REVIEW');
    assert.equal(reviewed.timeline.length, 2, 'Timeline should include review transition');
  });

  it('7. Confidential Internal Notes: Staff can add internal notes stripped for customers', async () => {
    await RefundService.addInternalNote(
      String(createdRefund._id),
      {
        _id: String(adminUser._id),
        name: 'Refund Officer',
        email: 'officer@servicehub.com',
        role: 'ADMIN',
      },
      'Provider claimed job took 45m. Offering partial refund of 600.'
    );

    // Customer retrieval check
    const customerView = await RefundService.getRefundById(
      String(createdRefund._id),
      {
        id: String(customerUser1._id),
        role: 'CUSTOMER',
      }
    );
    assert.equal((customerView as any).internalNotes, undefined, 'Internal notes must NEVER be exposed to customer');

    // Admin retrieval check
    const adminView = await RefundService.getRefundById(
      String(createdRefund._id),
      {
        id: String(adminUser._id),
        role: 'ADMIN',
      }
    );
    assert.ok(adminView.internalNotes, 'Internal notes must be visible to Admin');
    assert.equal(adminView.internalNotes.length, 1);
  });

  it('8. Business Approval: Admin approves refund with authoritative amount', async () => {
    const approved = await RefundService.approveRefund(
      String(createdRefund._id),
      {
        _id: String(adminUser._id),
        name: 'Refund Officer',
        email: 'officer@servicehub.com',
        role: 'ADMIN',
      },
      {
        approvedAmount: 600,
        note: 'Customer agreed to partial 50% refund settlement.',
      }
    );

    assert.equal(approved.status, 'APPROVED');
    assert.equal(approved.approvedAmount, 600);
    assert.ok(approved.reviewedAt);
    assert.equal(approved.timeline.length, 3);
  });

  it('9. Concurrency & Idempotency: Processing dispatches settlement without double-spend', async () => {
    const processed = await RefundService.processRefund(
      String(createdRefund._id),
      {
        _id: String(adminUser._id),
        name: 'Refund Officer',
        email: 'officer@servicehub.com',
        role: 'ADMIN',
      }
    );

    assert.equal(processed.status, 'PROCESSED');
    assert.ok(processed.gatewayRefundId, 'Gateway refund ID must be generated/recorded');
    assert.equal(processed.alreadyRefundedAmount, 600, 'Already refunded amount updated');
    assert.equal(processed.remainingRefundableAmount, 600, 'Remaining balance updated: 1200 - 600 = 600');

    // Attempting to re-approve already processed refund must fail
    await assert.rejects(
      async () => {
        await RefundService.approveRefund(
          String(createdRefund._id),
          {
            _id: String(adminUser._id),
            name: 'Refund Officer',
            email: 'officer@servicehub.com',
            role: 'ADMIN',
          },
          { approvedAmount: 600 }
        );
      },
      {
        message: /cannot be approved in status "PROCESSED"/i,
      }
    );
  });

  it('10. Rejection workflow: Admin can reject refund request with mandatory reason', async () => {
    // Create second refund for customer 2
    const refund2 = await RefundService.requestRefund(
      String(customerUser2._id),
      'CUSTOMER',
      {
        bookingId: String(customer2Booking._id),
        reason: 'OTHER',
        customerNote: 'Changed mind after cancellation.',
        requestedAmount: 800,
      }
    );

    const rejected = await RefundService.rejectRefund(
      String(refund2._id),
      {
        _id: String(adminUser._id),
        name: 'Refund Officer',
        email: 'officer@servicehub.com',
        role: 'ADMIN',
      },
      'Booking cancellation policy allows zero refund within 2 hours of schedule.'
    );

    assert.equal(rejected.status, 'REJECTED');
    assert.equal(rejected.rejectionReason, 'Booking cancellation policy allows zero refund within 2 hours of schedule.');
  });

  it('11. Summary metrics calculations from real data without mocks', async () => {
    const summary = await RefundService.getSummary();

    assert.equal(summary.total, 2, 'Total refund requests must match real count');
    assert.equal(summary.processed, 1, '1 processed refund');
    assert.equal(summary.rejected, 1, '1 rejected refund');
    assert.equal(summary.totalRefundedAmount, 600, 'Total refunded amount must match 600');
  });

  it('12. SLA & Operational Alert Integration: Overdue refund review triggers operational alert', async () => {
    // Create a 3rd refund and backdate it beyond the 24h SLA cutoff
    const overdueRefund = await RefundRequestModel.create({
      refundNumber: 'RFND-2026-999999',
      bookingId: customer1Booking._id,
      paymentId: customer1Payment._id,
      customerId: customerUser1._id,
      originalAmount: 1200,
      alreadyRefundedAmount: 600,
      remainingRefundableAmount: 600,
      requestedAmount: 300,
      currency: 'INR',
      reason: 'OTHER',
      status: 'REQUESTED',
      gateway: 'RAZORPAY',
      idempotencyKey: 'idemp_test_overdue_999999',
      requestedBy: customerUser1._id,
      timeline: [
        {
          action: 'REQUESTED',
          actorRole: 'CUSTOMER',
          timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000), // 36 hours ago
        },
      ],
      createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 36 * 60 * 60 * 1000),
    });

    // Evaluate SLA alerts
    await OperationalAlertService.evaluateSlaAlerts();

    const alert = await OperationalAlertModel.findOne({
      type: ALERT_TYPES.REFUND_REVIEW_OVERDUE,
      entityId: String(overdueRefund._id),
      status: ALERT_STATUS.OPEN,
    });

    assert.ok(alert, 'Operational alert must be created for overdue refund request');
    assert.match(alert.title, /RFND-2026-999999/);
    assert.equal(alert.entityType, 'REFUND_REQUEST');

    // Clean up test document
    await RefundRequestModel.findByIdAndDelete(overdueRefund._id);
    await OperationalAlertModel.deleteMany({ entityId: String(overdueRefund._id) });
  });
});
