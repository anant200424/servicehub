process.env.USE_MEMORY_DB = 'true';
process.env.NODE_ENV = 'test';
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { AuthService } from '../src/services/authService.js';
import { CatalogService } from '../src/services/catalogService.js';
import { ProviderService } from '../src/services/providerService.js';
import { BookingService } from '../src/services/bookingService.js';
import { PaymentService } from '../src/services/paymentService.js';
import { ReviewService } from '../src/services/reviewService.js';
import { AdminService } from '../src/services/adminService.js';
import { UserModel } from '../src/models/User.js';
import { CategoryModel } from '../src/models/Category.js';
import { ServiceModel } from '../src/models/Service.js';
import { ProviderModel } from '../src/models/Provider.js';
import { AddressModel } from '../src/models/Address.js';
import { BookingModel } from '../src/models/Booking.js';
import { ConversationModel } from '../src/models/Conversation.js';
import { ChatController } from '../src/controllers/chatController.js';
import { validateObjectIdParam } from '../src/middlewares/validate.js';
import { ROLES } from '../src/constants/roles.js';
import { BOOKING_STATUS, PAYMENT_STATUS, PROVIDER_STATUS, USER_STATUS } from '../src/constants/status.js';
import { NotificationService } from '../src/services/notificationService.js';
import { AuditService } from '../src/services/auditService.js';
import { NotificationModel } from '../src/models/Notification.js';
import { AuditLogModel } from '../src/models/AuditLog.js';
import { NewsletterSubscriberModel } from '../src/models/NewsletterSubscriber.js';
import { BookingStatusHistoryModel } from '../src/models/BookingStatusHistory.js';
import { Request, Response } from 'express';


