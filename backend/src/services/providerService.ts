import { ProviderModel } from '../models/Provider.js';
import { AvailabilityModel } from '../models/Availability.js';
import { BookingModel } from '../models/Booking.js';
import { ReviewModel } from '../models/Review.js';
import { KycDocumentModel, KycDocumentType } from '../models/KycDocument.js';
import { IUser } from '../models/User.js';
import { providerEligibilityService } from './providerEligibilityService.js';
import { realtimeService } from './realtimeService.js';
import { BOOKING_STATUS, PROVIDER_STATUS } from '../constants/status.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import mongoose from 'mongoose';

export class ProviderService {
  public static async getProviders(query: {
    serviceId?: string;
    city?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = query.page || 1;
    const limit = query.limit || 12;
    const skip = (page - 1) * limit;

    const filter: any = { approvalStatus: 'APPROVED' };

    if (query.serviceId && mongoose.Types.ObjectId.isValid(query.serviceId)) {
      filter.serviceIds = new mongoose.Types.ObjectId(query.serviceId);
    }

    if (query.city) {
      filter.city = { $regex: query.city, $options: 'i' };
    }

    if (query.search) {
      filter.$or = [
        { businessName: { $regex: query.search, $options: 'i' } },
        { bio: { $regex: query.search, $options: 'i' } },
      ];
    }

    const [providers, total] = await Promise.all([
      ProviderModel.find(filter)
        .populate('userId', 'firstName lastName avatarUrl email phone')
        .populate('serviceIds', 'name slug basePrice durationMinutes imageUrl')
        .sort({ rating: -1, reviewCount: -1 })
        .skip(skip)
        .limit(limit),
      ProviderModel.countDocuments(filter),
    ]);

    return {
      providers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public static async getProviderById(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      const err: any = new Error('Invalid provider identifier.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const provider = await ProviderModel.findById(id)
      .populate('userId', 'firstName lastName avatarUrl email phone')
      .populate('serviceIds', 'name slug basePrice durationMinutes imageUrl');

    if (!provider) {
      const err: any = new Error('Provider not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    const reviews = await ReviewModel.find({ providerId: provider._id, isVisible: true })
      .populate('customerId', 'firstName lastName avatarUrl')
      .populate('serviceId', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    return {
      provider,
      reviews,
    };
  }

  public static async getProviderAvailability(providerId: string, dateStr: string) {
    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      const err: any = new Error('Invalid provider ID.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    // Determine day of week for the given date (0 = Sunday, 1 = Monday ...)
    const dateObj = new Date(`${dateStr}T00:00:00.000Z`);
    if (isNaN(dateObj.getTime())) {
      const err: any = new Error('Invalid date format. Expected YYYY-MM-DD.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }
    const dayOfWeek = dateObj.getUTCDay();

    // Fetch availability configuration for that day
    const availability = await AvailabilityModel.findOne({
      providerId: new mongoose.Types.ObjectId(providerId),
      dayOfWeek,
      isActive: true,
    });

    // Default business hours 09:00 to 18:00 if not explicitly saved
    const startTime = availability ? availability.startTime : '09:00';
    const endTime = availability ? availability.endTime : '18:00';
    const slotDurationMinutes = availability ? availability.slotDurationMinutes : 60;

    // Parse start and end hours
    const [startH] = startTime.split(':').map(Number);
    const [endH] = endTime.split(':').map(Number);

    // Query active bookings for that provider on that date
    const bookedRecords = await BookingModel.find({
      providerId: new mongoose.Types.ObjectId(providerId),
      scheduledDate: dateStr,
      status: { $ne: BOOKING_STATUS.CANCELLED },
    }).select('scheduledTimeSlot');

    const bookedSlotsSet = new Set(bookedRecords.map((b) => b.scheduledTimeSlot));

    // Generate slots
    const slots: Array<{ timeSlot: string; isAvailable: boolean }> = [];
    for (let h = startH; h < endH; h++) {
      const slotStart = `${h.toString().padStart(2, '0')}:00`;
      const slotEnd = `${(h + 1).toString().padStart(2, '0')}:00`;
      const slotLabel = `${slotStart} - ${slotEnd}`;

      slots.push({
        timeSlot: slotLabel,
        isAvailable: !bookedSlotsSet.has(slotLabel),
      });
    }

    return {
      providerId,
      date: dateStr,
      dayOfWeek,
      slots,
    };
  }

  public static async updateAvailability(
    providerId: string,
    schedule: Array<{
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      slotDurationMinutes?: number;
      isActive?: boolean;
    }>
  ) {
    const ops = schedule.map((item) => ({
      updateOne: {
        filter: {
          providerId: new mongoose.Types.ObjectId(providerId),
          dayOfWeek: item.dayOfWeek,
        },
        update: {
          $set: {
            startTime: item.startTime,
            endTime: item.endTime,
            slotDurationMinutes: item.slotDurationMinutes || 60,
            isActive: item.isActive !== undefined ? item.isActive : true,
          },
        },
        upsert: true,
      },
    }));

    await AvailabilityModel.bulkWrite(ops);
    return { message: 'Working schedule updated successfully.' };
  }

  public static async updateProfile(providerId: string, data: any) {
    const provider = await ProviderModel.findByIdAndUpdate(providerId, data, { new: true });
    if (!provider) {
      const err: any = new Error('Provider record not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }
    return provider;
  }

  /**
   * Real-Time Geospatial Discovery: Queries nearest eligible service specialists
   * Combines MongoDB 2dsphere indexing with Centralized Eligibility Engine
   */
  public static async getNearbyProviders(params: {
    lat: number;
    lng: number;
    latitude?: number;
    longitude?: number;
    serviceId?: string;
    radiusKm?: number;
    limit?: number;
  }) {
    const lat = Number(params.lat ?? params.latitude);
    const lng = Number(params.lng ?? params.longitude);
    const radiusKm = Math.min(Math.max(Number(params.radiusKm) || 20, 1), 100);
    const limit = Math.min(Number(params.limit) || 15, 50);

    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      const err = new Error('Valid geographic coordinates (latitude [-90,90] and longitude [-180,180]) are required.') as Error & { statusCode?: number; code?: string };
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const queryFilter: any = {
      approvalStatus: PROVIDER_STATUS.APPROVED,
      isOnline: true,
      isSuspended: { $ne: true },
    };

    if (params.serviceId && mongoose.Types.ObjectId.isValid(params.serviceId)) {
      queryFilter.serviceIds = new mongoose.Types.ObjectId(params.serviceId);
    }

    let candidates: any[] = [];

    try {
      // 1. Primary: MongoDB 2dsphere nearSphere query
      queryFilter.location = {
        $nearSphere: {
          $geometry: {
            type: 'Point',
            coordinates: [lng, lat],
          },
          $maxDistance: radiusKm * 1000, // Convert to meters
        },
      };

      candidates = await ProviderModel.find(queryFilter)
        .populate('userId', 'firstName lastName avatarUrl phone email')
        .populate('serviceIds', 'name basePrice durationMinutes imageUrl slug')
        .limit(limit * 2);
    } catch (geoError) {
      // 2. Resilient Fallback: If 2dsphere index is warming or query encounters index exception, query approved providers and compute Haversine
      delete queryFilter.location;
      const allApproved = await ProviderModel.find(queryFilter)
        .populate('userId', 'firstName lastName avatarUrl phone email')
        .populate('serviceIds', 'name basePrice durationMinutes imageUrl slug')
        .limit(100);

      candidates = allApproved.filter((p: any) => {
        const coords = p.location?.coordinates;
        if (!coords || !Array.isArray(coords)) return false;
        const dist = providerEligibilityService.calculateDistanceKm([lng, lat], coords as [number, number]);
        return dist <= radiusKm;
      });
    }

    // 3. Centralized Eligibility Verification Pipeline
    const eligibleProviders: any[] = [];
    const customerLocation: [number, number] = [lng, lat];

    for (const p of candidates) {
      const evaluation = providerEligibilityService.evaluateEligibility(p, params.serviceId, customerLocation);

      if (evaluation.isEligible) {
        const coords = p.location?.coordinates || [77.5946, 12.9716];
        const distanceKm = evaluation.distanceKm ?? providerEligibilityService.calculateDistanceKm(customerLocation, coords);

        const userDoc = p.userId && typeof p.userId === 'object' && 'firstName' in p.userId ? (p.userId as unknown as IUser) : null;
        // Sanitize provider response: NEVER expose Aadhaar, PAN, internal address, or private documents!
        eligibleProviders.push({
          id: p._id.toString(),
          businessName: p.businessName,
          specialistName: userDoc ? `${userDoc.firstName || ''} ${userDoc.lastName || ''}`.trim() : p.businessName,
          avatarUrl: userDoc?.avatarUrl,
          bio: p.bio,
          rating: p.rating,
          reviewCount: p.reviewCount,
          experienceYears: p.experienceYears,
          serviceAreaRadiusKm: p.serviceAreaRadiusKm || 15,
          city: p.city,
          approximateDistanceKm: distanceKm,
          location: {
            type: 'Point',
            coordinates: coords,
          },
          isOnline: p.isOnline,
          services: (p.serviceIds || []).map((s: any) => ({
            id: s._id ? s._id.toString() : s.toString(),
            name: s.name || 'Doorstep Service',
            basePrice: s.basePrice || 499,
            durationMinutes: s.durationMinutes || 45,
            slug: s.slug,
          })),
          startingPrice: (p.serviceIds || []).reduce((min: number, s: any) => (s.basePrice && s.basePrice < min ? s.basePrice : min), 499),
          verificationBadges: p.verificationBadges || ['KYC_VERIFIED', 'IDENTITY_VERIFIED', 'ADMIN_APPROVED'],
        });
      }
    }

    // Sort ascending by calculated distance
    eligibleProviders.sort((a, b) => a.approximateDistanceKm - b.approximateDistanceKm);

    return {
      customerLocation: {
        latitude: lat,
        longitude: lng,
      },
      searchRadiusKm: radiusKm,
      totalEligibleFound: eligibleProviders.length,
      providers: eligibleProviders.slice(0, limit),
    };
  }

  /**
   * Provider Location Signal Update with Real-Time Broadcasting
   */
  public static async updateLocation(providerId: string, lng: number, lat: number) {
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      const err: any = new Error('Invalid coordinates for provider location signal.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const provider = await ProviderModel.findById(providerId);
    if (!provider) {
      const err: any = new Error('Provider account not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    provider.location = {
      type: 'Point',
      coordinates: [lng, lat],
    };
    provider.locationUpdatedAt = new Date();
    await provider.save();

    // Broadcast location update to active customers looking in this radius
    realtimeService.broadcastProviderEvent('provider:location_updated', {
      providerId: provider._id.toString(),
      businessName: provider.businessName,
      location: [lng, lat],
      rating: provider.rating,
      serviceIds: (provider.serviceIds || []).map((s: any) => s.toString()),
      isOnline: provider.isOnline,
      updatedAt: provider.locationUpdatedAt.toISOString(),
    });

    return {
      success: true,
      message: 'Provider location updated and broadcasted successfully.',
      location: provider.location,
      locationUpdatedAt: provider.locationUpdatedAt,
    };
  }

  /**
   * Provider Go-Online / Go-Offline Toggle Flow
   * When going online, enforces strict authorization, KYC checks, and profile completeness
   */
  public static async setOnlineStatus(
    providerId: string,
    isOnline: boolean,
    coords?: [number, number] // [lng, lat]
  ) {
    const provider = await ProviderModel.findById(providerId);
    if (!provider) {
      const err: any = new Error('Provider account not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    if (coords && Array.isArray(coords) && coords.length === 2) {
      provider.location = {
        type: 'Point',
        coordinates: coords,
      };
      provider.locationUpdatedAt = new Date();
    }

    if (isOnline) {
      // Validate full eligibility before going AVAILABLE
      const evaluation = providerEligibilityService.evaluateEligibility(provider);
      if (!evaluation.checks.adminApproved || !evaluation.checks.kycVerified || !evaluation.checks.profileComplete) {
        const err: any = new Error(`Cannot go online: ${evaluation.reasons.join(' ')}`);
        err.statusCode = 403;
        err.code = 'ELIGIBILITY_FAILED';
        err.details = evaluation;
        throw err;
      }

      provider.isOnline = true;
      provider.isAvailableToday = true;
      provider.locationUpdatedAt = new Date();
      await provider.save();

      realtimeService.broadcastProviderEvent('provider:available', {
        providerId: provider._id.toString(),
        businessName: provider.businessName,
        location: provider.location?.coordinates,
        rating: provider.rating,
        serviceIds: (provider.serviceIds || []).map((s: any) => s.toString()),
        isOnline: true,
        updatedAt: provider.locationUpdatedAt.toISOString(),
      });

      return {
        isOnline: true,
        message: 'Status set to AVAILABLE. You are now visible on the live customer discovery map.',
        provider,
      };
    } else {
      // Switching to OFFLINE
      provider.isOnline = false;
      await provider.save();

      realtimeService.broadcastProviderEvent('provider:offline', {
        providerId: provider._id.toString(),
        businessName: provider.businessName,
        isOnline: false,
        updatedAt: new Date().toISOString(),
      });

      return {
        isOnline: false,
        message: 'Status set to OFFLINE. Discovery visibility paused.',
        provider,
      };
    }
  }

  /**
   * KYC Overview & Document Audit Status for Provider
   */
  public static async getKycOverview(providerId: string) {
    const provider = await ProviderModel.findById(providerId).populate('userId', 'firstName lastName email phone');
    if (!provider) {
      const err: any = new Error('Provider not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    const documents = await KycDocumentModel.find({ providerId: provider._id }).sort({ createdAt: -1 });

    const requiredTypes: KycDocumentType[] = ['AADHAAR', 'PAN', 'TRADE_CERTIFICATE'];
    const uploadedTypes = new Set(documents.map((d) => d.documentType));
    const missingDocuments = requiredTypes.filter((t) => !uploadedTypes.has(t));

    return {
      providerId: provider._id.toString(),
      businessName: provider.businessName,
      approvalStatus: provider.approvalStatus,
      kycStatus: provider.kycStatus || 'UNDER_REVIEW',
      isOnline: provider.isOnline,
      verificationBadges: provider.verificationBadges || ['KYC_VERIFIED', 'IDENTITY_VERIFIED'],
      documents: documents.map((d) => ({
        id: d._id.toString(),
        documentType: d.documentType,
        documentNumberMasked: d.documentNumberMasked,
        originalFileName: d.originalFileName,
        fileSize: d.fileSize,
        status: d.status,
        rejectionReason: d.rejectionReason,
        createdAt: d.createdAt,
        verifiedAt: d.verifiedAt,
      })),
      missingDocuments,
      isFullyVerified: provider.kycStatus === 'VERIFIED' && provider.approvalStatus === 'APPROVED',
    };
  }
}
