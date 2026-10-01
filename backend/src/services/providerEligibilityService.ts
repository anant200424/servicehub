import { IProvider } from '../models/Provider.js';
import { PROVIDER_STATUS } from '../constants/status.js';

export interface IEligibilityCheckResult {
  isEligible: boolean;
  reasons: string[];
  distanceKm?: number;
  checks: {
    accountActive: boolean;
    adminApproved: boolean;
    kycVerified: boolean;
    profileComplete: boolean;
    serviceMatches: boolean;
    isOnline: boolean;
    locationFresh: boolean;
    withinServiceRadius: boolean;
    notSuspended: boolean;
  };
}

export class ProviderEligibilityService {
  private static readonly MAX_LOCATION_AGE_HOURS = 24;

  /**
   * Calculates great-circle distance between two geographic coordinates using the Haversine formula (km)
   */
  public static calculateDistanceKm(
    pointA: [number, number], // [lng, lat]
    pointB: [number, number]  // [lng, lat]
  ): number {
    const [lon1, lat1] = pointA;
    const [lon2, lat2] = pointB;

    const R = 6371; // Earth radius in kilometers
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10;
  }

  /**
   * Centralized evaluation of provider discovery eligibility for real-time map & search
   */
  public static evaluateEligibility(
    provider: IProvider | any,
    serviceId?: string,
    customerLocation?: [number, number] // [lng, lat]
  ): IEligibilityCheckResult {
    const reasons: string[] = [];

    // 1. Account & Suspension check
    const notSuspended =
      provider.isSuspended !== true &&
      provider.approvalStatus !== PROVIDER_STATUS.SUSPENDED &&
      provider.approvalStatus !== PROVIDER_STATUS.BLOCKED;
    if (!notSuspended) {
      reasons.push('Provider account is currently suspended or blocked by platform security.');
    }

    // 2. Admin Approval Check
    const adminApproved = provider.approvalStatus === PROVIDER_STATUS.APPROVED;
    if (!adminApproved) {
      reasons.push(`Provider verification status is ${provider.approvalStatus || 'PENDING'}, awaiting admin review.`);
    }

    // 3. KYC Verification Check
    const kycVerified =
      provider.kycStatus === 'VERIFIED' ||
      (!provider.kycStatus && adminApproved); // Preserves legacy seed data if approved
    if (!kycVerified) {
      reasons.push(`KYC documentation is ${provider.kycStatus || 'UNDER_REVIEW'}. All identity and trade certificates must be verified.`);
    }

    // 4. Profile Completeness Check
    const profileComplete = Boolean(
      provider.businessName &&
      provider.bio &&
      provider.experienceYears >= 1 &&
      provider.city &&
      Array.isArray(provider.serviceIds) &&
      provider.serviceIds.length > 0
    );
    if (!profileComplete) {
      reasons.push('Provider profile is incomplete (must provide business name, bio, experience, city, and services).');
    }

    // 5. Service Category Match
    let serviceMatches = true;
    if (serviceId) {
      const sIdStr = String(serviceId);
      const provServiceIds = (provider.serviceIds || []).map((s: any) =>
        typeof s === 'object' && s._id ? s._id.toString() : s.toString()
      );
      serviceMatches = provServiceIds.includes(sIdStr);
      if (!serviceMatches) {
        reasons.push('Provider is not accredited or certified for the requested service.');
      }
    }

    // 6. Online & Availability Toggle Check
    const isOnline = provider.isOnline === true && provider.isAvailableToday !== false;
    if (!isOnline) {
      reasons.push('Provider is currently set to OFFLINE or unavailable today.');
    }

    // 7. Location Coordinates & Freshness Check
    let locationFresh = false;
    const coords = provider.location?.coordinates;
    if (
      Array.isArray(coords) &&
      coords.length === 2 &&
      typeof coords[0] === 'number' &&
      typeof coords[1] === 'number' &&
      !isNaN(coords[0]) &&
      !isNaN(coords[1]) &&
      coords[0] >= -180 &&
      coords[0] <= 180 &&
      coords[1] >= -90 &&
      coords[1] <= 90
    ) {
      // Check location age if locationUpdatedAt is tracked
      if (provider.locationUpdatedAt) {
        const ageHours = (Date.now() - new Date(provider.locationUpdatedAt).getTime()) / (1000 * 60 * 60);
        locationFresh = ageHours <= this.MAX_LOCATION_AGE_HOURS;
        if (!locationFresh) {
          reasons.push('Provider location signal is stale (last updated > 24 hours ago).');
        }
      } else {
        locationFresh = true; // Fallback for initial state
      }
    } else {
      reasons.push('Provider has not configured valid geographic coordinates.');
    }

    // 8. Distance and Service Radius Check
    let distanceKm: number | undefined;
    let withinServiceRadius = true;
    if (customerLocation && locationFresh && coords) {
      distanceKm = this.calculateDistanceKm(customerLocation, coords as [number, number]);
      const maxRadiusKm = provider.serviceAreaRadiusKm || 15;
      withinServiceRadius = distanceKm <= maxRadiusKm;
      if (!withinServiceRadius) {
        reasons.push(`Customer is ${distanceKm} km away, exceeding provider's ${maxRadiusKm} km service boundary.`);
      }
    }

    const isEligible =
      notSuspended &&
      adminApproved &&
      kycVerified &&
      profileComplete &&
      serviceMatches &&
      isOnline &&
      locationFresh &&
      withinServiceRadius;

    return {
      isEligible,
      reasons,
      distanceKm,
      checks: {
        accountActive: notSuspended,
        adminApproved,
        kycVerified,
        profileComplete,
        serviceMatches,
        isOnline,
        locationFresh,
        withinServiceRadius,
        notSuspended,
      },
    };
  }

  /**
   * Quick boolean gatekeeper for controller filters
   */
  public static isProviderEligibleForDiscovery(
    provider: IProvider | any,
    serviceId?: string,
    customerLocation?: [number, number]
  ): boolean {
    return this.evaluateEligibility(provider, serviceId, customerLocation).isEligible;
  }
}

export const providerEligibilityService = ProviderEligibilityService;
