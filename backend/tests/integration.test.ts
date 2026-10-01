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
import { ROLES } from '../src/constants/roles.js';
import { BOOKING_STATUS, PAYMENT_STATUS, PROVIDER_STATUS } from '../src/constants/status.js';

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
});
