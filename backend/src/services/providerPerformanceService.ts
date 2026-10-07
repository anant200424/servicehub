import mongoose from 'mongoose';
import { ProviderModel, IProvider } from '../models/Provider.js';
import { BookingModel } from '../models/Booking.js';
import { ReviewModel } from '../models/Review.js';
import { OperationalAlertModel } from '../models/OperationalAlert.js';
import { SupportTicketModel } from '../models/SupportTicket.js';
import {
  PERFORMANCE_SCORE_STATUS,
  PERFORMANCE_THRESHOLDS,
  PERFORMANCE_WEIGHTS,
  PerformanceScoreStatus,
  PerformanceTimeframe,
} from '../constants/performance.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export interface PerformanceFilterParams {
  search?: string;
  city?: string;
  approvalStatus?: string;
  scoreStatus?: string;
  needsAttentionOnly?: boolean;
  minRating?: number;
  timeframe?: PerformanceTimeframe | string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ExplainableScoreBreakdown {
  score: number;
  status: PerformanceScoreStatus;
  statusLabel: string;
  isLowVolume: boolean;
  formula: string;
  components: {
    customerRating: { score: number; max: number; label: string; value: number };
    completionRate: { score: number; max: number; label: string; value: number };
    acceptanceRate: { score: number; max: number; label: string; value: number };
    slaCompliance: { score: number; max: number; label: string; value: number };
    cancellationRetention: { score: number; max: number; label: string; value: number };
    complaintsDeduction: { score: number; max: number; label: string; value: number };
  };
  positiveFactors: string[];
  riskFactors: string[];
}

export interface ProviderPerformanceProfile {
  providerId: string;
  businessName: string;
  specialistName?: string;
  city: string;
  rating: number;
  reviewCount: number;
  experienceYears: number;
  approvalStatus: string;
  kycStatus: string;
  isSuspended: boolean;
  reliability: {
    totalBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    cancelledByProvider: number;
    activeBookings: number;
    acceptanceRate: number; // percentage
    completionRate: number; // percentage
    cancellationRate: number; // percentage
  };
  quality: {
    averageRating: number;
    totalReviews: number;
    complaintCount: number;
  };
  sla: {
    slaBreaches: number;
    slaCompliance: number; // percentage
  };
  score: ExplainableScoreBreakdown;
  needsAttention: boolean;
  attentionReasons: string[];
}

export class ProviderPerformanceService {
  /**
   * Helper: Resolves start date cutoff from timeframe parameter
   */
  private static getTimeframeCutoff(timeframe?: string): Date | null {
    if (!timeframe || timeframe === 'ALL') return null;
    const now = Date.now();
    if (timeframe === '7_DAYS' || timeframe === '7d') {
      return new Date(now - 7 * 86400 * 1000);
    }
    if (timeframe === '30_DAYS' || timeframe === '30d' || timeframe === '1_MONTH') {
      return new Date(now - 30 * 86400 * 1000);
    }
    if (timeframe === '90_DAYS' || timeframe === '90d' || timeframe === '3_MONTHS') {
      return new Date(now - 90 * 86400 * 1000);
    }
    return null;
  }

