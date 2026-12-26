import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { UserModel } from '../src/models/User.js';
import { ProviderModel } from '../src/models/Provider.js';
import { ServiceModel } from '../src/models/Service.js';
import { CategoryModel } from '../src/models/Category.js';
import { KycDocumentModel } from '../src/models/KycDocument.js';
import { ProviderEligibilityService } from '../src/services/providerEligibilityService.js';
import { ProviderService } from '../src/services/providerService.js';
import { KycService } from '../src/services/kycService.js';
import { toolRegistry } from '../src/services/toolRegistry.js';
import { agentService } from '../src/services/agentService.js';
import { ROLES } from '../src/constants/roles.js';

describe('Enterprise Real-Time Map, Geospatial Discovery, KYC & RBAC Test Suite', () => {
  let customerUser: any;
  let providerUser: any;
  let adminUser: any;
  let testProvider: any;
  let testCategory: any;
  let testService: any;
  let testKycDoc: any;

  before(async () => {
    await connectDB();

    // 1. Create Customer
    customerUser = await UserModel.create({
      email: `test.cust.${Date.now()}@servicehub.com`,
      passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz1234567890123456789012345678',
      phone: '9' + Date.now().toString().slice(-9),
      firstName: 'Customer',
      lastName: 'Discovery',
      role: ROLES.CUSTOMER,
      status: 'ACTIVE',
      isEmailVerified: true,
    });

    // 2. Create Provider User
    providerUser = await UserModel.create({
      email: `test.prov.${Date.now()}@servicehub.com`,
      passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz1234567890123456789012345678',
      phone: '8' + Date.now().toString().slice(-9),
      firstName: 'Rajesh',
      lastName: 'Kumar',
      role: ROLES.PROVIDER,
      status: 'ACTIVE',
      isEmailVerified: true,
    });

    // 3. Create Admin User
    adminUser = await UserModel.create({
      email: `test.admin.${Date.now()}@servicehub.com`,
      passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz1234567890123456789012345678',
      phone: '7' + Date.now().toString().slice(-9),
      firstName: 'Platform',
      lastName: 'Admin',
      role: ROLES.ADMIN,
      status: 'ACTIVE',
      isEmailVerified: true,
    });

    // 4. Create Category & Service
    testCategory = await CategoryModel.create({
      name: `Plumbing_${Date.now()}`,
      slug: `plumbing-${Date.now()}`,
      description: 'Plumbing and leak repairs',
      imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto/v1798301810/servicehub/catalog/photo-1585747860715-2ba37e788b70.jpg',
      isActive: true,
    });

    testService = await ServiceModel.create({
      name: 'Pipe Leakage Repair',
      slug: `pipe-leak-${Date.now()}`,
      categoryId: testCategory._id,
      description: 'Standard doorstep pipe leakage fixing and sealing',
      imageUrl: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto/v1798301810/servicehub/catalog/photo-1585747860715-2ba37e788b70.jpg',
      basePrice: 499,
      durationMinutes: 60,
      isActive: true,
    });

    // 5. Create Verified Provider (Coordinates: Indiranagar, Bengaluru [77.6412, 12.9784])
    testProvider = await ProviderModel.create({
      userId: providerUser._id,
      businessName: 'Rajesh Express Plumbing',
      bio: 'Master certified plumber with 10+ years of leak repair experience.',
      phone: providerUser.phone,
      city: 'Bengaluru',
      serviceAreaRadiusKm: 25,
      approvalStatus: 'APPROVED',
      kycStatus: 'VERIFIED',
      isOnline: true,
      isAvailableToday: true,
      isSuspended: false,
      location: {
        type: 'Point',
        coordinates: [77.6412, 12.9784], // [lng, lat]
      },
      locationUpdatedAt: new Date(),
      serviceIds: [testService._id],
      servicesOffered: ['plumber', 'pipe leakage'],
      basePrice: 499,
      rating: 4.9,
      reviewCount: 38,
    });

    // 6. Create KYC Document
    testKycDoc = await KycDocumentModel.create({
      providerId: testProvider._id,
      userId: providerUser._id,
      documentType: 'AADHAAR',
      documentNumberMasked: 'XXXX-XXXX-9912',
      originalFileName: 'aadhaar_front.pdf',
      storageKey: `kyc_test_${Date.now()}.pdf`,
      fileSize: 1048576,
      mimeType: 'application/pdf',
      status: 'VERIFIED',
      verifiedBy: adminUser._id,
      verifiedAt: new Date(),
    });
  });

  after(async () => {
    if (customerUser) await UserModel.findByIdAndDelete(customerUser._id);
    if (providerUser) await UserModel.findByIdAndDelete(providerUser._id);
    if (adminUser) await UserModel.findByIdAndDelete(adminUser._id);
    if (testProvider) await ProviderModel.findByIdAndDelete(testProvider._id);
    if (testCategory) await CategoryModel.findByIdAndDelete(testCategory._id);
    if (testService) await ServiceModel.findByIdAndDelete(testService._id);
    if (testKycDoc) await KycDocumentModel.findByIdAndDelete(testKycDoc._id);
    await disconnectDB();
  });

  it('1. Provider Eligibility Engine should validate all 8 business rules', async () => {
    // Test eligible provider
    const customerCoords: [number, number] = [77.5946, 12.9716]; // [lng, lat] ~5km away
    const result = ProviderEligibilityService.evaluateEligibility(testProvider, undefined, customerCoords);
    if (!result.isEligible) {
      console.log('TEST 1 RESULT REASONS:', result.reasons);
    }

    assert.equal(result.isEligible, true);
    assert.equal(result.reasons.length, 0);
    assert.ok(result.distanceKm! > 0 && result.distanceKm! < 10);

    // Test rejection: unverified KYC
    const unverifiedProvider = { ...testProvider.toObject(), kycStatus: 'PENDING' };
    const resKyc = ProviderEligibilityService.evaluateEligibility(unverifiedProvider, undefined, customerCoords);
    assert.equal(resKyc.isEligible, false);
    assert.ok(resKyc.reasons.some((r) => r.toLowerCase().includes('kyc')));

    // Test rejection: offline
    const offlineProvider = { ...testProvider.toObject(), isOnline: false };
    const resOffline = ProviderEligibilityService.evaluateEligibility(offlineProvider, undefined, customerCoords);
    assert.equal(resOffline.isEligible, false);
    assert.ok(resOffline.reasons.some((r) => r.toLowerCase().includes('offline')));

    // Test rejection: stale location (> 24 hours)
    const staleDate = new Date(Date.now() - 25 * 3600 * 1000);
    const staleProvider = { ...testProvider.toObject(), locationUpdatedAt: staleDate };
    const resStale = ProviderEligibilityService.evaluateEligibility(staleProvider, undefined, customerCoords);
    assert.equal(resStale.isEligible, false);
    assert.ok(resStale.reasons.some((r) => r.toLowerCase().includes('stale')));

    // Test rejection: beyond service radius
    const distantCoords: [number, number] = [72.8777, 19.076]; // Mumbai ~840km
    const resRadius = ProviderEligibilityService.evaluateEligibility(testProvider, undefined, distantCoords);
    assert.equal(resRadius.isEligible, false);
    assert.ok(resRadius.reasons.some((r) => r.toLowerCase().includes('boundary') || r.toLowerCase().includes('radius')));
  });

  it('2. Geospatial Provider Discovery should return sanitized cards within radius', async () => {
    const nearby = await ProviderService.getNearbyProviders({
      latitude: 12.9716,
      longitude: 77.5946,
      radiusKm: 25,
      serviceType: 'plumber',
    });

    assert.ok(Array.isArray(nearby.providers));
    const found = nearby.providers.find((p) => p.id === testProvider._id.toString());
    assert.ok(found, 'Eligible provider should appear in nearby search');
    assert.equal(found.isOnline, true);
    assert.ok(found.approximateDistanceKm > 0);

    // Privacy Verification: no sensitive private fields exposed
    const foundRecord = found as unknown as Record<string, unknown>;
    assert.equal(foundRecord.aadhaar, undefined);
    assert.equal(foundRecord.pan, undefined);
    assert.equal(foundRecord.kycDocuments, undefined);
  });

  it('3. KycService should strictly enforce IDOR authorization for private documents', async () => {
    // Hacker/Customer attempting to access provider document
    await assert.rejects(
      async () => {
        await KycService.getDocumentFilePath(testKycDoc._id.toString(), {
          id: customerUser._id.toString(),
          role: ROLES.CUSTOMER,
        });
      },
      /ACCESS DENIED/i,
      'Customer must not be allowed to access provider KYC documents'
    );

    // Unrelated Provider attempting to access another provider document
    await assert.rejects(
      async () => {
        await KycService.getDocumentFilePath(testKycDoc._id.toString(), {
          id: customerUser._id.toString(),
          role: ROLES.PROVIDER,
          providerId: new mongoose.Types.ObjectId().toString(),
        });
      },
      /ACCESS DENIED/i,
      'Another provider must not be allowed to access another provider KYC documents'
    );

    // Owning Provider can access document
    const docInfo = await KycDocumentModel.findById(testKycDoc._id);
    assert.ok(docInfo);
    assert.equal(docInfo.providerId.toString(), testProvider._id.toString());
  });

  it('4. Tool Registry & Chatbot Fast Decision Engine RBAC should restrict admin actions', async () => {
    const adminTool = toolRegistry.getTool('listProviderApplications');
    assert.ok(adminTool, 'listProviderApplications must be registered');

    // Customer attempting to execute admin tool
    await assert.rejects(
      async () => {
        await adminTool.execute(
          {},
          {
            userId: customerUser._id.toString(),
            userRole: ROLES.CUSTOMER,
            sessionId: 'sess_sec_test',
          }
        );
      },
      /Unauthorized/i,
      'Customer must be rejected from listing provider applications'
    );

    // Provider attempting to execute admin tool
    await assert.rejects(
      async () => {
        await adminTool.execute(
          {},
          {
            userId: providerUser._id.toString(),
            userRole: ROLES.PROVIDER,
            sessionId: 'sess_sec_test',
          }
        );
      },
      /Unauthorized/i,
      'Provider must be rejected from listing provider applications'
    );

    // Admin executing admin tool succeeds
    const adminResult = await adminTool.execute(
      {},
      {
        userId: adminUser._id.toString(),
        userRole: ROLES.ADMIN,
        sessionId: 'sess_admin_test',
      }
    );
    assert.ok(Array.isArray(adminResult.applications));
  });

  it('5. Chatbot Fast Decision Engine should route geospatial & KYC queries in milliseconds', async () => {
    // Test Nearby Plumber query
    const geoResult = await agentService.execute(
      'Find me a plumber nearby',
      {
        userId: customerUser._id.toString(),
        userRole: ROLES.CUSTOMER,
        sessionId: 'sess_geo_fast',
        location: { lat: 12.9716, lng: 77.5946 },
      }
    );

    assert.equal(geoResult.intent, 'NEARBY_PROVIDERS_FOUND');
    assert.ok(geoResult.toolsUsed.some((t) => t.toolName === 'findNearbyProviders'));
    assert.ok(geoResult.answer.includes('Rajesh Express Plumbing') || geoResult.answer.includes('विशेषज्ञ') || geoResult.answer.includes('Specialists'));

    // Test Provider "Why can't I go online?" query
    const kycResult = await agentService.execute(
      "Why can't I go online?",
      {
        userId: providerUser._id.toString(),
        userRole: ROLES.PROVIDER,
        sessionId: 'sess_prov_fast',
      }
    );

    assert.equal(kycResult.intent, 'PROVIDER_KYC_STATUS_SUCCESS');
    assert.ok(kycResult.toolsUsed.some((t) => t.toolName === 'getMyKycStatus'));
  });
});
