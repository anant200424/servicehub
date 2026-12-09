import mongoose from 'mongoose';
import { BookingModel, IBooking } from '../models/Booking.js';
import { ProviderModel, IProvider } from '../models/Provider.js';
import { ProviderServiceModel } from '../models/ProviderService.js';
import { AddressModel } from '../models/Address.js';
import { BookingStatusHistoryModel } from '../models/BookingStatusHistory.js';
import { AuditService } from './auditService.js';
import { NotificationService } from './notificationService.js';
import { ProviderEligibilityService } from './providerEligibilityService.js';
import { ProviderPerformanceService } from './providerPerformanceService.js';
import { BOOKING_STATUS } from '../constants/status.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export interface IMatchCandidate {
  providerId: string;
  businessName: string;
  city: string;
  rating: number;
  reviewCount: number;
  experienceYears: number;
  distanceKm: number;
  activeWorkload: number;
  performanceScore: number;
  performanceStatus: string;
  matchScore: number; // 0 - 100
  factors: {
    distanceScore: number;
    workloadScore: number;
    performanceScore: number;
    ratingScore: number;
  };
  reasons: string[];
  isAvailableSlot: boolean;
}

export class ProviderMatchingService {
  /**
   * Deterministically finds and ranks the best eligible specialists for a booking
   */
  public static async rankProvidersForBooking(bookingId: string): Promise<{
    booking: any;
    candidates: IMatchCandidate[];
    totalEligible: number;
  }> {
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      const err: any = new Error('Invalid booking ID format.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const booking = await BookingModel.findById(bookingId)
      .populate('serviceId', 'name basePrice categoryId')
      .populate('providerId', 'businessName rating city')
      .populate('customerId', 'firstName lastName email')
      .populate('addressId')
      .lean();

    if (!booking) {
      const err: any = new Error('Booking not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    const serviceId = (booking.serviceId as any)?._id?.toString() || booking.serviceId?.toString();
    const customerAddress = booking.addressId as any;
    const customerLocation = customerAddress?.location?.coordinates as [number, number] | undefined;

    // 1. Find all providers offering this service
    const offerings = await ProviderServiceModel.find({
      serviceId: new mongoose.Types.ObjectId(serviceId),
      isActive: true,
    }).lean();

    const providerIds = offerings.map((o) => o.providerId);

    // 2. Fetch all candidate providers
    const providers = await ProviderModel.find({
      _id: { $in: providerIds },
      approvalStatus: 'APPROVED',
      isSuspended: { $ne: true },
    })
      .populate('userId', 'firstName lastName email phone')
      .lean();

    // 3. Concurrently fetch active workloads and conflicting slots
    const [activeBookingsAll, conflictingBookingsAll] = await Promise.all([
      BookingModel.find({
        providerId: { $in: providerIds },
        status: { $in: ['ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'] },
      }).lean(),
      BookingModel.find({
        providerId: { $in: providerIds },
        scheduledDate: booking.scheduledDate,
        scheduledTimeSlot: booking.scheduledTimeSlot,
        status: { $ne: BOOKING_STATUS.CANCELLED },
        _id: { $ne: booking._id },
      }).lean(),
    ]);

    const activeWorkloadMap = new Map<string, number>();
    for (const b of activeBookingsAll) {
      const pId = b.providerId.toString();
      activeWorkloadMap.set(pId, (activeWorkloadMap.get(pId) || 0) + 1);
    }

    const conflictingProviderSet = new Set<string>();
    for (const b of conflictingBookingsAll) {
      conflictingProviderSet.add(b.providerId.toString());
    }

    // 4. Rank each candidate deterministically
    const candidates: IMatchCandidate[] = [];

    for (const prov of providers) {
      const pId = prov._id.toString();
      const isAvailableSlot = !conflictingProviderSet.has(pId);

      // Distance calculation
      let distanceKm = 10.0; // fallback standard city radius
      if (
        customerLocation &&
        Array.isArray(prov.location?.coordinates) &&
        prov.location.coordinates.length === 2
      ) {
        distanceKm = ProviderEligibilityService.calculateDistanceKm(
          customerLocation,
          prov.location.coordinates as [number, number]
        );
      }

      const activeWorkload = activeWorkloadMap.get(pId) || 0;

      // Real Performance evaluation
      let perfScore = 75;
      let perfStatus = 'LIMITED_HISTORY';
      try {
        const perf = await ProviderPerformanceService.getProviderPerformanceDetail(pId);
        if (perf && typeof (perf as any).score?.score === 'number') {
          perfScore = (perf as any).score.score;
          perfStatus = (perf as any).score.status;
        }
      } catch {
        perfScore = 70;
      }

      // Scoring Breakdown (Total 100):
      // - Distance Score (30 pts): 0 km = 30 pts; 25 km = 0 pts
      const maxRadius = prov.serviceAreaRadiusKm || 25;
      const distanceFactor = Math.max(0, 1 - distanceKm / maxRadius);
      const distanceScore = Math.round(distanceFactor * 30);

      // - Workload Score (25 pts): 0 jobs = 25 pts; 1 job = 18 pts; 2 jobs = 10 pts; >=3 jobs = 0 pts
      let workloadScore = 25;
      if (activeWorkload === 1) workloadScore = 18;
      else if (activeWorkload === 2) workloadScore = 10;
      else if (activeWorkload >= 3) workloadScore = 0;

      // - Performance Score (35 pts): (perfScore / 100) * 35
      const performancePoints = Math.round((perfScore / 100) * 35);

      // - Rating Score (10 pts): (rating / 5) * 10
      const rating = prov.rating || 5.0;
      const ratingScore = Math.round((rating / 5) * 10);

      // Slot availability penalty: if conflicting appointment in slot, reduce match score drastically
      let totalMatch = distanceScore + workloadScore + performancePoints + ratingScore;
      if (!isAvailableSlot) {
        totalMatch = Math.round(totalMatch * 0.3); // Severe penalty for time conflict
      }

      const reasons: string[] = [];
      if (distanceKm <= 5) reasons.push(`Proximity: Only ${distanceKm} km from service location`);
      else reasons.push(`Within coverage boundary (${distanceKm} km)`);

      if (activeWorkload === 0) reasons.push('Immediate availability: 0 active field bookings');
      else reasons.push(`Current dispatch load: ${activeWorkload} active jobs`);

      if (perfScore >= 80) reasons.push(`High reliability score: ${perfScore}/100`);
      if (rating >= 4.7) reasons.push(`Exceptional customer rating: ★${rating.toFixed(1)}`);
      if (!isAvailableSlot) reasons.push('Schedule conflict detected for this appointment slot');

      candidates.push({
        providerId: pId,
        businessName: prov.businessName,
        city: prov.city || 'Metro',
        rating,
        reviewCount: prov.reviewCount || 0,
        experienceYears: prov.experienceYears || 1,
        distanceKm,
        activeWorkload,
        performanceScore: perfScore,
        performanceStatus: perfStatus,
        matchScore: Math.min(100, Math.max(0, totalMatch)),
        factors: {
          distanceScore,
          workloadScore,
          performanceScore: performancePoints,
          ratingScore,
        },
        reasons,
        isAvailableSlot,
      });
    }

    // Sort by match score descending (highest match first)
    candidates.sort((a, b) => b.matchScore - a.matchScore);

    return {
      booking: {
        id: booking._id.toString(),
        bookingNumber: booking.bookingNumber,
        scheduledDate: booking.scheduledDate,
        scheduledTimeSlot: booking.scheduledTimeSlot,
        status: booking.status,
        service: booking.serviceId,
        currentProvider: booking.providerId,
        customer: booking.customerId,
        totalAmount: booking.totalAmount,
      },
      candidates,
      totalEligible: candidates.length,
    };
  }

  /**
   * Reassigns booking to a new provider with full audit and notification trail
   */
  public static async reassignBooking(params: {
    bookingId: string;
    newProviderId: string;
    adminUserId: string;
    reason: string;
    ip?: string;
    userAgent?: string;
  }): Promise<IBooking> {
    const { bookingId, newProviderId, adminUserId, reason, ip, userAgent } = params;

    if (!mongoose.Types.ObjectId.isValid(bookingId) || !mongoose.Types.ObjectId.isValid(newProviderId)) {
      const err: any = new Error('Invalid ID format provided.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const booking = await BookingModel.findById(bookingId);
    if (!booking) {
      const err: any = new Error('Booking not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    if (booking.status === BOOKING_STATUS.COMPLETED || booking.status === BOOKING_STATUS.CANCELLED) {
      const err: any = new Error(`Cannot reassign a booking in ${booking.status} state.`);
      err.statusCode = 400;
      err.code = ERROR_CODES.INVALID_STATE_TRANSITION;
      throw err;
    }

    const newProvider = await ProviderModel.findById(newProviderId);
    if (!newProvider || newProvider.approvalStatus !== 'APPROVED') {
      const err: any = new Error('Selected provider is not approved or active.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const previousProviderId = booking.providerId.toString();

    // 1. Update Booking
    booking.providerId = newProvider._id;
    await booking.save();

    // 2. Record Status / Reassignment History
    await BookingStatusHistoryModel.create({
      bookingId: booking._id,
      fromStatus: booking.status,
      toStatus: booking.status,
      changedBy: new mongoose.Types.ObjectId(adminUserId),
      notes: `Operational reassignment: ${reason || 'Operator manual dispatch'}`,
    });

    // 3. Immutable Security Audit Log
    await AuditService.log({
      actorId: adminUserId,
      actorRole: 'ADMIN',
      action: 'BOOKING_REASSIGNED',
      resourceType: 'BOOKING',
      resourceId: booking._id.toString(),
      result: 'SUCCESS',
      ipAddress: ip,
      userAgent,
      details: {
        bookingNumber: booking.bookingNumber,
        previousProviderId,
        newProviderId: newProvider._id.toString(),
        newProviderName: newProvider.businessName,
        reason,
      },
    });

    // 4. Send Notifications to Customer and Both Providers
    const customerUserId = booking.customerId.toString();
    const newProvUserId = newProvider.userId?.toString();

    await NotificationService.send(
      customerUserId,
      'Specialist Reassigned',
      `Your booking #${booking.bookingNumber} has been reassigned to ${newProvider.businessName}. Arrival slot remains unchanged.`,
      'BOOKING_UPDATE',
      { bookingId: booking._id.toString() }
    );

    if (newProvUserId) {
      await NotificationService.send(
        newProvUserId,
        'New Job Assigned',
        `You have been assigned booking #${booking.bookingNumber} scheduled for ${booking.scheduledDate} (${booking.scheduledTimeSlot}).`,
        'BOOKING_UPDATE',
        { bookingId: booking._id.toString() }
      );
    }

    return booking;
  }
}
