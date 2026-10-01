import { Router } from 'express';
import { AdminController } from '../controllers/adminController.js';
import { authenticate } from '../middlewares/auth.js';
import { requirePermission } from '../middlewares/rbac.js';
import { PERMISSIONS } from '../constants/roles.js';

export const adminRouter = Router();

adminRouter.use(authenticate);

adminRouter.get('/stats', requirePermission(PERMISSIONS.ADMIN_READ), AdminController.getStats);
adminRouter.get('/users', requirePermission(PERMISSIONS.USERS_READ), AdminController.getUsers);
adminRouter.patch('/users/:id/status', requirePermission(PERMISSIONS.USERS_UPDATE), AdminController.updateUserStatus);
adminRouter.patch(
  '/providers/:id/status',
  requirePermission(PERMISSIONS.PROVIDERS_APPROVE),
  AdminController.updateProviderApproval
);
adminRouter.patch(
  '/providers/:id',
  requirePermission(PERMISSIONS.PROVIDERS_APPROVE),
  AdminController.updateProvider
);

// Admin KYC Review & Verification Management
adminRouter.get(
  '/kyc/applications',
  requirePermission(PERMISSIONS.PROVIDERS_APPROVE),
  AdminController.getKycApplications
);

adminRouter.post(
  '/kyc/verify-document',
  requirePermission(PERMISSIONS.PROVIDERS_APPROVE),
  AdminController.verifyKycDocument
);

adminRouter.post(
  '/kyc/review-provider',
  requirePermission(PERMISSIONS.PROVIDERS_APPROVE),
  AdminController.reviewProviderKyc
);

