import mongoose from 'mongoose';
import { UserModel } from '../models/User.js';
import { BookingModel } from '../models/Booking.js';
import { PaymentModel } from '../models/Payment.js';
import { RefundRequestModel } from '../models/RefundRequest.js';
import { SupportTicketModel } from '../models/SupportTicket.js';
import { ReviewModel } from '../models/Review.js';
import { NotificationModel } from '../models/Notification.js';
import { AuditLogModel } from '../models/AuditLog.js';
import { AddressModel } from '../models/Address.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export interface ICustomer360Response {
  customer: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    role: string;
    status: string;
    isEmailVerified: boolean;
    avatarUrl?: string;
    createdAt: Date;
  };
  metrics: {
    totalBookings: number;
    activeBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    cancellationRate: number;
    totalSpend: number;
    totalRefunded: number;
    averageRatingGiven: number;
    supportTicketsCount: number;
    openTicketsCount: number;
    accountAgeDays: number;
  };
  addresses: any[];
  currentBooking: any | null;
  recentBookings: any[];
  payments: any[];
  refunds: any[];
  supportTickets: any[];
  reviews: any[];
  notifications: any[];
  auditLogs: any[];
}

export class Customer360Service {
  public static async getCustomer360(customerId: string): Promise<ICustomer360Response> {
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      const err: any = new Error('Invalid customer ID format.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const customerObjId = new mongoose.Types.ObjectId(customerId);

    // 1. Fetch User profile
    const user = await UserModel.findById(customerObjId)
      .select('firstName lastName email phone role status isEmailVerified avatarUrl createdAt')
      .lean();

    if (!user) {
      const err: any = new Error('Customer account not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    // 2. Concurrently fetch all associated operational records
    const [
      addresses,
      bookings,
      payments,
      refunds,
      supportTickets,
      reviews,
      notifications,
      auditLogs,
    ] = await Promise.all([
      AddressModel.find({ userId: customerObjId }).sort({ isDefault: -1, createdAt: -1 }).lean(),
      BookingModel.find({ customerId: customerObjId })
        .populate('serviceId', 'name basePrice durationMinutes')
        .populate('providerId', 'businessName rating city')
        .populate('addressId', 'street city state postalCode')
        .sort({ createdAt: -1 })
        .lean(),
      PaymentModel.find({ customerId: customerObjId })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
      RefundRequestModel.find({ customerId: customerObjId })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
      SupportTicketModel.find({ customerId: customerObjId })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
      ReviewModel.find({ customerId: customerObjId })
        .populate('serviceId', 'name')
        .populate('providerId', 'businessName')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
      NotificationModel.find({ userId: customerObjId })
        .sort({ createdAt: -1 })
        .limit(25)
        .lean(),
      AuditLogModel.find({
        $or: [
          { actorId: customerObjId },
          { resourceId: customerId },
        ],
      })
        .sort({ timestamp: -1 })
        .limit(25)
        .lean(),
    ]);

    // 3. Compute Real Authoritative Metrics
    const totalBookings = bookings.length;
    const completedBookings = bookings.filter((b) => b.status === 'COMPLETED').length;
    const cancelledBookings = bookings.filter((b) => b.status === 'CANCELLED').length;
    const activeBookings = bookings.filter((b) =>
      ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status)
    ).length;

    const cancellationRate = totalBookings > 0
      ? Math.round((cancelledBookings / totalBookings) * 1000) / 10
      : 0;

    const totalSpend = payments
      .filter((p) => p.status === 'PAID')
      .reduce((acc, curr) => acc + (curr.amount || 0), 0);

    const totalRefunded = refunds
      .filter((r) => r.status === 'PROCESSED' || r.status === 'APPROVED')
      .reduce((acc, curr) => acc + (curr.approvedAmount || curr.requestedAmount || 0), 0);

    const totalRatings = reviews.reduce((acc, curr) => acc + (curr.rating || 0), 0);
    const averageRatingGiven = reviews.length > 0
      ? Math.round((totalRatings / reviews.length) * 10) / 10
      : 0;

    const openTicketsCount = supportTickets.filter((t) =>
      ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_ON_CUSTOMER'].includes(t.status)
    ).length;

    const accountAgeDays = Math.max(
      1,
      Math.floor((Date.now() - new Date(user.createdAt).getTime()) / (1000 * 60 * 60 * 24))
    );

    // Current active booking (if any)
    const currentBooking = bookings.find((b) =>
      ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status)
    ) || null;

    return {
      customer: {
        id: (user as any)._id.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        isEmailVerified: !!user.isEmailVerified,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      metrics: {
        totalBookings,
        activeBookings,
        completedBookings,
        cancelledBookings,
        cancellationRate,
        totalSpend,
        totalRefunded,
        averageRatingGiven,
        supportTicketsCount: supportTickets.length,
        openTicketsCount,
        accountAgeDays,
      },
      addresses,
      currentBooking,
      recentBookings: bookings.slice(0, 10),
      payments,
      refunds,
      supportTickets,
      reviews,
      notifications,
      auditLogs,
    };
  }
}
