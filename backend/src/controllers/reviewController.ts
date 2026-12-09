import { Request, Response, NextFunction } from 'express';
import { ReviewService } from '../services/reviewService.js';
import { sendSuccess } from '../utils/response.js';

export class ReviewController {
  public static async createReview(req: Request, res: Response, next: NextFunction) {
    try {
      const review = await ReviewService.createReview({
        ...req.body,
        customerId: req.user!.id,
      });

      return sendSuccess(res, review, 201, undefined, 'Review submitted successfully.');
    } catch (error) {
      next(error);
    }
  }

  public static async getProviderReviews(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const result = await ReviewService.getProviderReviews(req.params.providerId, page, limit);

      return sendSuccess(res, result.reviews, 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  public static async replyReview(req: Request, res: Response, next: NextFunction) {
    try {
      const review = await ReviewService.replyReview(
        req.params.id,
        req.user!.id,
        req.body.reply
      );

      return sendSuccess(res, review, 200, undefined, 'Reply posted.');
    } catch (error) {
      next(error);
    }
  }
}
