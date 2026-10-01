import { Request, Response, NextFunction } from 'express';
import { AuditLogModel } from '../models/AuditLog.js';
import { sendSuccess } from '../utils/response.js';

export class AuditLogController {
  public static async getLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 25;
      const skip = (page - 1) * limit;

      const filter: any = {};
      if (req.query.action) {
        filter.action = req.query.action;
      }
      if (req.query.resourceType) {
        filter.resourceType = req.query.resourceType;
      }

      const [logs, total] = await Promise.all([
        AuditLogModel.find(filter)
          .populate('actorId', 'firstName lastName email role')
          .sort({ timestamp: -1 })
          .skip(skip)
          .limit(limit),
        AuditLogModel.countDocuments(filter),
      ]);

      return sendSuccess(res, logs, 200, {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      next(error);
    }
  }
}
