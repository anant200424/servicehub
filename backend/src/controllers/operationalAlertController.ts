import { Request, Response, NextFunction } from 'express';
import { OperationalAlertService } from '../services/operationalAlertService.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export class OperationalAlertController {
  public static async getAlerts(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const status = req.query.status as any;
      const severity = req.query.severity as any;
      const entityType = req.query.entityType as any;
      const type = req.query.type as any;
      const search = req.query.search as string;
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;
      const sortBy = req.query.sortBy as string;
      const sortOrder = req.query.sortOrder as any;

      const result = await OperationalAlertService.getAlerts({
        page,
        limit,
        status,
        severity,
        entityType,
        type,
        search,
        startDate,
        endDate,
        sortBy,
        sortOrder,
      });

      return sendSuccess(res, result.items, 200, {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getSummary(_req: Request, res: Response, next: NextFunction) {
    try {
      const summary = await OperationalAlertService.getSummary();
      return sendSuccess(res, summary);
    } catch (error) {
      next(error);
    }
  }

  public static async getAlertById(req: Request, res: Response, next: NextFunction) {
    try {
      const alert = await OperationalAlertService.getAlertById(req.params.id);
      if (!alert) {
        return sendError(res, 'Operational alert not found.', 404, ERROR_CODES.NOT_FOUND);
      }
      return sendSuccess(res, alert);
    } catch (error) {
      next(error);
    }
  }

  public static async acknowledgeAlert(req: Request, res: Response, next: NextFunction) {
    try {
      const actorId = req.user?.id;
      const actorRole = req.user?.role;
      const { notes } = req.body || {};

      if (!actorId) {
        return sendError(res, 'Unauthorized action.', 401, ERROR_CODES.UNAUTHORIZED);
      }

      const alert = await OperationalAlertService.acknowledgeAlert(
        req.params.id,
        actorId,
        actorRole,
        notes
      );

      return sendSuccess(res, alert, 200, undefined, 'Alert acknowledged successfully.');
    } catch (error: any) {
      if (error.message?.includes('not found') || error.message?.includes('Invalid alert ID')) {
        return sendError(res, error.message, 404, ERROR_CODES.NOT_FOUND);
      }
      if (error.message?.includes('already been resolved')) {
        return sendError(res, error.message, 400, ERROR_CODES.VALIDATION_ERROR);
      }
      next(error);
    }
  }

  public static async resolveAlert(req: Request, res: Response, next: NextFunction) {
    try {
      const actorId = req.user?.id;
      const actorRole = req.user?.role;
      const { resolutionNotes } = req.body || {};

      if (!actorId) {
        return sendError(res, 'Unauthorized action.', 401, ERROR_CODES.UNAUTHORIZED);
      }

      const alert = await OperationalAlertService.resolveAlert(
        req.params.id,
        actorId,
        actorRole,
        resolutionNotes
      );

      return sendSuccess(res, alert, 200, undefined, 'Alert resolved successfully.');
    } catch (error: any) {
      if (error.message?.includes('not found') || error.message?.includes('Invalid alert ID')) {
        return sendError(res, error.message, 404, ERROR_CODES.NOT_FOUND);
      }
      next(error);
    }
  }

  public static async evaluateAlerts(_req: Request, res: Response, next: NextFunction) {
    try {
      const result = await OperationalAlertService.evaluateSlaAlerts();
      return sendSuccess(res, result, 200, undefined, 'SLA rules evaluated successfully.');
    } catch (error) {
      next(error);
    }
  }
}
