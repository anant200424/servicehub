import { Request, Response, NextFunction } from 'express';
import { ProviderPerformanceService } from '../services/providerPerformanceService.js';
import { AuditService } from '../services/auditService.js';
import { sendSuccess } from '../utils/response.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export class ProviderPerformanceController {
  /**
   * GET /api/v1/admin/provider-performance/overview
   */
  public static async getOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const timeframe = req.query.timeframe as string;
      const overview = await ProviderPerformanceService.getPerformanceOverview(timeframe);
      return sendSuccess(res, overview);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/admin/provider-performance/list
   */
  public static async getList(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const search = req.query.search as string;
      const city = req.query.city as string;
      const approvalStatus = req.query.approvalStatus as string;
      const scoreStatus = req.query.scoreStatus as string;
      const needsAttentionOnly = req.query.needsAttentionOnly === 'true';
      const minRating = req.query.minRating ? parseFloat(req.query.minRating as string) : undefined;
      const timeframe = req.query.timeframe as string;
      const sortBy = req.query.sortBy as string;
      const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

      const result = await ProviderPerformanceService.getProviderPerformanceList({
        page,
        limit,
        search,
        city,
        approvalStatus,
        scoreStatus,
        needsAttentionOnly,
        minRating,
        timeframe,
        sortBy,
        sortOrder,
      });

      return sendSuccess(res, result.items, 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/admin/provider-performance/trends
   */
  public static async getTrends(req: Request, res: Response, next: NextFunction) {
    try {
      const timeframe = req.query.timeframe as string;
      const trends = await ProviderPerformanceService.getPerformanceTrends(timeframe);
      return sendSuccess(res, trends);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/admin/provider-performance/needs-attention
   */
  public static async getNeedsAttention(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const attentionList = await ProviderPerformanceService.getNeedsAttentionProviders(limit);
      return sendSuccess(res, attentionList);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/admin/provider-performance/export
   */
  public static async exportCsv(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ProviderPerformanceService.getProviderPerformanceList({
        limit: 1000,
        page: 1,
        search: req.query.search as string,
        city: req.query.city as string,
        approvalStatus: req.query.approvalStatus as string,
        scoreStatus: req.query.scoreStatus as string,
        timeframe: req.query.timeframe as string,
      });

      const sanitize = (val: any) => {
        if (val === null || val === undefined) return '';
        const str = String(val);
        return `"${str.replace(/"/g, '""')}"`;
      };

      const headers = [
        'Provider ID',
        'Business Name',
        'Specialist Name',
        'City',
        'Customer Rating',
        'Total Reviews',
        'Total Bookings',
        'Completed Bookings',
        'Acceptance Rate (%)',
        'Completion Rate (%)',
        'Cancellation Rate (%)',
        'SLA Compliance (%)',
        'SLA Breaches',
        'Complaints Count',
        'Health Score',
        'Performance Status',
        'Needs Attention',
      ];

      const rows = result.items.map((p) => [
        sanitize(p.providerId),
        sanitize(p.businessName),
        sanitize(p.specialistName || ''),
        sanitize(p.city),
        sanitize(p.rating.toFixed(1)),
        sanitize(p.reviewCount),
        sanitize(p.reliability.totalBookings),
        sanitize(p.reliability.completedBookings),
        sanitize(p.reliability.acceptanceRate),
        sanitize(p.reliability.completionRate),
        sanitize(p.reliability.cancellationRate),
        sanitize(p.sla.slaCompliance),
        sanitize(p.sla.slaBreaches),
        sanitize(p.quality.complaintCount),
        sanitize(p.score.score),
        sanitize(p.score.status),
        sanitize(p.needsAttention ? 'YES' : 'NO'),
      ]);

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
      const dateStr = new Date().toISOString().split('T')[0];

      if (req.user) {
        await AuditService.log({
          actorId: (req.user as any).id || (req.user as any)._id,
          actorRole: (req.user as any).role,
          action: 'PROVIDER_PERFORMANCE_EXPORTED',
          resourceType: 'PROVIDER',
          resourceId: 'ALL',
          details: { recordCount: result.items.length },
        });
      }

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="ServiceHub_Provider_Performance_${dateStr}.csv"`
      );
      return res.status(200).send('\uFEFF' + csvContent);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/admin/provider-performance/:id
   */
  public static async getDetail(req: Request, res: Response, next: NextFunction) {
    try {
      const providerId = req.params.id;
      const timeframe = req.query.timeframe as string;
      const detail = await ProviderPerformanceService.getProviderPerformanceDetail(providerId, timeframe);

      if (req.user) {
        await AuditService.log({
          actorId: (req.user as any).id || (req.user as any)._id,
          actorRole: (req.user as any).role,
          action: 'PROVIDER_PERFORMANCE_VIEWED',
          resourceType: 'PROVIDER',
          resourceId: providerId,
          details: { businessName: detail.provider.businessName },
        });
      }

      return sendSuccess(res, detail);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/providers/me/performance
   * Provider self-performance summary (strictly scoped to own authenticated account)
   */
  public static async getMyPerformance(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req.user as any)?.id || (req.user as any)?._id;
      if (!userId) {
        const err: any = new Error('Authentication required.');
        err.statusCode = 401;
        err.code = ERROR_CODES.UNAUTHORIZED;
        throw err;
      }

      const timeframe = req.query.timeframe as string;
      const detail = await ProviderPerformanceService.getMyPerformance(userId, timeframe);
      return sendSuccess(res, detail);
    } catch (error) {
      next(error);
    }
  }
}