  /**
   * Pure deterministic calculation of explainable score and factors
   */
  public static computeExplainableScore(data: {
    rating: number;
    totalBookings: number;
    completedBookings: number;
    cancelledByProvider: number;
    acceptedBookings: number;
    slaBreaches: number;
    complaintCount: number;
  }): ExplainableScoreBreakdown {
    const {
      rating,
      totalBookings,
      completedBookings,
      cancelledByProvider,
      acceptedBookings,
      slaBreaches,
      complaintCount,
    } = data;

    // 1. Low-volume provider protection
    const isLowVolume = completedBookings < PERFORMANCE_THRESHOLDS.MIN_COMPLETED_FOR_SCORE;

    // Rates calculation
    const acceptanceRate =
      totalBookings > 0
        ? Math.min(100, Math.max(0, Math.round((acceptedBookings / totalBookings) * 100)))
        : 100;

    const totalResolved = completedBookings + cancelledByProvider;
    const completionRate =
      totalResolved > 0
        ? Math.min(100, Math.max(0, Math.round((completedBookings / totalResolved) * 100)))
        : totalBookings > 0
        ? 100
        : 0;

    const cancellationRate =
      totalBookings > 0
        ? Math.min(100, Math.max(0, Math.round((cancelledByProvider / totalBookings) * 100)))
        : 0;

    const slaCompliance =
      totalBookings > 0
        ? Math.max(0, Math.round(((totalBookings - slaBreaches) / totalBookings) * 100))
        : 100;

    // Weighted Score Components
    const ratingComponent = Math.round(((rating || 5.0) / 5.0) * PERFORMANCE_WEIGHTS.RATING_MAX_PTS);
    const completionComponent = Math.round((completionRate / 100) * PERFORMANCE_WEIGHTS.COMPLETION_MAX_PTS);
    const acceptanceComponent = Math.round((acceptanceRate / 100) * PERFORMANCE_WEIGHTS.ACCEPTANCE_MAX_PTS);
    const slaComponent = Math.round((slaCompliance / 100) * PERFORMANCE_WEIGHTS.SLA_MAX_PTS);

    const cancellationRetentionComponent = Math.round(
      Math.max(0, 100 - cancellationRate * 2) * (PERFORMANCE_WEIGHTS.CANCELLATION_RETENTION_MAX_PTS / 100)
    );

    const complaintsDeduction = Math.min(
      PERFORMANCE_WEIGHTS.MAX_COMPLAINT_PENALTY,
      complaintCount * PERFORMANCE_WEIGHTS.COMPLAINT_PENALTY_PER_ITEM
    );

    const rawTotal =
      ratingComponent +
      completionComponent +
      acceptanceComponent +
      slaComponent +
      cancellationRetentionComponent -
      complaintsDeduction;

    const finalScore = Math.min(100, Math.max(0, rawTotal));

    // Status assignment
    let status: PerformanceScoreStatus = PERFORMANCE_SCORE_STATUS.GOOD;
    let statusLabel = 'Good Standing';

    if (isLowVolume) {
      status = PERFORMANCE_SCORE_STATUS.INSUFFICIENT_DATA;
      statusLabel = 'Limited History';
    } else if (finalScore >= PERFORMANCE_THRESHOLDS.EXCELLENT_MIN_SCORE) {
      status = PERFORMANCE_SCORE_STATUS.EXCELLENT;
      statusLabel = 'Top Performer';
    } else if (finalScore >= PERFORMANCE_THRESHOLDS.GOOD_MIN_SCORE) {
      status = PERFORMANCE_SCORE_STATUS.GOOD;
      statusLabel = 'Reliable Partner';
    } else if (finalScore >= PERFORMANCE_THRESHOLDS.AVERAGE_MIN_SCORE) {
      status = PERFORMANCE_SCORE_STATUS.AVERAGE;
      statusLabel = 'Moderate';
    } else {
      status = PERFORMANCE_SCORE_STATUS.NEEDS_ATTENTION;
      statusLabel = 'Needs Attention';
    }

    // Transparent factors
    const positiveFactors: string[] = [];
    const riskFactors: string[] = [];

    if (rating >= 4.5) {
      positiveFactors.push(`High customer rating (${rating.toFixed(1)} ★)`);
    } else if (rating < PERFORMANCE_THRESHOLDS.MIN_ACCEPTABLE_RATING && !isLowVolume) {
      riskFactors.push(`Below benchmark rating (${rating.toFixed(1)} ★ < 3.8 ★)`);
    }

    if (completionRate >= 90) {
      positiveFactors.push(`Strong job completion rate (${completionRate}%)`);
    } else if (completionRate < PERFORMANCE_THRESHOLDS.MIN_ACCEPTABLE_COMPLETION_RATE && !isLowVolume) {
      riskFactors.push(`Sub-optimal completion rate (${completionRate}%)`);
    }

    if (acceptanceRate >= 90) {
      positiveFactors.push(`Prompt booking acceptance (${acceptanceRate}%)`);
    }

    if (slaCompliance >= 95) {
      positiveFactors.push(`Exceptional SLA adherence (${slaCompliance}%)`);
    } else if (slaCompliance < PERFORMANCE_THRESHOLDS.MIN_ACCEPTABLE_SLA_COMPLIANCE) {
      riskFactors.push(`SLA breaches recorded (${slaBreaches} incidents, ${slaCompliance}% compliance)`);
    }

    if (cancellationRate > PERFORMANCE_THRESHOLDS.MAX_ACCEPTABLE_CANCELLATION_RATE) {
      riskFactors.push(`Elevated provider cancellation rate (${cancellationRate}%)`);
    }

    if (complaintCount > 0) {
      riskFactors.push(`${complaintCount} service quality/dispute complaint(s) logged`);
    }

    if (isLowVolume) {
      riskFactors.push(
        `Limited history: Only ${completedBookings} completed booking(s). Minimum 3 required for consolidated scoring.`
      );
    }

    return {
      score: isLowVolume ? 0 : finalScore,
      status,
      statusLabel,
      isLowVolume,
      formula:
        'Score = Rating(25) + Completion(25) + Acceptance(20) + SLA(20) + CancellationRetention(10) - Complaints(max 15)',
      components: {
        customerRating: { score: ratingComponent, max: PERFORMANCE_WEIGHTS.RATING_MAX_PTS, label: 'Customer Rating', value: rating },
        completionRate: { score: completionComponent, max: PERFORMANCE_WEIGHTS.COMPLETION_MAX_PTS, label: 'Completion Rate', value: completionRate },
        acceptanceRate: { score: acceptanceComponent, max: PERFORMANCE_WEIGHTS.ACCEPTANCE_MAX_PTS, label: 'Acceptance Rate', value: acceptanceRate },
        slaCompliance: { score: slaComponent, max: PERFORMANCE_WEIGHTS.SLA_MAX_PTS, label: 'SLA Adherence', value: slaCompliance },
        cancellationRetention: { score: cancellationRetentionComponent, max: PERFORMANCE_WEIGHTS.CANCELLATION_RETENTION_MAX_PTS, label: 'Low Cancellation', value: cancellationRate },
        complaintsDeduction: { score: complaintsDeduction, max: PERFORMANCE_WEIGHTS.MAX_COMPLAINT_PENALTY, label: 'Complaints Penalty', value: complaintCount },
      },
      positiveFactors,
      riskFactors,
    };
  }

