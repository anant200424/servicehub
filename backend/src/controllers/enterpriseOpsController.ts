import { Request, Response, NextFunction } from 'express';
import { Customer360Service } from '../services/customer360Service.js';
import { Provider360Service } from '../services/provider360Service.js';
import { ProviderMatchingService } from '../services/providerMatchingService.js';
import { BackgroundJobService } from '../services/backgroundJobService.js';
import { AnalyticsBiService } from '../services/analyticsBiService.js';
import { sendSuccess } from '../utils/response.js';

export class EnterpriseOpsController {
  /**
   * Consolidated Customer 360 View
   */
  public static async getCustomer360(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await Customer360Service.getCustomer360(req.params.id);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Consolidated Provider 360 View
   */
  public static async getProvider360(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await Provider360Service.getProvider360(req.params.id);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Intelligent Provider Matching for a Booking
   */
  public static async getMatchCandidates(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await ProviderMatchingService.rankProvidersForBooking(req.params.id);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Operational Specialist Reassignment
   */
  public static async reassignBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await ProviderMatchingService.reassignBooking({
        bookingId: req.params.id,
        newProviderId: req.body.providerId,
        adminUserId: req.user!.id,
        reason: req.body.reason || 'Operational re-dispatch',
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      });
      return sendSuccess(res, booking, 200, undefined, 'Booking reassigned successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Background Job Worker & DLQ Overview
   */
  public static async getJobsOverview(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await BackgroundJobService.getJobsOverview();
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Background Jobs List with Filters & Pagination
   */
  public static async getJobsList(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const status = req.query.status as any;
      const queue = req.query.queue as string;
      const priority = req.query.priority as any;
      const search = req.query.search as string;

      const result = await BackgroundJobService.getJobsList({
        page,
        limit,
        status,
        queue,
        priority,
        search,
      });
      return sendSuccess(res, result.jobs, 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Retry Failed / DLQ Job
   */
  public static async retryJob(req: Request, res: Response, next: NextFunction) {
    try {
      const job = await BackgroundJobService.retryJob(req.params.id, req.user!.id);
      return sendSuccess(res, job, 200, undefined, 'Job re-enqueued for execution.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Real Business Intelligence Overview
   */
  public static async getAnalyticsOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const timeframe = (req.query.timeframe as string) || '12M';
      const data = await AnalyticsBiService.getOverview(timeframe);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }
}
