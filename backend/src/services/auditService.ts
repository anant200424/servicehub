import { AuditLogModel } from '../models/AuditLog.js';
import mongoose from 'mongoose';

export interface AuditEventParams {
  actorId?: string;
  actorRole?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  result?: 'SUCCESS' | 'FAILURE';
  ipAddress?: string;
  userAgent?: string;
  details?: Record<string, any>;
}

export class AuditService {
  public static async log(params: AuditEventParams): Promise<void> {
    try {
      // Scrub sensitive keys from details if present
      const scrubbedDetails = params.details ? { ...params.details } : {};
      const sensitiveKeys = ['password', 'token', 'secret', 'signature', 'refreshToken'];
      for (const key of Object.keys(scrubbedDetails)) {
        if (sensitiveKeys.some((s) => key.toLowerCase().includes(s))) {
          scrubbedDetails[key] = '[REDACTED]';
        }
      }

      await AuditLogModel.create({
        actorId: params.actorId ? new mongoose.Types.ObjectId(params.actorId) : undefined,
        actorRole: params.actorRole,
        action: params.action,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        result: params.result || 'SUCCESS',
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        details: scrubbedDetails,
        timestamp: new Date(),
      });
    } catch (err) {
      console.error('[AuditService] Failed to record audit log:', err);
    }
  }
}