  /**
   * 1. Overview KPIs across all providers
   */
  public static async getPerformanceOverview(timeframe?: string) {
    const cutoff = this.getTimeframeCutoff(timeframe);
    const bookingMatch: any = cutoff ? { createdAt: { $gte: cutoff } } : {};

    const [totalActiveProviders, totalSuspendedProviders, providersWithRatings, bookingAgg, alertsCount, ticketsCount] =
      await Promise.all([
        ProviderModel.countDocuments({ approvalStatus: 'APPROVED', isSuspended: false }),
        ProviderModel.countDocuments({ isSuspended: true }),
        ProviderModel.aggregate([
          { $match: { approvalStatus: 'APPROVED' } },
          { $group: { _id: null, avgRating: { $avg: '$rating' }, totalReviews: { $sum: '$reviewCount' } } },
        ]),
        BookingModel.aggregate([
          { $match: bookingMatch },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              completed: { $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] } },
              cancelled: { $sum: { $cond: [{ $eq: ['$status', 'CANCELLED'] }, 1, 0] } },
              accepted: {
                $sum: {
                  $cond: [
                    { $in: ['$status', ['ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED']] },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ]),
        OperationalAlertModel.countDocuments(
          cutoff ? { providerId: { $exists: true }, createdAt: { $gte: cutoff } } : { providerId: { $exists: true } }
        ),
        SupportTicketModel.countDocuments({
          category: { $in: ['SERVICE_QUALITY', 'PROVIDER', 'CANCELLATION'] },
          ...(cutoff ? { createdAt: { $gte: cutoff } } : {}),
        }),
      ]);

    const bStats = bookingAgg.length > 0 ? bookingAgg[0] : { total: 0, completed: 0, cancelled: 0, accepted: 0 };
    const avgRating = providersWithRatings.length > 0 ? Math.round(providersWithRatings[0].avgRating * 10) / 10 : 5.0;
    const totalReviews = providersWithRatings.length > 0 ? providersWithRatings[0].totalReviews : 0;

    const avgAcceptanceRate = bStats.total > 0 ? Math.round((bStats.accepted / bStats.total) * 100) : 100;
    const avgCompletionRate = bStats.total > 0 ? Math.round((bStats.completed / bStats.total) * 100) : 100;
    const avgCancellationRate = bStats.total > 0 ? Math.round((bStats.cancelled / bStats.total) * 100) : 0;
    const avgSlaCompliance = bStats.total > 0 ? Math.max(0, Math.round(((bStats.total - alertsCount) / bStats.total) * 100)) : 100;

    // Real distribution of review stars
    const ratingDistAgg = await ReviewModel.aggregate([
      ...(cutoff ? [{ $match: { createdAt: { $gte: cutoff } } }] : []),
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]);

    const starCounts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    ratingDistAgg.forEach((r: any) => {
      const star = Math.round(r._id);
      if (starCounts[star] !== undefined) {
        starCounts[star] += r.count;
      }
    });

    // Identify count of providers currently needing attention
    const attentionList = await this.getNeedsAttentionProviders(100);

    return {
      totalActiveProviders,
      totalSuspendedProviders,
      totalBookings: bStats.total,
      completedBookings: bStats.completed,
      cancelledBookings: bStats.cancelled,
      averageRating: avgRating,
      totalReviews,
      averageAcceptanceRate: avgAcceptanceRate,
      averageCompletionRate: avgCompletionRate,
      averageCancellationRate: avgCancellationRate,
      averageSlaCompliance: avgSlaCompliance,
      needsAttentionCount: attentionList.length,
      ratingDistribution: starCounts,
      operationalAlertsCount: alertsCount,
      qualityComplaintsCount: ticketsCount,
    };
  }

  /**
   * 2. Paginated & Filterable Provider Performance Table
   */
  public static async getProviderPerformanceList(params: PerformanceFilterParams) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 10));
    const skip = (page - 1) * limit;

    const providerFilter: any = {};
    if (params.city) {
      providerFilter.city = { $regex: params.city, $options: 'i' };
    }
    if (params.approvalStatus && params.approvalStatus !== 'ALL') {
      providerFilter.approvalStatus = params.approvalStatus;
    }
    if (params.minRating && params.minRating > 0) {
      providerFilter.rating = { $gte: Number(params.minRating) };
    }
    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      providerFilter.$or = [
        { businessName: { $regex: q, $options: 'i' } },
        { city: { $regex: q, $options: 'i' } },
      ];
    }

    const cutoff = this.getTimeframeCutoff(params.timeframe);

    // Fetch providers matching basic attributes
    const [providers, totalMatchingProviders] = await Promise.all([
      ProviderModel.find(providerFilter)
        .populate('userId', 'firstName lastName email phone avatarUrl')
        .sort({ rating: -1, reviewCount: -1 })
        .lean(),
      ProviderModel.countDocuments(providerFilter),
    ]);

    if (providers.length === 0) {
      return {
        items: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      };
    }

    const providerIds = providers.map((p) => p._id);

    // Batch aggregate bookings for these providers (Zero N+1)
    const bookingMatch: any = { providerId: { $in: providerIds } };
    if (cutoff) bookingMatch.createdAt = { $gte: cutoff };

    const [bookingStatsAgg, alertsAgg, ticketsAgg] = await Promise.all([
      BookingModel.aggregate([
        { $match: bookingMatch },
        {
          $group: {
            _id: '$providerId',
            total: { $sum: 1 },
            completed: { $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] } },
            cancelled: { $sum: { $cond: [{ $eq: ['$status', 'CANCELLED'] }, 1, 0] } },
            active: {
              $sum: {
                $cond: [{ $in: ['$status', ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS']] }, 1, 0],
              },
            },
            accepted: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED']] },
                  1,
                  0,
                ],
              },
            },
            cancelledByProvider: {
              $sum: {
                $cond: [
                  { $and: [{ $eq: ['$status', 'CANCELLED'] }, { $ne: ['$cancelledBy', null] }] },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
      OperationalAlertModel.aggregate([
        {
          $match: {
            providerId: { $in: providerIds },
            ...(cutoff ? { createdAt: { $gte: cutoff } } : {}),
          },
        },
        { $group: { _id: '$providerId', breaches: { $sum: 1 } } },
      ]),
      SupportTicketModel.aggregate([
        {
          $match: {
            providerId: { $in: providerIds },
            category: { $in: ['SERVICE_QUALITY', 'PROVIDER', 'CANCELLATION'] },
            ...(cutoff ? { createdAt: { $gte: cutoff } } : {}),
          },
        },
        { $group: { _id: '$providerId', complaints: { $sum: 1 } } },
      ]),
    ]);

    const bookingStatsMap = new Map<string, any>();
    bookingStatsAgg.forEach((b: any) => bookingStatsMap.set(String(b._id), b));

    const alertsMap = new Map<string, number>();
    alertsAgg.forEach((a: any) => alertsMap.set(String(a._id), a.breaches));

    const ticketsMap = new Map<string, number>();
    ticketsAgg.forEach((t: any) => ticketsMap.set(String(t._id), t.complaints));

    // Construct unified performance profiles
    let profiles: ProviderPerformanceProfile[] = providers.map((p) => {
      const b = bookingStatsMap.get(String(p._id)) || {
        total: 0,
        completed: 0,
        cancelled: 0,
        active: 0,
        accepted: 0,
        cancelledByProvider: 0,
      };

      const slaBreaches = alertsMap.get(String(p._id)) || 0;
      const complaintCount = ticketsMap.get(String(p._id)) || 0;

      const userDoc = p.userId as any;
      const specialistName = userDoc ? `${userDoc.firstName || ''} ${userDoc.lastName || ''}`.trim() : undefined;

      const score = this.computeExplainableScore({
        rating: p.rating || 5.0,
        totalBookings: b.total,
        completedBookings: b.completed,
        cancelledByProvider: b.cancelledByProvider,
        acceptedBookings: b.accepted,
        slaBreaches,
        complaintCount,
      });

      const totalResolved = b.completed + b.cancelledByProvider;
      const completionRate =
        totalResolved > 0
          ? Math.round((b.completed / totalResolved) * 100)
          : b.total > 0
          ? 100
          : 0;

      const cancellationRate =
        b.total > 0 ? Math.round((b.cancelledByProvider / b.total) * 100) : 0;

      const acceptanceRate =
        b.total > 0 ? Math.round((b.accepted / b.total) * 100) : 100;

      const slaCompliance =
        b.total > 0 ? Math.max(0, Math.round(((b.total - slaBreaches) / b.total) * 100)) : 100;

      // Needs Attention evaluation
      const attentionReasons: string[] = [];
      if (p.isSuspended) {
        attentionReasons.push('Provider account currently suspended');
      }
      if (cancellationRate >= PERFORMANCE_THRESHOLDS.MAX_ACCEPTABLE_CANCELLATION_RATE && b.total >= 3) {
        attentionReasons.push(`High cancellation rate (${cancellationRate}% >= 15%)`);
      }
      if (p.rating < PERFORMANCE_THRESHOLDS.MIN_ACCEPTABLE_RATING && p.reviewCount >= 2) {
        attentionReasons.push(`Sub-benchmark customer rating (${p.rating} ★)`);
      }
      if (slaCompliance < PERFORMANCE_THRESHOLDS.MIN_ACCEPTABLE_SLA_COMPLIANCE && b.total >= 2) {
        attentionReasons.push(`Low SLA adherence (${slaCompliance}%)`);
      }
      if (complaintCount >= 2) {
        attentionReasons.push(`${complaintCount} active service quality complaints`);
      }
      if (completionRate < PERFORMANCE_THRESHOLDS.MIN_ACCEPTABLE_COMPLETION_RATE && b.total >= 3) {
        attentionReasons.push(`Low job completion (${completionRate}%)`);
      }

      const needsAttention = attentionReasons.length > 0 || score.status === PERFORMANCE_SCORE_STATUS.NEEDS_ATTENTION;

      return {
        providerId: String(p._id),
        businessName: p.businessName,
        specialistName,
        city: p.city,
        rating: p.rating || 5.0,
        reviewCount: p.reviewCount || 0,
        experienceYears: p.experienceYears || 2,
        approvalStatus: p.approvalStatus,
        kycStatus: p.kycStatus || 'UNDER_REVIEW',
        isSuspended: Boolean(p.isSuspended),
        reliability: {
          totalBookings: b.total,
          completedBookings: b.completed,
          cancelledBookings: b.cancelled,
          cancelledByProvider: b.cancelledByProvider,
          activeBookings: b.active,
          acceptanceRate,
          completionRate,
          cancellationRate,
        },
        quality: {
          averageRating: p.rating || 5.0,
          totalReviews: p.reviewCount || 0,
          complaintCount,
        },
        sla: {
          slaBreaches,
          slaCompliance,
        },
        score,
        needsAttention,
        attentionReasons,
      };
    });

    // In-memory filter for computed properties (scoreStatus, needsAttentionOnly)
    if (params.scoreStatus && params.scoreStatus !== 'ALL') {
      profiles = profiles.filter((p) => p.score.status === params.scoreStatus);
    }
    if (params.needsAttentionOnly) {
      profiles = profiles.filter((p) => p.needsAttention);
    }

    // Dynamic sorting
    if (params.sortBy) {
      const order = params.sortOrder === 'asc' ? 1 : -1;
      profiles.sort((a, b) => {
        if (params.sortBy === 'rating') return (a.rating - b.rating) * order;
        if (params.sortBy === 'score') return (a.score.score - b.score.score) * order;
        if (params.sortBy === 'completionRate')
          return (a.reliability.completionRate - b.reliability.completionRate) * order;
        if (params.sortBy === 'cancellationRate')
          return (a.reliability.cancellationRate - b.reliability.cancellationRate) * order;
        if (params.sortBy === 'slaCompliance')
          return (a.sla.slaCompliance - b.sla.slaCompliance) * order;
        if (params.sortBy === 'completedBookings')
          return (a.reliability.completedBookings - b.reliability.completedBookings) * order;
        if (params.sortBy === 'complaints')
          return (a.quality.complaintCount - b.quality.complaintCount) * order;
        return 0;
      });
    }

    const total = profiles.length;
    const paginatedItems = profiles.slice(skip, skip + limit);

    return {
      items: paginatedItems,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * 3. Comprehensive Deep-Dive Performance Detail for a Single Provider
   */
  public static async getProviderPerformanceDetail(providerId: string, timeframe?: string) {
    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      const err: any = new Error('Invalid provider identifier.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const provider = await ProviderModel.findById(providerId)
      .populate('userId', 'firstName lastName email phone avatarUrl')
      .populate('serviceIds', 'name slug basePrice durationMinutes')
      .lean();

    if (!provider) {
      const err: any = new Error('Provider account not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    const cutoff = this.getTimeframeCutoff(timeframe);
    const bookingMatch: any = { providerId: provider._id };
    if (cutoff) bookingMatch.createdAt = { $gte: cutoff };

    const [
      bookingsAgg,
      recentReviews,
      recentAlerts,
      recentTickets,
      ratingDistAgg,
      earningsAgg,
    ] = await Promise.all([
      BookingModel.aggregate([
        { $match: bookingMatch },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            completed: { $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] } },
            cancelled: { $sum: { $cond: [{ $eq: ['$status', 'CANCELLED'] }, 1, 0] } },
            active: {
              $sum: {
                $cond: [{ $in: ['$status', ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS']] }, 1, 0],
              },
            },
            accepted: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED']] },
                  1,
                  0,
                ],
              },
            },
            cancelledByProvider: {
              $sum: {
                $cond: [
                  { $and: [{ $eq: ['$status', 'CANCELLED'] }, { $ne: ['$cancelledBy', null] }] },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
      ReviewModel.find({ providerId: provider._id, isVisible: true })
        .populate('customerId', 'firstName lastName avatarUrl')
        .populate('serviceId', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      OperationalAlertModel.find({ providerId: provider._id })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      SupportTicketModel.find({
        providerId: provider._id,
        category: { $in: ['SERVICE_QUALITY', 'PROVIDER', 'CANCELLATION'] },
      })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      ReviewModel.aggregate([
        { $match: { providerId: provider._id, isVisible: true } },
        { $group: { _id: '$rating', count: { $sum: 1 } } },
      ]),
      BookingModel.aggregate([
        { $match: { providerId: provider._id, status: 'COMPLETED' } },
        { $group: { _id: null, gross: { $sum: '$totalAmount' } } },
      ]),
    ]);

    const bStats = bookingsAgg.length > 0 ? bookingsAgg[0] : {
      total: 0,
      completed: 0,
      cancelled: 0,
      active: 0,
      accepted: 0,
      cancelledByProvider: 0,
    };

    const slaBreaches = recentAlerts.length;
    const complaintCount = recentTickets.length;

    const score = this.computeExplainableScore({
      rating: provider.rating || 5.0,
      totalBookings: bStats.total,
      completedBookings: bStats.completed,
      cancelledByProvider: bStats.cancelledByProvider,
      acceptedBookings: bStats.accepted,
      slaBreaches,
      complaintCount,
    });

    const totalResolved = bStats.completed + bStats.cancelledByProvider;
    const completionRate =
      totalResolved > 0
        ? Math.round((bStats.completed / totalResolved) * 100)
        : bStats.total > 0
        ? 100
        : 0;

    const cancellationRate =
      bStats.total > 0 ? Math.round((bStats.cancelledByProvider / bStats.total) * 100) : 0;

    const acceptanceRate =
      bStats.total > 0 ? Math.round((bStats.accepted / bStats.total) * 100) : 100;

    const slaCompliance =
      bStats.total > 0 ? Math.max(0, Math.round(((bStats.total - slaBreaches) / bStats.total) * 100)) : 100;

    const ratingDistribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    ratingDistAgg.forEach((r: any) => {
      const star = Math.round(r._id);
      if (ratingDistribution[star] !== undefined) {
        ratingDistribution[star] += r.count;
      }
    });

    const grossEarnings = earningsAgg.length > 0 ? earningsAgg[0].gross : 0;
    const netEarnings = Math.round(grossEarnings * 0.9);

    const userDoc = provider.userId as any;
    const specialistName = userDoc ? `${userDoc.firstName || ''} ${userDoc.lastName || ''}`.trim() : provider.businessName;

    // Needs Attention evaluation
      const attentionReasons: string[] = [];
      if (provider.isSuspended) {
        attentionReasons.push('Provider account currently suspended');
      }
      if (cancellationRate >= PERFORMANCE_THRESHOLDS.MAX_ACCEPTABLE_CANCELLATION_RATE && bStats.total >= 3) {
        attentionReasons.push(`High cancellation rate (${cancellationRate}% >= 15%)`);
      }
      if (provider.rating < PERFORMANCE_THRESHOLDS.MIN_ACCEPTABLE_RATING && provider.reviewCount >= 2) {
        attentionReasons.push(`Sub-benchmark customer rating (${provider.rating} ★)`);
      }
      if (slaCompliance < PERFORMANCE_THRESHOLDS.MIN_ACCEPTABLE_SLA_COMPLIANCE && bStats.total >= 2) {
        attentionReasons.push(`Low SLA adherence (${slaCompliance}%)`);
      }
      if (complaintCount >= 2) {
        attentionReasons.push(`${complaintCount} active service quality complaints`);
      }
      if (completionRate < PERFORMANCE_THRESHOLDS.MIN_ACCEPTABLE_COMPLETION_RATE && bStats.total >= 3) {
        attentionReasons.push(`Low job completion (${completionRate}%)`);
      }

      const needsAttention = attentionReasons.length > 0 || score.status === PERFORMANCE_SCORE_STATUS.NEEDS_ATTENTION;

      return {
      provider: {
        id: String(provider._id),
        businessName: provider.businessName,
        specialistName,
        email: userDoc?.email,
        phone: userDoc?.phone,
        avatarUrl: userDoc?.avatarUrl,
        city: provider.city,
        experienceYears: provider.experienceYears,
        bio: provider.bio,
        approvalStatus: provider.approvalStatus,
        kycStatus: provider.kycStatus,
        isSuspended: provider.isSuspended,
        services: provider.serviceIds || [],
      },
      reliability: {
        totalBookings: bStats.total,
        completedBookings: bStats.completed,
        cancelledBookings: bStats.cancelled,
        cancelledByProvider: bStats.cancelledByProvider,
        activeBookings: bStats.active,
        acceptanceRate,
        completionRate,
        cancellationRate,
      },
      quality: {
        rating: provider.rating || 5.0,
        reviewCount: provider.reviewCount || 0,
        ratingDistribution,
        complaintCount,
      },
      sla: {
        slaBreaches,
        slaCompliance,
      },
      earnings: {
        gross: grossEarnings,
        net: netEarnings,
      },
      score,
      needsAttention,
      attentionReasons,
      recentReviews: recentReviews.map((r: any) => ({
        id: String(r._id),
        rating: r.rating,
        comment: r.comment,
        customerName: r.customerId ? `${r.customerId.firstName || ''} ${r.customerId.lastName || ''}`.trim() : 'Verified Customer',
        serviceName: r.serviceId?.name || 'Home Service',
        createdAt: r.createdAt,
      })),
      recentAlerts: recentAlerts.map((a: any) => ({
        id: String(a._id),
        type: a.type,
        severity: a.severity,
        status: a.status,
        title: a.title,
        triggeredAt: a.triggeredAt || a.createdAt,
      })),
      recentTickets: recentTickets.map((t: any) => ({
        id: String(t._id),
        ticketNumber: t.ticketNumber,
        subject: t.subject,
        priority: t.priority,
        status: t.status,
        createdAt: t.createdAt,
      })),
    };
  }

  /**
   * 4. Platform Performance Trends Over Time (Weekly Aggregation)
   */
  public static async getPerformanceTrends(timeframe?: string) {
    const cutoff = this.getTimeframeCutoff(timeframe) || new Date(Date.now() - 30 * 86400 * 1000);

    const [weeklyBookings, weeklyReviews, weeklyAlerts] = await Promise.all([
      BookingModel.aggregate([
        { $match: { createdAt: { $gte: cutoff } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              week: { $week: '$createdAt' },
            },
            total: { $sum: 1 },
            completed: { $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] } },
            cancelled: { $sum: { $cond: [{ $eq: ['$status', 'CANCELLED'] }, 1, 0] } },
            date: { $min: '$createdAt' },
          },
        },
        { $sort: { '_id.year': 1, '_id.week': 1 } },
      ]),
      ReviewModel.aggregate([
        { $match: { createdAt: { $gte: cutoff } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              week: { $week: '$createdAt' },
            },
            avgRating: { $avg: '$rating' },
            reviewCount: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.week': 1 } },
      ]),
      OperationalAlertModel.aggregate([
        { $match: { createdAt: { $gte: cutoff }, providerId: { $exists: true } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              week: { $week: '$createdAt' },
            },
            breaches: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.week': 1 } },
      ]),
    ]);

    const reviewMap = new Map<string, any>();
    weeklyReviews.forEach((r: any) => {
      reviewMap.set(`${r._id.year}-${r._id.week}`, r);
    });

    const alertMap = new Map<string, any>();
    weeklyAlerts.forEach((a: any) => {
      alertMap.set(`${a._id.year}-${a._id.week}`, a.breaches);
    });

    const dataPoints = weeklyBookings.map((wb: any) => {
      const key = `${wb._id.year}-${wb._id.week}`;
      const rev = reviewMap.get(key) || { avgRating: 5.0, reviewCount: 0 };
      const breaches = alertMap.get(key) || 0;

      const completionRate = wb.total > 0 ? Math.round((wb.completed / wb.total) * 100) : 100;
      const slaCompliance = wb.total > 0 ? Math.max(0, Math.round(((wb.total - breaches) / wb.total) * 100)) : 100;

      const d = new Date(wb.date);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      return {
        label,
        totalBookings: wb.total,
        completedBookings: wb.completed,
        cancelledBookings: wb.cancelled,
        completionRate,
        averageRating: Math.round(rev.avgRating * 10) / 10,
        reviewCount: rev.reviewCount,
        slaBreaches: breaches,
        slaCompliance,
      };
    });

    return {
      timeframe: timeframe || '30_DAYS',
      points: dataPoints,
    };
  }

  /**
   * 5. Top Providers Needing Operational Attention
   */
  public static async getNeedsAttentionProviders(limit = 10) {
    const res = await this.getProviderPerformanceList({
      needsAttentionOnly: true,
      limit,
      page: 1,
    });
    return res.items;
  }

  /**
   * 6. Provider Self-Performance Scoped Query
   */
  public static async getMyPerformance(userId: string, timeframe?: string) {
    const provider = await ProviderModel.findOne({ userId });
    if (!provider) {
      const err: any = new Error('No associated service provider account found for this user.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    return this.getProviderPerformanceDetail(String(provider._id), timeframe);
  }
}
