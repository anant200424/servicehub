import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notificationService.js';
import { sendSuccess } from '../utils/response.js';

export class NotificationController {
  public static async getNotifications(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const result = await NotificationService.getUserNotifications(req.user!.id, limit);
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async markRead(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await NotificationService.markAsRead(req.params.id, req.user!.id);
      return sendSuccess(res, updated);
    } catch (error) {
      next(error);
    }
  }

  public static async markAllRead(req: Request, res: Response, next: NextFunction) {
    try {
      await NotificationService.markAllAsRead(req.user!.id);
      return sendSuccess(res, { success: true }, 200, undefined, 'All marked as read.');
    } catch (error) {
      next(error);
    }
  }
}
