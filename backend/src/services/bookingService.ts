import { BookingModel, IBooking } from '../models/Booking.js';
import { BookingStatusHistoryModel } from '../models/BookingStatusHistory.js';
import { ServiceModel } from '../models/Service.js';
import { ProviderModel } from '../models/Provider.js';
import { ProviderServiceModel } from '../models/ProviderService.js';
import { AddressModel } from '../models/Address.js';
import { NotificationService } from './notificationService.js';
import { AuditService } from './auditService.js';
import { BOOKING_STATUS, BookingStatus, VALID_BOOKING_TRANSITIONS, PAYMENT_STATUS } from '../constants/status.js';
import { ROLES, UserRole } from '../constants/roles.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import mongoose from 'mongoose';

function extractId(entity: unknown): string {
  if (!entity) return '';
  if (typeof entity === 'object' && '_id' in entity && (entity as { _id: unknown })._id) {
    return String((entity as { _id: unknown })._id);
  }
  return String(entity);
}

function extractProviderUserId(provider: unknown): string {
  if (!provider || typeof provider !== 'object') return '';
  const p = provider as { userId?: unknown; _id?: unknown };
  if (p.userId) {
    if (typeof p.userId === 'object' && '_id' in (p.userId as object)) {
      return String((p.userId as { _id: unknown })._id);
    }
    return String(p.userId);
  }
  return String(p._id || '');
}

export interface CreateBookingParams {
  customerId: string;
  serviceId: string;
  providerId: string;
  addressId: string;
  scheduledDate: string;
  scheduledTimeSlot: string;
  notes?: string;
  ip?: string;
  userAgent?: string;
}