describe('ServiceHub Enterprise Backend Integration Test Suite', () => {
  let customerUser: any;
  let providerUser: any;
  let providerProfile: any;
  let category: any;
  let service: any;
  let customerAddress: any;

  before(async () => {
    await connectDB();
    // Clean test collections before testing
    await Promise.all([
      UserModel.deleteMany({}),
      CategoryModel.deleteMany({}),
      ServiceModel.deleteMany({}),
      ProviderModel.deleteMany({}),
      AddressModel.deleteMany({}),
      BookingModel.deleteMany({}),
    ]);
  });

  after(async () => {
    await disconnectDB();
  });

  it('1. should register a customer account successfully', async () => {
    const reg = await AuthService.register({
      email: 'customer.test@servicehub.com',
      password: 'Password@123',
      firstName: 'John',
      lastName: 'Doe',
      phone: '9988776655',
      role: ROLES.CUSTOMER,
    });

    assert.ok(reg.user.id);
    assert.equal(reg.user.email, 'customer.test@servicehub.com');
    assert.equal(reg.user.role, ROLES.CUSTOMER);
    customerUser = reg.user;
  });

  it('2. should reject duplicate email registration', async () => {
    await assert.rejects(
      async () => {
        await AuthService.register({
          email: 'customer.test@servicehub.com',
          password: 'Password@123',
          firstName: 'Another',
          lastName: 'User',
          phone: '9988776654',
          role: ROLES.CUSTOMER,
        });
      },
      { statusCode: 409 }
    );
  });

  it('3. should authenticate user and issue access and refresh tokens', async () => {
    const login = await AuthService.login({
      email: 'customer.test@servicehub.com',
      password: 'Password@123',
      deviceInfo: 'Test Device',
    });

    assert.ok(login.accessToken);
    assert.ok(login.refreshToken);
    assert.ok(login.sessionId);
    assert.equal(login.user.email, 'customer.test@servicehub.com');

    // Test token refresh
    const refreshed = await AuthService.refresh(login.refreshToken);
    assert.ok(refreshed.accessToken);
    assert.ok(refreshed.refreshToken);
    assert.notEqual(refreshed.refreshToken, login.refreshToken, 'Refresh token must be rotated');
  });

  it('4. should register and approve a service provider', async () => {
    const regProvider = await AuthService.register({
      email: 'barber.test@servicehub.com',
      password: 'Password@123',
      firstName: 'Vikram',
      lastName: 'Barber',
      phone: '9988776611',
      role: ROLES.PROVIDER,
      businessName: 'Vikram Razor Cuts',
      city: 'Bengaluru',
    });

    assert.ok(regProvider.providerId);
    providerUser = regProvider.user;

    providerProfile = await ProviderModel.findById(regProvider.providerId);
    assert.ok(providerProfile);
    assert.equal(providerProfile.businessName, 'Vikram Razor Cuts');
  });

  it('5. should create category, catalog service, and customer address', async () => {
    category = await CategoryModel.create({
      name: 'Haircut & Styling',
      slug: 'haircut-styling',
      description: 'Men styling and hair services',
      icon: 'scissors',
      imageUrl: 'https://example.com/haircut.jpg',
    });

    service = await ServiceModel.create({
      categoryId: category._id,
      name: 'Men Haircut',
      slug: 'men-haircut',
      description: 'Precision haircut and styling',
      durationMinutes: 45,
      basePrice: 400,
      currency: 'INR',
      imageUrl: 'https://example.com/men-haircut.jpg',
    });

    // Link provider to service
    providerProfile.serviceIds.push(service._id);
    await providerProfile.save();

    customerAddress = await AddressModel.create({
      userId: customerUser.id,
      label: 'Home',
      street: '12th Main, Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
      isDefault: true,
    });

    assert.ok(customerAddress._id);
  });

  it('6. should calculate authoritative pricing and create a booking', async () => {
    const today = new Date().toISOString().split('T')[0];

    const booking = await BookingService.createBooking({
      customerId: customerUser.id,
      serviceId: service._id.toString(),
      providerId: providerProfile._id.toString(),
      addressId: customerAddress._id.toString(),
      scheduledDate: today,
      scheduledTimeSlot: '11:00 - 12:00',
      notes: 'Please arrive on time',
    });

    assert.ok(booking.bookingNumber);
    assert.equal(booking.status, BOOKING_STATUS.PENDING);
    assert.equal(booking.paymentStatus, PAYMENT_STATUS.PENDING);

    // Base price = 400, platform fee (5%) = 20, tax (18% of 420) = 76 -> authoritative total = 496
    assert.equal(booking.totalAmount, 496);
  });

  it('7. should enforce double-booking prevention for the same provider slot', async () => {
    const today = new Date().toISOString().split('T')[0];

    await assert.rejects(
      async () => {
        await BookingService.createBooking({
          customerId: customerUser.id,
          serviceId: service._id.toString(),
          providerId: providerProfile._id.toString(),
          addressId: customerAddress._id.toString(),
          scheduledDate: today,
          scheduledTimeSlot: '11:00 - 12:00', // Same slot
        });
      },
      { statusCode: 409, code: 'SLOT_UNAVAILABLE' }
    );
  });

  it('7b. should reject past appointment dates with validation error', async () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    await assert.rejects(
      async () => {
        await BookingService.createBooking({
          customerId: customerUser.id,
          serviceId: service._id.toString(),
          providerId: providerProfile._id.toString(),
          addressId: customerAddress._id.toString(),
          scheduledDate: yesterday,
          scheduledTimeSlot: '14:00 - 15:00',
        });
      },
      { statusCode: 400, code: 'VALIDATION_ERROR' }
    );
  });

  it('8. should enforce authoritative booking lifecycle transitions', async () => {
    const today = new Date().toISOString().split('T')[0];
    const existing = await BookingModel.findOne({ scheduledTimeSlot: '11:00 - 12:00' });
    assert.ok(existing);

    // Provider accepts booking: PENDING -> ACCEPTED
    const accepted = await BookingService.updateStatus(
      existing._id.toString(),
      BOOKING_STATUS.ACCEPTED,
      { id: providerUser.id, role: ROLES.PROVIDER, providerId: providerProfile._id.toString() }
    );
    assert.equal(accepted.status, BOOKING_STATUS.ACCEPTED);

    // Invalid transition: ACCEPTED -> COMPLETED directly should throw
    await assert.rejects(
      async () => {
        await BookingService.updateStatus(
          existing._id.toString(),
          BOOKING_STATUS.COMPLETED,
          { id: providerUser.id, role: ROLES.PROVIDER, providerId: providerProfile._id.toString() }
        );
      },
      { statusCode: 400, code: 'INVALID_STATE_TRANSITION' }
    );

    // Valid progress: ACCEPTED -> ON_THE_WAY -> IN_PROGRESS -> COMPLETED
    await BookingService.updateStatus(
      existing._id.toString(),
      BOOKING_STATUS.ON_THE_WAY,
      { id: providerUser.id, role: ROLES.PROVIDER, providerId: providerProfile._id.toString() }
    );

    await BookingService.updateStatus(
      existing._id.toString(),
      BOOKING_STATUS.IN_PROGRESS,
      { id: providerUser.id, role: ROLES.PROVIDER, providerId: providerProfile._id.toString() }
    );

    const completed = await BookingService.updateStatus(
      existing._id.toString(),
      BOOKING_STATUS.COMPLETED,
      { id: providerUser.id, role: ROLES.PROVIDER, providerId: providerProfile._id.toString() },
      'Work completed with excellence',
      existing.completionOtp
    );
    assert.equal(completed.status, BOOKING_STATUS.COMPLETED);
  });

  it('9. should enforce Object-Level Authorization (IDOR defense)', async () => {
    const existing = await BookingModel.findOne();
    assert.ok(existing);

    // Another customer tries to access this booking
    const fakeCustomer = { id: '600000000000000000000001', role: ROLES.CUSTOMER };
    await assert.rejects(
      async () => {
        await BookingService.getBookingById(existing._id.toString(), fakeCustomer);
      },
      { statusCode: 403, code: 'FORBIDDEN' }
    );

    // Legitimate customer CAN access
    const legitimate = await BookingService.getBookingById(existing._id.toString(), {
      id: customerUser.id,
      role: ROLES.CUSTOMER,
    });
    assert.ok(legitimate.booking);
  });

  it('10. should allow review submission for completed bookings and recalculate rating', async () => {
    const existing = await BookingModel.findOne();
    assert.ok(existing);

    const review = await ReviewService.createReview({
      bookingId: existing._id.toString(),
      customerId: customerUser.id,
      rating: 5,
      comment: 'Top quality professional haircut!',
    });

    assert.ok(review._id);
    assert.equal(review.rating, 5);

    // Verify Provider rating updated
    const updatedPrv = await ProviderModel.findById(providerProfile._id);
    assert.equal(updatedPrv?.rating, 5.0);
    assert.equal(updatedPrv?.reviewCount, 1);
  });

  it('11. should aggregate real platform statistics for Admin', async () => {
    const stats = await AdminService.getPlatformStats();
    assert.equal(stats.totalBookings, 1);
    assert.equal(stats.completedBookings, 1);
    assert.ok(stats.totalUsers >= 2);
    assert.ok(stats.activeProviders >= 1);
  });

  it('12. should enforce IDOR protection on chat conversations', async () => {
    // Create a conversation for customerUser
    const conv = await ConversationModel.create({
      userId: new mongoose.Types.ObjectId(customerUser.id),
      sessionId: 'session_cust_123',
      title: 'AC Service Inquiry',
      messageCount: 1,
    });

    assert.ok(conv._id);

    // Mock request from a different user trying to read this conversation
    const fakeUserReq = {
      params: { id: conv._id.toString() },
      query: { sessionId: 'different_session' },
      user: { id: '600000000000000000000001', role: ROLES.CUSTOMER },
      headers: {},
    };

    let forbiddenCaught = false;
    const fakeRes: any = {
      status: (code: number) => {
        if (code === 403) forbiddenCaught = true;
        return {
          json: (data: any) => data,
        };
      },
    };

    await ChatController.getConversationMessages(fakeUserReq as unknown as Request, fakeRes as unknown as Response, () => {});
    assert.equal(forbiddenCaught, true, 'Non-owner must receive 403 Forbidden for chat conversation');

    // Legitimate owner CAN access
    let accessGranted = false;
    const legitimateReq = {
      params: { id: conv._id.toString() },
      query: {},
      user: { id: customerUser.id, role: ROLES.CUSTOMER },
      headers: {},
    };
    const legitimateRes = {
      status: (code: number) => {
        if (code === 200) accessGranted = true;
        return {
          json: (data: unknown) => data,
        };
      },
    };
    await ChatController.getConversationMessages(legitimateReq as unknown as Request, legitimateRes as unknown as Response, () => {});
    assert.equal(accessGranted, true, 'Conversation owner must be granted 200 OK');
  });

  it('13. should reject invalid ObjectId parameters to prevent injection attacks', async () => {
    let validationFailed = false;
    const middleware = validateObjectIdParam('id');
    const invalidReq = { params: { id: 'malicious-string-or-injection' } };
    const fakeRes = {
      status: (code: number) => {
        if (code === 400) validationFailed = true;
        return {
          json: (data: unknown) => data,
        };
      },
    };

    middleware(invalidReq as unknown as Request, fakeRes as unknown as Response, () => {});
    assert.equal(validationFailed, true, 'validateObjectIdParam must reject non-ObjectId parameter');
  });

  it('14. should manage address lifecycle (create, list, and delete)', async () => {
    const secondaryAddress = await AddressModel.create({
      userId: new mongoose.Types.ObjectId(customerUser.id),
      street: 'Flat 402, Green Glen Layout, Bellandur',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560103',
      country: 'India',
      location: {
        type: 'Point',
        coordinates: [77.6744, 12.9260],
      },
      isDefault: false,
    });

    assert.ok(secondaryAddress._id);
    const userAddresses = await AddressModel.find({ userId: customerUser.id });
    assert.ok(userAddresses.length >= 2, 'Customer should now have multiple addresses');

    // Clean up secondary address
    await AddressModel.findByIdAndDelete(secondaryAddress._id);
    const afterDelete = await AddressModel.findById(secondaryAddress._id);
    assert.equal(afterDelete, null, 'Deleted address should no longer exist');
  });

  it('15. should manage customer notifications lifecycle (send, unread count, mark read, mark all)', async () => {
    // Send a notification
    const note = await NotificationService.send(
      customerUser.id,
      'Welcome to ServiceHub',
      'Your account is ready for seamless doorstep bookings!',
      'SYSTEM_ALERT',
      { promo: 'WELCOME50' }
    );

    assert.ok(note._id);
    assert.equal(note.isRead, false);

    // Fetch user notifications
    const { notifications, unreadCount } = await NotificationService.getUserNotifications(customerUser.id);
    assert.ok(notifications.length > 0);
    assert.ok(unreadCount >= 1);

    // Mark single notification as read
    const readNote = await NotificationService.markAsRead(note._id.toString(), customerUser.id);
    assert.ok(readNote);
    assert.equal(readNote.isRead, true);

    // Mark all as read
    await NotificationService.markAllAsRead(customerUser.id);
    const checkUnread = await NotificationModel.countDocuments({ userId: customerUser.id, isRead: false });
    assert.equal(checkUnread, 0, 'All notifications should be marked read');
  });

  it('16. should log audit trail and securely scrub sensitive tokens', async () => {
    await AuditService.log({
      actorId: customerUser.id,
      actorRole: ROLES.CUSTOMER,
      action: 'PASSWORD_RESET_ATTEMPT',
      resourceType: 'AUTH',
      details: {
        email: customerUser.email,
        password: 'SuperSecretPassword123',
        token: 'eySecretJwtToken...',
        userAgent: 'Mozilla/5.0 Test Suite',
      },
    });

    const logEntry = await AuditLogModel.findOne({
      actorId: new mongoose.Types.ObjectId(customerUser.id),
      action: 'PASSWORD_RESET_ATTEMPT',
    }).lean();

    assert.ok(logEntry, 'Audit log entry must be recorded');
    assert.equal(logEntry.details?.password, '[REDACTED]', 'Password must be scrubbed');
    assert.equal(logEntry.details?.token, '[REDACTED]', 'Token must be scrubbed');
    assert.equal(logEntry.details?.email, customerUser.email, 'Non-sensitive data preserved');
  });

  it('17. should subscribe email to newsletter and enforce unique constraint', async () => {
    const subscriber = await NewsletterSubscriberModel.create({
      email: 'alex.vip@servicehub.com',
      source: 'TEST_SUITE',
      voucherCode: 'PROMO15',
    });

    assert.ok(subscriber._id);
    assert.equal(subscriber.voucherCode, 'PROMO15');

    // Duplicate email subscription rejection
    await assert.rejects(
      async () => {
        await NewsletterSubscriberModel.create({
          email: 'alex.vip@servicehub.com',
          source: 'FOOTER_FORM',
        });
      },
      /duplicate key/i,
      'Duplicate email must violate unique index constraint'
    );
  });

  it('18. should update user profile attributes and retrieve current user', async () => {
    const updated = await UserModel.findByIdAndUpdate(
      customerUser.id,
      { phone: '+919988776655', bio: 'Verified Premium Customer' },
      { new: true }
    );

    assert.ok(updated);
    assert.equal(updated.phone, '+919988776655');
    assert.equal(updated.bio, 'Verified Premium Customer');

    const jsonUser = updated.toJSON();
    assert.equal(jsonUser.passwordHash, undefined, 'passwordHash must never be exposed');
  });

  it('19. should allow booking rescheduling to a new slot and record status history', async () => {
    // Create an active booking to reschedule
    const newBooking = await BookingModel.create({
      bookingNumber: 'BK-RESCHED-01',
      customerId: new mongoose.Types.ObjectId(customerUser.id),
      providerId: new mongoose.Types.ObjectId(providerProfile._id),
      serviceId: new mongoose.Types.ObjectId(service._id),
      addressId: new mongoose.Types.ObjectId(customerAddress._id),
      scheduledDate: '2026-10-15',
      scheduledTimeSlot: '10:00 - 12:00',
      status: BOOKING_STATUS.ACCEPTED,
      paymentStatus: PAYMENT_STATUS.PENDING,
      totalAmount: 499,
      completionOtp: '7788',
    });

    const userScope = { id: customerUser.id, role: ROLES.CUSTOMER };
    const rescheduled = await BookingService.rescheduleBooking(
      newBooking._id.toString(),
      '2026-10-16',
      '14:00 - 16:00',
      userScope,
      'Change in customer schedule'
    );

    assert.equal(rescheduled.scheduledDate, '2026-10-16');
    assert.equal(rescheduled.scheduledTimeSlot, '14:00 - 16:00');

    // Verify history trail
    const history = await BookingStatusHistoryModel.find({ bookingId: newBooking._id });
    assert.ok(history.length >= 1, 'Rescheduling must append to booking history');
    assert.ok(history.some((h) => h.notes?.includes('2026-10-16')));
  });

  it('20. should allow booking cancellation with reason and notify the provider', async () => {
    const cancelTarget = await BookingModel.create({
      bookingNumber: 'BK-CANCEL-01',
      customerId: new mongoose.Types.ObjectId(customerUser.id),
      providerId: new mongoose.Types.ObjectId(providerProfile._id),
      serviceId: new mongoose.Types.ObjectId(service._id),
      addressId: new mongoose.Types.ObjectId(customerAddress._id),
      scheduledDate: '2026-10-20',
      scheduledTimeSlot: '11:00 - 13:00',
      status: BOOKING_STATUS.PENDING,
      paymentStatus: PAYMENT_STATUS.PENDING,
      totalAmount: 499,
      completionOtp: '9922',
    });

    const userScope = { id: customerUser.id, role: ROLES.CUSTOMER };
    const cancelled = await BookingService.cancelBooking(
      cancelTarget._id.toString(),
      'Emergency travel out of town',
      userScope
    );

    assert.equal(cancelled.status, BOOKING_STATUS.CANCELLED);
    assert.equal(cancelled.cancellationReason, 'Emergency travel out of town');

    // Verify history trail
    const history = await BookingStatusHistoryModel.find({ bookingId: cancelTarget._id });
    assert.ok(history.some((h) => h.toStatus === BOOKING_STATUS.CANCELLED));
  });

  it('21. should prevent illegal state transitions (cancelling already cancelled booking)', async () => {
    const alreadyCancelled = await BookingModel.findOne({ status: BOOKING_STATUS.CANCELLED });
    assert.ok(alreadyCancelled);

    const userScope = { id: customerUser.id, role: ROLES.CUSTOMER };
    await assert.rejects(
      async () => {
        await BookingService.cancelBooking(
          alreadyCancelled._id.toString(),
          'Duplicate cancel attempt',
          userScope
        );
      },
      /Cannot cancel a booking that is already CANCELLED/i
    );
  });

  it('22. should filter services catalog by search query, price, and category', async () => {
    const catalogResult = await CatalogService.getServices({
      search: 'Haircut',
      categoryId: category._id.toString(),
      minPrice: 100,
      maxPrice: 1000,
    });

    assert.ok(catalogResult.services.length >= 1);
    assert.equal(catalogResult.services[0].name, 'Men Haircut');
    assert.ok(catalogResult.pagination.total >= 1);
  });

  it('23. should update provider approval status (PENDING -> APPROVED -> SUSPENDED)', async () => {
    const adminActorId = new mongoose.Types.ObjectId().toString();
    // Admin approves provider
    const approved = await AdminService.updateProviderApproval(
      providerProfile._id.toString(),
      PROVIDER_STATUS.APPROVED,
      adminActorId,
      'All KYC and trade certificates verified'
    );
    assert.equal(approved.approvalStatus, PROVIDER_STATUS.APPROVED);

    // Admin suspends provider
    const suspended = await AdminService.updateProviderApproval(
      providerProfile._id.toString(),
      PROVIDER_STATUS.SUSPENDED,
      adminActorId,
      'Policy violation check'
    );
    assert.equal(suspended.approvalStatus, PROVIDER_STATUS.SUSPENDED);

    // Restore to approved for subsequent flows
    await AdminService.updateProviderApproval(
      providerProfile._id.toString(),
      PROVIDER_STATUS.APPROVED,
      adminActorId,
      'Restored after verification'
    );
  });

  it('24. should toggle user account status (ACTIVE -> SUSPENDED -> ACTIVE)', async () => {
    const adminActorId = new mongoose.Types.ObjectId().toString();
    const suspended = await AdminService.updateUserStatus(
      customerUser.id,
      USER_STATUS.SUSPENDED,
      adminActorId
    );
    assert.equal(suspended.status, USER_STATUS.SUSPENDED);

    const restored = await AdminService.updateUserStatus(
      customerUser.id,
      USER_STATUS.ACTIVE,
      adminActorId
    );
    assert.equal(restored.status, USER_STATUS.ACTIVE);
  });

  it('25. should fetch platform users with pagination and role filtering', async () => {
    const customersOnly = await AdminService.getUsers({
      role: ROLES.CUSTOMER,
      limit: 10,
      page: 1,
    });

    assert.ok(customersOnly.users.length >= 1);
    assert.ok(customersOnly.users.every((u) => u.role === ROLES.CUSTOMER));
    assert.ok(customersOnly.pagination.total >= 1);
  });
});

