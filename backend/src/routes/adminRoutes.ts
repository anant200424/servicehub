import { Router } from 'express';
import { AdminController } from '../controllers/adminController.js';
import { OperationalAlertController } from '../controllers/operationalAlertController.js';
import { ProviderPerformanceController } from '../controllers/providerPerformanceController.js';
import { EnterpriseOpsController } from '../controllers/enterpriseOpsController.js';
import { authenticate } from '../middlewares/auth.js';
import { requirePermission } from '../middlewares/rbac.js';
import { PERMISSIONS } from '../constants/roles.js';

export const adminRouter = Router();

adminRouter.use(authenticate);

// Enterprise SLA & Operational Alert Center
adminRouter.get('/operational-alerts', requirePermission(PERMISSIONS.ADMIN_READ), OperationalAlertController.getAlerts);
adminRouter.get('/operational-alerts/summary', requirePermission(PERMISSIONS.ADMIN_READ), OperationalAlertController.getSummary);
adminRouter.post('/operational-alerts/evaluate', requirePermission(PERMISSIONS.ADMIN_READ), OperationalAlertController.evaluateAlerts);
adminRouter.get('/operational-alerts/:id', requirePermission(PERMISSIONS.ADMIN_READ), OperationalAlertController.getAlertById);
adminRouter.patch('/operational-alerts/:id/acknowledge', requirePermission(PERMISSIONS.ADMIN_READ), OperationalAlertController.acknowledgeAlert);
adminRouter.patch('/operational-alerts/:id/resolve', requirePermission(PERMISSIONS.ADMIN_READ), OperationalAlertController.resolveAlert);

// Enterprise Provider Performance & Quality Management
adminRouter.get('/provider-performance/overview', requirePermission(PERMISSIONS.ADMIN_READ), ProviderPerformanceController.getOverview);
adminRouter.get('/provider-performance/list', requirePermission(PERMISSIONS.ADMIN_READ), ProviderPerformanceController.getList);
adminRouter.get('/provider-performance/trends', requirePermission(PERMISSIONS.ADMIN_READ), ProviderPerformanceController.getTrends);
adminRouter.get('/provider-performance/needs-attention', requirePermission(PERMISSIONS.ADMIN_READ), ProviderPerformanceController.getNeedsAttention);
adminRouter.get('/provider-performance/export', requirePermission(PERMISSIONS.ADMIN_READ), ProviderPerformanceController.exportCsv);
adminRouter.get('/provider-performance/:id', requirePermission(PERMISSIONS.ADMIN_READ), ProviderPerformanceController.getDetail);

// Enterprise Customer 360 & Provider 360 Views
adminRouter.get('/customers/:id/360', requirePermission(PERMISSIONS.ADMIN_READ), EnterpriseOpsController.getCustomer360);
adminRouter.get('/providers/:id/360', requirePermission(PERMISSIONS.ADMIN_READ), EnterpriseOpsController.getProvider360);

// Enterprise Provider Matching & Intelligent Dispatch
adminRouter.get('/bookings/:id/match-candidates', requirePermission(PERMISSIONS.ADMIN_READ), EnterpriseOpsController.getMatchCandidates);
adminRouter.post('/bookings/:id/reassign', requirePermission(PERMISSIONS.BOOKINGS_UPDATE), EnterpriseOpsController.reassignBooking);

// Enterprise Background Worker & DLQ Operations
adminRouter.get('/jobs/overview', requirePermission(PERMISSIONS.ADMIN_READ), EnterpriseOpsController.getJobsOverview);
adminRouter.get('/jobs', requirePermission(PERMISSIONS.ADMIN_READ), EnterpriseOpsController.getJobsList);
adminRouter.post('/jobs/:id/retry', requirePermission(PERMISSIONS.ADMIN_READ), EnterpriseOpsController.retryJob);

// Enterprise Business Intelligence & Analytics
adminRouter.get('/analytics/overview', requirePermission(PERMISSIONS.ADMIN_READ), EnterpriseOpsController.getAnalyticsOverview);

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

// Enterprise Operations, Global Search, and Performance Intelligence
adminRouter.get('/operations', requirePermission(PERMISSIONS.ADMIN_READ), AdminController.getOperationsOverview);
adminRouter.get('/alerts', requirePermission(PERMISSIONS.ADMIN_READ), AdminController.getOperationalAlerts);
adminRouter.get('/search', requirePermission(PERMISSIONS.ADMIN_READ), AdminController.globalSearch);
adminRouter.get('/system-health', requirePermission(PERMISSIONS.ADMIN_READ), AdminController.getSystemHealth);
adminRouter.get('/bookings/:id/timeline', requirePermission(PERMISSIONS.ADMIN_READ), AdminController.getBookingTimeline);
adminRouter.get('/providers/:id/performance', requirePermission(PERMISSIONS.ADMIN_READ), AdminController.getProviderPerformance);
adminRouter.get('/export/:entity', requirePermission(PERMISSIONS.ADMIN_READ), AdminController.exportCsv);



