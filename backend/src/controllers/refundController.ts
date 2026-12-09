import { Request, Response, NextFunction } from 'express';
import { RefundService } from '../services/refundService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class RefundController {
  public static async requestRefund(req: Request, res: Response, next: NextFunction) {
    try {
      const refund = await RefundService.requestRefund(
        req.user!.id,
        req.user!.role,
        req.body
      );
      return sendSuccess(res, refund, 201, undefined, 'Refund request submitted successfully.');
    } catch (error: any) {
      if (
        error.message?.includes('Unauthorized') ||
        error.message?.includes('Forbidden')
      ) {
        return sendError(res, error.message, 403);
      }
      if (
        error.message?.includes('not found') ||
        error.message?.includes('Invalid') ||
        error.message?.includes('Unpaid') ||
        error.message?.includes('exceeds') ||
        error.message?.includes('already been fully refunded')
      ) {
        return sendError(res, error.message, 400);
      }
      next(error);
    }
  }

  public static async getRefunds(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await RefundService.getRefunds(
        { id: req.user!.id, role: req.user!.role },
        req.query
      );
      return sendSuccess(
        res,
        {
          refunds: result.items,
          pagination: {
            page: result.page,
            limit: result.limit,
            total: result.total,
            totalPages: result.totalPages,
          },
        },
        200,
        undefined,
        'Refund requests fetched successfully.'
      );
    } catch (error) {
      next(error);
    }
  }

  public static async getSummary(_req: Request, res: Response, next: NextFunction) {
    try {
      const summary = await RefundService.getSummary();
      return sendSuccess(res, summary, 200, undefined, 'Refund summary metrics fetched.');
    } catch (error) {
      next(error);
    }
  }

  public static async getRefundById(req: Request, res: Response, next: NextFunction) {
    try {
      const refund = await RefundService.getRefundById(
        req.params.id,
        { id: req.user!.id, role: req.user!.role }
      );
      if (!refund) {
        return sendError(res, 'Refund request not found.', 404);
      }
      return sendSuccess(res, refund, 200, undefined, 'Refund request details retrieved.');
    } catch (error: any) {
      if (error.message?.includes('Forbidden')) {
        return sendError(res, error.message, 403);
      }
      next(error);
    }
  }

  public static async reviewRefund(req: Request, res: Response, next: NextFunction) {
    try {
      const refund = await RefundService.reviewRefund(
        req.params.id,
        { id: req.user!.id, role: req.user!.role }
      );
      return sendSuccess(res, refund, 200, undefined, 'Refund request marked as under review.');
    } catch (error: any) {
      if (error.message?.includes('Forbidden')) {
        return sendError(res, error.message, 403);
      }
      next(error);
    }
  }

  public static async approveRefund(req: Request, res: Response, next: NextFunction) {
    try {
      const refund = await RefundService.approveRefund(
        req.params.id,
        { id: req.user!.id, role: req.user!.role },
        req.body?.approvedAmount
      );
      return sendSuccess(res, refund, 200, undefined, 'Refund request approved successfully.');
    } catch (error: any) {
      if (error.message?.includes('Forbidden')) {
        return sendError(res, error.message, 403);
      }
      if (error.message?.includes('Cannot approve') || error.message?.includes('exceeds')) {
        return sendError(res, error.message, 400);
      }
      next(error);
    }
  }

  public static async rejectRefund(req: Request, res: Response, next: NextFunction) {
    try {
      const refund = await RefundService.rejectRefund(
        req.params.id,
        { id: req.user!.id, role: req.user!.role },
        req.body?.rejectionReason
      );
      return sendSuccess(res, refund, 200, undefined, 'Refund request rejected.');
    } catch (error: any) {
      if (error.message?.includes('Forbidden')) {
        return sendError(res, error.message, 403);
      }
      if (error.message?.includes('reason is required') || error.message?.includes('Cannot reject')) {
        return sendError(res, error.message, 400);
      }
      next(error);
    }
  }

  public static async processRefund(req: Request, res: Response, next: NextFunction) {
    try {
      const refund = await RefundService.processRefund(
        req.params.id,
        { id: req.user!.id, role: req.user!.role }
      );
      return sendSuccess(res, refund, 200, undefined, 'Gateway refund executed successfully.');
    } catch (error: any) {
      if (error.message?.includes('Forbidden')) {
        return sendError(res, error.message, 403);
      }
      if (error.message?.includes('failed') || error.message?.includes('cannot be processed')) {
        return sendError(res, error.message, 400);
      }
      next(error);
    }
  }

  public static async addInternalNote(req: Request, res: Response, next: NextFunction) {
    try {
      const refund = await RefundService.addInternalNote(
        req.params.id,
        { id: req.user!.id, role: req.user!.role },
        req.body?.note
      );
      return sendSuccess(res, refund, 200, undefined, 'Internal note recorded.');
    } catch (error: any) {
      if (error.message?.includes('Forbidden')) {
        return sendError(res, error.message, 403);
      }
      next(error);
    }
  }
}
