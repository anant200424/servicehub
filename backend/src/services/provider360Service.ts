import mongoose from 'mongoose';
import { ProviderModel } from '../models/Provider.js';
import { ProviderServiceModel } from '../models/ProviderService.js';
import { BookingModel } from '../models/Booking.js';
import { ReviewModel } from '../models/Review.js';
import { OperationalAlertModel } from '../models/OperationalAlert.js';
import { SupportTicketModel } from '../models/SupportTicket.js';
import { AuditLogModel } from '../models/AuditLog.js';
import { ProviderPerformanceService } from './providerPerformanceService.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export interface IProvider360Response {
  provider: {
    id: string;
    businessName: string;
    bio?: string;
    city: string;
    serviceAreaRadiusKm: number;
    experienceYears: number;
    approvalStatus: string;
    kycStatus: string;
    rating: number;
    reviewCount: number;
    isOnline: boolean;
    isAvailableToday: boolean;
    locationUpdatedAt?: Date;
    user: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      phone?: string;
      avatarUrl?: string;
    };
    createdAt: Date;
  };
  performance: any;
  workload: {
    status: 'IDLE' | 'MODERATE' | 'HEAVY';
    activeBookingsCount: number;
    upcomingBookingsCount: number;
  };
  financials: {
    grossBookingsValue: number;
    netSpecialistEarnings: number; // 85%
    platformCommission: number;    // 15%
    completedJobsCount: number;
  };
  services: any[];
  activeBookings: any[];
  recentBookings: any[];
  reviews: any[];
  alerts: any[];
  complaints: any[];
  auditLogs: any[];
}

export class Provider360Service {
  public static async getProvider360(providerId: string): Promise<IProvider360Response> {
    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      const err: any = new Error('Invalid provider ID format.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const providerObjId = new mongoose.Types.ObjectId(providerId);

    // 1. Fetch Provider Profile
    const provider = await ProviderModel.findById(providerObjId)
      .populate('userId', 'firstName lastName email phone avatarUrl status')
      .lean();

    if (!provider) {
      const err: any = new Error('Provider record not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    // 2. Concurrently fetch associated services, bookings, alerts, reviews, tickets, audits
    const [
      servicesOfferings,
      bookings,
      reviews,
      alerts,
      complaints,
      auditLogs,
      performanceDetails,
    ] = await Promise.all([
      ProviderServiceModel.find({ providerId: providerObjId, isActive: true })
        .populate('serviceId', 'name basePrice durationMinutes categoryId')
        .lean(),
      BookingModel.find({ providerId: providerObjId })
        .populate('serviceId', 'name basePrice')
        .populate('customerId', 'firstName lastName email phone')
        .populate('addressId', 'street city state postalCode')
        .sort({ createdAt: -1 })
        .lean(),
      ReviewModel.find({ providerId: providerObjId })
        .populate('customerId', 'firstName lastName')
        .populate('serviceId', 'name')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
      OperationalAlertModel.find({
        $or: [
          { providerId: providerObjId },
          { entityId: providerId },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
      SupportTicketModel.find({
        $or: [
          { providerId: providerObjId },
          { 'activity.actorId': providerObjId },
        ],
      })
        .populate('customerId', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
      AuditLogModel.find({
        $or: [
          { actorId: (provider.userId as any)?._id },
          { resourceId: providerId },
        ],
      })
        .sort({ timestamp: -1 })
        .limit(20)
        .lean(),
      ProviderPerformanceService.getProviderPerformanceDetail(providerId).catch(() => null),
    ]);

    // 3. Workload Evaluation
    const activeBookings = bookings.filter((b) =>
      ['ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status)
    );
    const upcomingBookings = bookings.filter((b) => b.status === 'PENDING');
    const completedBookings = bookings.filter((b) => b.status === 'COMPLETED');

    const activeCount = activeBookings.length;
    let workloadStatus: 'IDLE' | 'MODERATE' | 'HEAVY' = 'IDLE';
    if (activeCount >= 3) workloadStatus = 'HEAVY';
    else if (activeCount >= 1) workloadStatus = 'MODERATE';

    // 4. Financial Calculations (85% net specialist payout, 15% platform fee)
    const grossBookingsValue = completedBookings.reduce(
      (acc, curr) => acc + (curr.totalAmount || 0),
      0
    );
    const netSpecialistEarnings = Math.round(grossBookingsValue * 0.85);
    const platformCommission = grossBookingsValue - netSpecialistEarnings;

    const userObj = provider.userId as any;

    return {
      provider: {
        id: (provider as any)._id.toString(),
        businessName: provider.businessName,
        bio: provider.bio,
        city: provider.city || 'Metro',
        serviceAreaRadiusKm: provider.serviceAreaRadiusKm || 25,
        experienceYears: provider.experienceYears || 1,
        approvalStatus: provider.approvalStatus,
        kycStatus: provider.kycStatus || 'NOT_SUBMITTED',
        rating: provider.rating || 5.0,
        reviewCount: provider.reviewCount || 0,
        isOnline: !!provider.isOnline,
        isAvailableToday: provider.isAvailableToday !== false,
        locationUpdatedAt: provider.locationUpdatedAt,
        user: {
          id: userObj?._id ? userObj._id.toString() : '',
          firstName: userObj?.firstName || '',
          lastName: userObj?.lastName || '',
          email: userObj?.email || '',
          phone: userObj?.phone || '',
          avatarUrl: userObj?.avatarUrl,
        },
        createdAt: provider.createdAt,
      },
      performance: performanceDetails,
      workload: {
        status: workloadStatus,
        activeBookingsCount: activeCount,
        upcomingBookingsCount: upcomingBookings.length,
      },
      financials: {
        grossBookingsValue,
        netSpecialistEarnings,
        platformCommission,
        completedJobsCount: completedBookings.length,
      },
      services: servicesOfferings,
      activeBookings,
      recentBookings: bookings.slice(0, 15),
      reviews,
      alerts,
      complaints,
      auditLogs,
    };
  }
}
