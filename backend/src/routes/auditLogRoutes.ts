import { Router } from 'express';
import { AuditLogController } from '../controllers/auditLogController.js';
import { authenticate } from '../middlewares/auth.js';
import { requirePermission } from '../middlewares/rbac.js';
import { PERMISSIONS } from '../constants/roles.js';

export const auditLogRouter = Router();

auditLogRouter.use(authenticate);
auditLogRouter.get('/', requirePermission(PERMISSIONS.AUDIT_LOGS_READ), AuditLogController.getLogs);