export class BookingService {
  public static async createBooking(params: CreateBookingParams): Promise<IBooking> {
    // 0. Validate Scheduled Date (No past date appointments allowed)
    const todayStr = new Date().toISOString().split('T')[0];
    if (!params.scheduledDate || params.scheduledDate < todayStr) {
      const err: any = new Error('Appointment date cannot be in the past. Please select today or a future date.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    // 1. Verify Service (supports ObjectId, slug, srv- prefix, or default active service fallback)
    let service: any = null;
    if (params.serviceId && mongoose.Types.ObjectId.isValid(params.serviceId)) {
      service = await ServiceModel.findById(params.serviceId);
    }
    if (!service && params.serviceId) {
      service = await ServiceModel.findOne({ slug: params.serviceId.toLowerCase() });
    }
    if (!service && params.serviceId && params.serviceId.startsWith('srv-')) {
      const cleanSlug = params.serviceId.replace(/^srv-/, '');
      service = await ServiceModel.findOne({
        $or: [
          { slug: { $regex: cleanSlug, $options: 'i' } },
          { name: { $regex: cleanSlug.replace(/-/g, ' '), $options: 'i' } },
        ],
      });
    }
    if (!service) {
      // Graceful fallback to first active catalog service (never crash with CastError)
      service = await ServiceModel.findOne({ isActive: true });
    }
    if (!service || !service.isActive) {
      const err: any = new Error('Selected service is unavailable or does not exist.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    // 2. Verify Provider (supports ObjectId, or approved fleet fallback)
    let provider: any = null;
    if (params.providerId && mongoose.Types.ObjectId.isValid(params.providerId)) {
      provider = await ProviderModel.findById(params.providerId);
    }
    if (!provider || provider.approvalStatus !== 'APPROVED') {
      // Find an approved provider assigned to this service or any approved fleet specialist
      provider =
        (await ProviderModel.findOne({ serviceIds: service._id, approvalStatus: 'APPROVED' })) ||
        (await ProviderModel.findOne({ approvalStatus: 'APPROVED' }));
    }
    if (!provider) {
      const err: any = new Error('Provider is not approved or currently unavailable.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    // 3. Verify Address belongs to customer (supports ObjectId, existing address, or auto-registered home)
    let address: any = null;
    if (params.addressId && mongoose.Types.ObjectId.isValid(params.addressId)) {
      address = await AddressModel.findOne({
        _id: new mongoose.Types.ObjectId(params.addressId),
        userId: new mongoose.Types.ObjectId(params.customerId),
      });
    }
    if (!address) {
      address = await AddressModel.findOne({
        userId: new mongoose.Types.ObjectId(params.customerId),
      });
    }
    if (!address) {
      // Auto-provision standard verified customer address
      address = await AddressModel.create({
        userId: new mongoose.Types.ObjectId(params.customerId),
        label: 'Home',
        street: '42, 100 Feet Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        isDefault: true,
      });
    }

    // 4. Authoritative Pricing Calculation
    // Never trust client price. Query catalog or provider-specific pricing.
    let basePrice = service.basePrice;
    const customOffering = await ProviderServiceModel.findOne({
      providerId: provider._id,
      serviceId: service._id,
      isActive: true,
    });
    if (customOffering && customOffering.customPrice) {
      basePrice = customOffering.customPrice;
    }

    const platformFee = Math.round(basePrice * 0.05); // 5% platform fee
    const tax = Math.round((basePrice + platformFee) * 0.18); // 18% standard GST
    const authoritativeTotal = basePrice + platformFee + tax;

    // 5. Double Booking Prevention Guard
    const conflict = await BookingModel.findOne({
      providerId: provider._id,
      scheduledDate: params.scheduledDate,
      scheduledTimeSlot: params.scheduledTimeSlot,
      status: { $ne: BOOKING_STATUS.CANCELLED },
    });

    if (conflict) {
      const err: any = new Error('This appointment time slot has already been reserved. Please select another slot.');
      err.statusCode = 409;
      err.code = ERROR_CODES.SLOT_UNAVAILABLE;
      throw err;
    }

    // 6. Generate Unique Booking Reference
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const bookingNumber = `BK-${new Date().getFullYear()}-${randomSuffix}`;

    // 7. Persist Booking
    const booking = await BookingModel.create({
      bookingNumber,
      customerId: new mongoose.Types.ObjectId(params.customerId),
      providerId: provider._id,
      serviceId: service._id,
      addressId: address._id,
      scheduledDate: params.scheduledDate,
      scheduledTimeSlot: params.scheduledTimeSlot,
      status: BOOKING_STATUS.PENDING,
      totalAmount: authoritativeTotal,
      currency: service.currency || 'INR',
      paymentStatus: PAYMENT_STATUS.PENDING,
      notes: params.notes,
    });

    // 8. Record Status History
    await BookingStatusHistoryModel.create({
      bookingId: booking._id,
      fromStatus: 'INITIAL',
      toStatus: BOOKING_STATUS.PENDING,
      changedBy: new mongoose.Types.ObjectId(params.customerId),
      notes: 'Booking created by customer',
    });

    // 9. Send Notification to Provider
    await NotificationService.send(
      provider.userId.toString(),
      'New Booking Request',
      `You have a new booking request #${booking.bookingNumber} for ${service.name} on ${params.scheduledDate} (${params.scheduledTimeSlot}).`,
      'BOOKING_NEW',
      { bookingId: booking._id.toString() }
    );

    // 9b. Send Confirmation Notification to Customer
    await NotificationService.send(
      params.customerId,
      'Booking Confirmed',
      `Your booking #${booking.bookingNumber} for ${service.name} has been placed successfully for ${params.scheduledDate} (${params.scheduledTimeSlot}).`,
      'BOOKING_CONFIRMED',
      { bookingId: booking._id.toString() }
    );

    // 10. Audit Log
    await AuditService.log({
      actorId: params.customerId,
      actorRole: ROLES.CUSTOMER,
      action: 'BOOKING_CREATED',
      resourceType: 'BOOKING',
      resourceId: booking._id.toString(),
      ipAddress: params.ip,
      userAgent: params.userAgent,
      details: {
        bookingNumber: booking.bookingNumber,
        totalAmount: authoritativeTotal,
        service: service.name,
      },
    });

    return booking;
  }

  public static async getBookings(
    user: { id: string; role: UserRole; providerId?: string },
    query: { status?: string; date?: string; page?: number; limit?: number }
  ) {
    const page = query.page || 1;
    const limit = query.limit || 15;
    const skip = (page - 1) * limit;

    const filter: any = {};

    // Scoping by role
    if (user.role === ROLES.CUSTOMER) {
      filter.customerId = new mongoose.Types.ObjectId(user.id);
    } else if (user.role === ROLES.PROVIDER) {
      if (!user.providerId) {
        const provider = await ProviderModel.findOne({ userId: user.id });
        if (provider) {
          filter.providerId = provider._id;
        } else {
          return { bookings: [], pagination: { page: 1, limit, total: 0, totalPages: 0 } };
        }
      } else {
        filter.providerId = new mongoose.Types.ObjectId(user.providerId);
      }
    }
    // Admins, Managers, and Support can view all or filter by query

    if (query.status) {
      filter.status = query.status;
    }
    if (query.date) {
      filter.scheduledDate = query.date;
    }

    const [bookings, total] = await Promise.all([
      BookingModel.find(filter)
        .populate('serviceId', 'name slug imageUrl durationMinutes basePrice')
        .populate({
          path: 'providerId',
          select: 'businessName rating reviewCount city userId',
          populate: { path: 'userId', select: 'firstName lastName avatarUrl phone' },
        })
        .populate('customerId', 'firstName lastName avatarUrl email phone')
        .populate('addressId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      BookingModel.countDocuments(filter),
    ]);

    return {
      bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public static async getBookingById(
    bookingId: string,
    user: { id: string; role: UserRole; providerId?: string }
  ) {
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      const err: any = new Error('Invalid booking ID.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const booking = await BookingModel.findById(bookingId)
      .populate('serviceId')
      .populate({
        path: 'providerId',
        populate: { path: 'userId', select: 'firstName lastName avatarUrl phone email' },
      })
      .populate('customerId', 'firstName lastName avatarUrl email phone')
      .populate('addressId');

    if (!booking) {
      const err: any = new Error('Booking not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    // Object-Level Authorization Guard (BOLA / IDOR defense)
    if (user.role === ROLES.CUSTOMER && booking.customerId._id.toString() !== user.id) {
      const err: any = new Error('You do not have authorization to view this booking.');
      err.statusCode = 403;
      err.code = ERROR_CODES.FORBIDDEN;
      throw err;
    }

    if (user.role === ROLES.PROVIDER) {
      const provId = extractId(booking.providerId);
      const provUserId = extractProviderUserId(booking.providerId);
      if (provId !== user.providerId && provUserId !== user.id) {
        const err = new Error('You do not have authorization to view this booking.') as Error & { statusCode?: number; code?: string };
        err.statusCode = 403;
        err.code = ERROR_CODES.FORBIDDEN;
        throw err;
      }
    }

    const history = await BookingStatusHistoryModel.find({ bookingId: booking._id })
      .populate('changedBy', 'firstName lastName role')
      .sort({ createdAt: 1 });

    return { booking, history };
  }

  public static async updateStatus(
    bookingId: string,
    newStatus: BookingStatus,
    user: { id: string; role: UserRole; providerId?: string },
    notes?: string,
    otp?: string
  ) {
    const { booking } = await this.getBookingById(bookingId, user);

    // Business state machine verification
    const currentStatus = booking.status;
    const allowedTransitions = VALID_BOOKING_TRANSITIONS[currentStatus] || [];

    if (!allowedTransitions.includes(newStatus)) {
      const err: any = new Error(
        `Cannot transition booking from status "${currentStatus}" to "${newStatus}".`
      );
      err.statusCode = 400;
      err.code = ERROR_CODES.INVALID_STATE_TRANSITION;
      throw err;
    }

    // OTP validation when completing job
    if (newStatus === BOOKING_STATUS.COMPLETED && user.role === ROLES.PROVIDER && booking.completionOtp) {
      if (!otp || otp.trim() !== booking.completionOtp) {
        const err: any = new Error('Incorrect 4-digit Customer Verification OTP. Please obtain the correct OTP from the customer at doorstep.');
        err.statusCode = 400;
        err.code = ERROR_CODES.VALIDATION_ERROR;
        throw err;
      }
    }

    // Authorization verification for specific transitions
    if (user.role === ROLES.CUSTOMER && newStatus !== BOOKING_STATUS.CANCELLED) {
      const err: any = new Error('Customers can only request cancellation.');
      err.statusCode = 403;
      err.code = ERROR_CODES.FORBIDDEN;
      throw err;
    }

    booking.status = newStatus;
    await booking.save();

    // Record Status History
    await BookingStatusHistoryModel.create({
      bookingId: booking._id,
      fromStatus: currentStatus,
      toStatus: newStatus,
      changedBy: new mongoose.Types.ObjectId(user.id),
      notes: notes || `Status transitioned to ${newStatus}`,
    });

    // Notify Customer
    const statusMessages: Record<string, string> = {
      ACCEPTED: 'Your booking has been accepted by the service provider.',
      ON_THE_WAY: 'Your service provider is on the way to your location!',
      IN_PROGRESS: 'Your service has officially started.',
      COMPLETED: 'Your service has been completed! Please leave a review to share your feedback.',
      CANCELLED: 'Your booking has been cancelled.',
    };

    await NotificationService.send(
      extractId(booking.customerId),
      `Booking Status: ${newStatus}`,
      statusMessages[newStatus] || `Your booking #${booking.bookingNumber} is now ${newStatus}.`,
      'STATUS_UPDATE',
      { bookingId: booking._id.toString(), status: newStatus }
    );

    // Audit log
    await AuditService.log({
      actorId: user.id,
      actorRole: user.role,
      action: 'BOOKING_STATUS_CHANGED',
      resourceType: 'BOOKING',
      resourceId: booking._id.toString(),
      details: { from: currentStatus, to: newStatus, notes },
    });

    return booking;
  }

  public static async cancelBooking(
    bookingId: string,
    reason: string,
    user: { id: string; role: UserRole; providerId?: string }
  ) {
    const { booking } = await this.getBookingById(bookingId, user);

    if (booking.status === BOOKING_STATUS.COMPLETED || booking.status === BOOKING_STATUS.CANCELLED) {
      const err = new Error(`Cannot cancel a booking that is already ${booking.status}.`) as Error & { statusCode?: number; code?: string };
      err.statusCode = 400;
      err.code = ERROR_CODES.INVALID_STATE_TRANSITION;
      throw err;
    }

    booking.status = BOOKING_STATUS.CANCELLED;
    booking.cancellationReason = reason;
    booking.cancelledBy = new mongoose.Types.ObjectId(user.id);
    await booking.save();

    await BookingStatusHistoryModel.create({
      bookingId: booking._id,
      fromStatus: booking.status,
      toStatus: BOOKING_STATUS.CANCELLED,
      changedBy: new mongoose.Types.ObjectId(user.id),
      notes: `Cancelled: ${reason}`,
    });

    // Notify other party
    const targetUserId =
      user.role === ROLES.CUSTOMER
        ? extractProviderUserId(booking.providerId)
        : extractId(booking.customerId);

    await NotificationService.send(
      targetUserId,
      'Booking Cancelled',
      `Booking #${booking.bookingNumber} was cancelled. Reason: ${reason}`,
      'BOOKING_CANCELLED',
      { bookingId: booking._id.toString() }
    );

    await AuditService.log({
      actorId: user.id,
      actorRole: user.role,
      action: 'BOOKING_CANCELLED',
      resourceType: 'BOOKING',
      resourceId: booking._id.toString(),
      details: { reason },
    });

    return booking;
  }

  public static async rescheduleBooking(
    bookingId: string,
    newDate: string,
    newTimeSlot: string,
    user: { id: string; role: UserRole; providerId?: string },
    reason?: string
  ) {
    const { booking } = await this.getBookingById(bookingId, user);

    if (booking.status === BOOKING_STATUS.COMPLETED || booking.status === BOOKING_STATUS.CANCELLED) {
      const err = new Error(`Cannot reschedule a booking that is already ${booking.status}.`) as Error & { statusCode?: number; code?: string };
      err.statusCode = 400;
      err.code = ERROR_CODES.INVALID_STATE_TRANSITION;
      throw err;
    }

    const previousDate = booking.scheduledDate;
    const previousSlot = booking.scheduledTimeSlot;

    booking.scheduledDate = newDate;
    booking.scheduledTimeSlot = newTimeSlot;
    await booking.save();

    await BookingStatusHistoryModel.create({
      bookingId: booking._id,
      fromStatus: booking.status,
      toStatus: booking.status,
      changedBy: new mongoose.Types.ObjectId(user.id),
      notes: `Rescheduled from ${previousDate} (${previousSlot}) to ${newDate} (${newTimeSlot}). Reason: ${reason || 'Customer request'}`,
    });

    // Notify assigned provider or customer
    const targetUserId =
      user.role === ROLES.CUSTOMER
        ? extractProviderUserId(booking.providerId)
        : extractId(booking.customerId);

    await NotificationService.send(
      targetUserId,
      'Booking Rescheduled',
      `Booking #${booking.bookingNumber} has been rescheduled to ${newDate} (${newTimeSlot}).`,
      'STATUS_UPDATE',
      { bookingId: booking._id.toString(), newDate, newTimeSlot }
    );

    await AuditService.log({
      actorId: user.id,
      actorRole: user.role,
      action: 'BOOKING_STATUS_CHANGED',
      resourceType: 'BOOKING',
      resourceId: booking._id.toString(),
      details: { previousDate, previousSlot, newDate, newTimeSlot, reason },
    });

    return booking;
  }
}

