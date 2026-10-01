import { UserModel } from '../models/User.js';
import { ProviderModel } from '../models/Provider.js';
import { BookingModel } from '../models/Booking.js';
import { PaymentModel } from '../models/Payment.js';
import { NotificationService } from './notificationService.js';
import { AuditService } from './auditService.js';
import { PROVIDER_STATUS, ProviderStatus, USER_STATUS, UserStatus } from '../constants/status.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import mongoose from 'mongoose';

export class AdminService {
  public static async getPlatformStats() {
    // 100% Real Aggregation from MongoDB
    const [
      totalBookings,
      activeBookings,
      completedBookings,
      cancelledBookings,
      totalUsers,
      activeProviders,
      pendingProviders,
      revenueResult,
    ] = await Promise.all([
      BookingModel.countDocuments(),
      BookingModel.countDocuments({
        status: { $in: ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'] },
      }),
      BookingModel.countDocuments({ status: 'COMPLETED' }),
      BookingModel.countDocuments({ status: 'CANCELLED' }),
      UserModel.countDocuments(),
      ProviderModel.countDocuments({ approvalStatus: PROVIDER_STATUS.APPROVED }),
      ProviderModel.countDocuments({ approvalStatus: PROVIDER_STATUS.PENDING }),
      PaymentModel.aggregate([
        { $match: { status: 'PAID' } },
        { $group: { _id: null, totalRevenue: { $sum: '$amount' } } },
      ]),
    ]);

    const grossRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Recent 5 bookings
    const recentBookings = await BookingModel.find()
      .populate('serviceId', 'name')
      .populate({
        path: 'providerId',
        select: 'businessName',
      })
      .populate('customerId', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(5);

    return {
      totalBookings,
      activeBookings,
      completedBookings,
      cancelledBookings,
      totalUsers,
      activeProviders,
      pendingProviders,
      grossRevenue,
      recentBookings,
    };
  }

  public static async getUsers(query: { page?: number; limit?: number; role?: string; search?: string }) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (query.role) {
      filter.role = query.role;
    }
    if (query.search) {
      filter.$or = [
        { email: { $regex: query.search, $options: 'i' } },
        { firstName: { $regex: query.search, $options: 'i' } },
        { lastName: { $regex: query.search, $options: 'i' } },
        { phone: { $regex: query.search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      UserModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      UserModel.countDocuments(filter),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public static async updateUserStatus(userId: string, status: UserStatus, adminUserId: string) {
    const user = await UserModel.findByIdAndUpdate(userId, { status }, { new: true });
    if (!user) {
      const err: any = new Error('User not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    await AuditService.log({
      actorId: adminUserId,
      action: 'USER_STATUS_UPDATED',
      resourceType: 'USER',
      resourceId: user._id.toString(),
      details: { newStatus: status },
    });

    return user;
  }

  public static async updateProviderApproval(
    providerId: string,
    status: ProviderStatus,
    adminUserId: string,
    reason?: string
  ) {
    const provider = await ProviderModel.findByIdAndUpdate(
      providerId,
      { approvalStatus: status },
      { new: true }
    );

    if (!provider) {
      const err: any = new Error('Provider record not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    let message = `Your ServiceHub provider account status is now ${status}.`;
    if (status === 'APPROVED') {
      message = 'Congratulations! Your ServiceHub provider account has been approved. You are now active and visible to customers.';
    } else if (status === 'BLOCKED') {
      message = `Your provider account has been BLOCKED due to compliance or quality issues. ${reason || 'Contact partner support for resolution.'}`;
    } else if (status === 'SUSPENDED') {
      message = `Your provider account has been temporarily suspended. ${reason || 'Please contact ServiceHub partner operations.'}`;
    } else if (status === 'REJECTED') {
      message = `Your provider registration was not approved. ${reason || 'Please review your credentials and contact support.'}`;
    }

    await NotificationService.send(
      provider.userId.toString(),
      `Account Status: ${status}`,
      message,
      'ACCOUNT_APPROVAL'
    );

    await AuditService.log({
      actorId: adminUserId,
      action: 'PROVIDER_APPROVAL_CHANGED',
      resourceType: 'PROVIDER',
      resourceId: provider._id.toString(),
      details: { status, reason },
    });

    return provider;
  }

  public static async updateProviderDetails(
    providerId: string,
    updateData: {
      businessName?: string;
      city?: string;
      serviceAreaRadiusKm?: number;
      experienceYears?: number;
      bio?: string;
      approvalStatus?: ProviderStatus;
    },
    adminUserId: string
  ) {
    const provider = await ProviderModel.findByIdAndUpdate(
      providerId,
      { $set: updateData },
      { new: true }
    );

    if (!provider) {
      const err: any = new Error('Provider record not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    await AuditService.log({
      actorId: adminUserId,
      action: 'PROVIDER_UPDATED_BY_ADMIN',
      resourceType: 'PROVIDER',
      resourceId: provider._id.toString(),
      details: updateData,
    });

    return provider;
  }
}
