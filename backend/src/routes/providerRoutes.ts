import { Router } from 'express';
import multer from 'multer';
import { ProviderController } from '../controllers/providerController.js';
import { ProviderPerformanceController } from '../controllers/providerPerformanceController.js';
import { authenticate } from '../middlewares/auth.js';
import { requirePermission } from '../middlewares/rbac.js';
import { validate, validateObjectIdParam } from '../middlewares/validate.js';
import { streamLimiter } from '../middlewares/rateLimiter.js';
import { PERMISSIONS } from '../constants/roles.js';
import {
  updateProviderProfileSchema,
  updateAvailabilitySchema,
} from '../schemas/providerSchema.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

export const providerRouter = Router();

// 1. Real-Time Discovery & Streaming (Must precede parameterized /:id routes)
providerRouter.get('/nearby', ProviderController.getNearbyProviders);
providerRouter.get('/realtime/stream', streamLimiter, ProviderController.subscribeRealtimeStream);

// 2. Provider Live Location & Availability Status Toggles
providerRouter.post('/location', authenticate, ProviderController.updateLocation);
providerRouter.post('/availability/status', authenticate, ProviderController.setOnlineStatus);

// 3. Provider Self-Performance & Quality Summary (Scoped to authenticated provider)
providerRouter.get('/me/performance', authenticate, ProviderPerformanceController.getMyPerformance);

// 4. Provider KYC Management & Secure Document Retrieval
providerRouter.get('/kyc/overview', authenticate, ProviderController.getKycOverview);
providerRouter.post(
  '/kyc/documents',
  authenticate,
  upload.single('document'),
  ProviderController.uploadKycDocument
);
providerRouter.get('/kyc/documents/:id', authenticate, validateObjectIdParam('id'), ProviderController.streamKycDocument);

// 5. Standard Provider Catalog & Detail Routes
providerRouter.get('/', ProviderController.getProviders);
providerRouter.get('/:id', validateObjectIdParam('id'), ProviderController.getProviderById);
providerRouter.get('/:id/availability', validateObjectIdParam('id'), ProviderController.getAvailability);


providerRouter.put(
  '/profile',
  authenticate,
  requirePermission(PERMISSIONS.PROVIDERS_UPDATE),
  validate(updateProviderProfileSchema),
  ProviderController.updateProfile
);

providerRouter.put(
  '/availability',
  authenticate,
  requirePermission(PERMISSIONS.AVAILABILITY_UPDATE),
  validate(updateAvailabilitySchema),
  ProviderController.updateAvailability
);

