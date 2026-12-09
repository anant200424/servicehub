import { Request, Response, NextFunction } from 'express';
import { SupportService } from '../services/supportService.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export class SupportController {
  public static async createTicket(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      const userRole = req.user?.role;

      if (!userId || !userRole) {
        return sendError(res, 'Authentication required.', 401, ERROR_CODES.UNAUTHORIZED);
      }

      const { subject, description, category, priority, bookingId, paymentId, attachments } =
        req.body || {};

      const ticket = await SupportService.createTicket(userId, userRole, {
        subject,
        description,
        category,
        priority,
        bookingId,
        paymentId,
        attachments,
      });

      return sendSuccess(res, ticket, 201, undefined, 'Support ticket created successfully.');
    } catch (error: any) {
      if (
        error.message?.includes('required') ||
        error.message?.includes('Invalid') ||
        error.message?.includes('not exist')
      ) {
        return sendError(res, error.message, 400, ERROR_CODES.VALIDATION_ERROR);
      }
      if (error.message?.includes('Unauthorized')) {
        return sendError(res, error.message, 403, ERROR_CODES.FORBIDDEN);
      }
      next(error);
    }
  }

  public static async getTickets(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return sendError(res, 'Authentication required.', 401, ERROR_CODES.UNAUTHORIZED);
      }

      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const status = req.query.status as any;
      const priority = req.query.priority as any;
      const category = req.query.category as any;
      const assignedTo = req.query.assignedTo as any;
      const search = req.query.search as string;
      const sortBy = req.query.sortBy as string;
      const sortOrder = req.query.sortOrder as any;

      const result = await SupportService.getTickets(user, {
        page,
        limit,
        status,
        priority,
        category,
        assignedTo,
        search,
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

  public static async getSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const summary = await SupportService.getSummary();
      return sendSuccess(res, summary);
    } catch (error) {
      next(error);
    }
  }

  public static async getTicketById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return sendError(res, 'Authentication required.', 401, ERROR_CODES.UNAUTHORIZED);
      }

      const ticket = await SupportService.getTicketById(req.params.id, user);
      if (!ticket) {
        return sendError(res, 'Support ticket not found.', 404, ERROR_CODES.NOT_FOUND);
      }

      return sendSuccess(res, ticket);
    } catch (error: any) {
      if (error.message?.includes('Forbidden')) {
        return sendError(res, error.message, 403, ERROR_CODES.FORBIDDEN);
      }
      next(error);
    }
  }

  public static async addMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return sendError(res, 'Authentication required.', 401, ERROR_CODES.UNAUTHORIZED);
      }

      const { message, isInternal, attachments } = req.body || {};

      const ticket = await SupportService.addMessage(req.params.id, user, {
        message,
        isInternal,
        attachments,
      });

      return sendSuccess(res, ticket, 200, undefined, 'Message added successfully.');
    } catch (error: any) {
      if (error.message?.includes('empty')) {
        return sendError(res, error.message, 400, ERROR_CODES.VALIDATION_ERROR);
      }
      if (error.message?.includes('Forbidden')) {
        return sendError(res, error.message, 403, ERROR_CODES.FORBIDDEN);
      }
      if (error.message?.includes('not found')) {
        return sendError(res, error.message, 404, ERROR_CODES.NOT_FOUND);
      }
      next(error);
    }
  }

  public static async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return sendError(res, 'Authentication required.', 401, ERROR_CODES.UNAUTHORIZED);
      }

      const { status, resolutionNotes } = req.body || {};

      const ticket = await SupportService.updateStatus(
        req.params.id,
        user,
        status,
        resolutionNotes
      );

      return sendSuccess(res, ticket, 200, undefined, 'Ticket status updated successfully.');
    } catch (error: any) {
      if (error.message?.includes('Invalid')) {
        return sendError(res, error.message, 400, ERROR_CODES.VALIDATION_ERROR);
      }
      if (error.message?.includes('Forbidden')) {
        return sendError(res, error.message, 403, ERROR_CODES.FORBIDDEN);
      }
      if (error.message?.includes('not found')) {
        return sendError(res, error.message, 404, ERROR_CODES.NOT_FOUND);
      }
      next(error);
    }
  }

  public static async updatePriority(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return sendError(res, 'Authentication required.', 401, ERROR_CODES.UNAUTHORIZED);
      }

      const { priority } = req.body || {};

      const ticket = await SupportService.updatePriority(req.params.id, user, priority);

      return sendSuccess(res, ticket, 200, undefined, 'Ticket priority updated successfully.');
    } catch (error: any) {
      if (error.message?.includes('Invalid')) {
        return sendError(res, error.message, 400, ERROR_CODES.VALIDATION_ERROR);
      }
      if (error.message?.includes('Forbidden')) {
        return sendError(res, error.message, 403, ERROR_CODES.FORBIDDEN);
      }
      if (error.message?.includes('not found')) {
        return sendError(res, error.message, 404, ERROR_CODES.NOT_FOUND);
      }
      next(error);
    }
  }

  public static async assignTicket(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return sendError(res, 'Authentication required.', 401, ERROR_CODES.UNAUTHORIZED);
      }

      const { assignedTo } = req.body || {};

      const ticket = await SupportService.assignTicket(req.params.id, user, assignedTo);

      return sendSuccess(res, ticket, 200, undefined, 'Ticket assigned successfully.');
    } catch (error: any) {
      if (error.message?.includes('Forbidden')) {
        return sendError(res, error.message, 403, ERROR_CODES.FORBIDDEN);
      }
      if (error.message?.includes('not exist') || error.message?.includes('Invalid')) {
        return sendError(res, error.message, 400, ERROR_CODES.VALIDATION_ERROR);
      }
      if (error.message?.includes('not found')) {
        return sendError(res, error.message, 404, ERROR_CODES.NOT_FOUND);
      }
      next(error);
    }
  }
}
