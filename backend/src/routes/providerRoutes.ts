import { Router } from 'express';
import multer from 'multer';
import { ProviderController } from '../controllers/providerController.js';
import { authenticate } from '../middlewares/auth.js';
import { requirePermission } from '../middlewares/rbac.js';
import { validate } from '../middlewares/validate.js';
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
providerRouter.get('/realtime/stream', ProviderController.subscribeRealtimeStream);

// 2. Provider Live Location & Availability Status Toggles
providerRouter.post('/location', authenticate, ProviderController.updateLocation);
providerRouter.post('/availability/status', authenticate, ProviderController.setOnlineStatus);

// 3. Provider KYC Management & Secure Document Retrieval
providerRouter.get('/kyc/overview', authenticate, ProviderController.getKycOverview);
providerRouter.post(
  '/kyc/documents',
  authenticate,
  upload.single('document'),
  ProviderController.uploadKycDocument
);
providerRouter.get('/kyc/documents/:id', authenticate, ProviderController.streamKycDocument);

// 4. Standard Provider Catalog & Detail Routes
providerRouter.get('/', ProviderController.getProviders);
providerRouter.get('/:id', ProviderController.getProviderById);
providerRouter.get('/:id/availability', ProviderController.getAvailability);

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

