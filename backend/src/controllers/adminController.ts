import { Request, Response, NextFunction } from 'express';
import { AdminService } from '../services/adminService.js';
import { sendSuccess } from '../utils/response.js';

export class AdminController {
  public static async getStats(_req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await AdminService.getPlatformStats();
      return sendSuccess(res, stats);
    } catch (error) {
      next(error);
    }
  }

  public static async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const role = req.query.role as string;
      const search = req.query.search as string;

      const result = await AdminService.getUsers({ page, limit, role, search });
      return sendSuccess(res, result.users, 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  public static async updateUserStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await AdminService.updateUserStatus(
        req.params.id,
        req.body.status,
        req.user!.id
      );
      return sendSuccess(res, user, 200, undefined, 'User status updated.');
    } catch (error) {
      next(error);
    }
  }

  public static async updateProviderApproval(req: Request, res: Response, next: NextFunction) {
    try {
      const provider = await AdminService.updateProviderApproval(
        req.params.id,
        req.body.status,
        req.user!.id,
        req.body.reason
      );
      return sendSuccess(res, provider, 200, undefined, `Provider status updated to ${req.body.status}.`);
    } catch (error) {
      next(error);
    }
  }

  public static async updateProvider(req: Request, res: Response, next: NextFunction) {
    try {
      const provider = await AdminService.updateProviderDetails(
        req.params.id,
        req.body,
        req.user!.id
      );
      return sendSuccess(res, provider, 200, undefined, 'Provider details updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  public static async getKycApplications(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const status = req.query.status as string;

      const { ProviderModel } = await import('../models/Provider.js');
      const { KycDocumentModel } = await import('../models/KycDocument.js');

      const filter: any = {};
      if (status) filter.kycStatus = status;

      const [providers, total] = await Promise.all([
        ProviderModel.find(filter)
          .populate('userId', 'firstName lastName email phone avatarUrl status')
          .sort({ updatedAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        ProviderModel.countDocuments(filter),
      ]);

      const providerIds = providers.map((p) => p._id);
      const docs = await KycDocumentModel.find({ providerId: { $in: providerIds } }).lean();

      const enriched = providers.map((p) => ({
        ...p,
        documents: docs.filter((d) => d.providerId.toString() === p._id.toString()),
      }));

      return sendSuccess(res, enriched, 200, {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      next(error);
    }
  }

  public static async verifyKycDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const { KycService } = await import('../services/kycService.js');
      const { documentId, status, rejectionReason } = req.body;
      const result = await KycService.verifyDocument({
        documentId,
        status,
        rejectionReason,
        adminUserId: req.user!.id,
        adminRole: req.user!.role,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      });
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async reviewProviderKyc(req: Request, res: Response, next: NextFunction) {
    try {
      const { KycService } = await import('../services/kycService.js');
      const { providerId, approvalStatus, reason } = req.body;
      const result = await KycService.updateProviderApproval({
        providerId,
        approvalStatus,
        reason,
        adminUserId: req.user!.id,
        adminRole: req.user!.role,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      });
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }
}

