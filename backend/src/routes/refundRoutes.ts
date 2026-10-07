import { Router } from 'express';
import { RefundController } from '../controllers/refundController.js';
import { authenticate } from '../middlewares/auth.js';
import { requireRole } from '../middlewares/rbac.js';
import { ROLES } from '../constants/roles.js';

export const refundRouter = Router();

const STAFF_ROLES = [ROLES.ADMIN, ROLES.SUPER_ADMIN, ROLES.MANAGER];

// Client & Staff Endpoints
refundRouter.post('/', authenticate, RefundController.requestRefund);
refundRouter.get('/', authenticate, RefundController.getRefunds);
refundRouter.get('/summary', authenticate, requireRole(...STAFF_ROLES), RefundController.getSummary);
refundRouter.get('/:id', authenticate, RefundController.getRefundById);

// Staff-Only Review & Execution Endpoints
refundRouter.patch('/:id/review', authenticate, requireRole(...STAFF_ROLES), RefundController.reviewRefund);
refundRouter.patch('/:id/approve', authenticate, requireRole(...STAFF_ROLES), RefundController.approveRefund);
refundRouter.patch('/:id/reject', authenticate, requireRole(...STAFF_ROLES), RefundController.rejectRefund);
refundRouter.post('/:id/process', authenticate, requireRole(...STAFF_ROLES), RefundController.processRefund);
refundRouter.post('/:id/notes', authenticate, requireRole(...STAFF_ROLES), RefundController.addInternalNote);
