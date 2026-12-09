import { Router } from 'express';
import { ReviewController } from '../controllers/reviewController.js';
import { authenticate } from '../middlewares/auth.js';
import { requirePermission } from '../middlewares/rbac.js';
import { validate } from '../middlewares/validate.js';
import { PERMISSIONS } from '../constants/roles.js';
import { createReviewSchema, replyReviewSchema } from '../schemas/reviewSchema.js';

export const reviewRouter = Router();

reviewRouter.get('/provider/:providerId', ReviewController.getProviderReviews);

reviewRouter.post(
  '/',
  authenticate,
  requirePermission(PERMISSIONS.REVIEWS_CREATE),
  validate(createReviewSchema),
  ReviewController.createReview
);

reviewRouter.post(
  '/:id/reply',
  authenticate,
  validate(replyReviewSchema),
  ReviewController.replyReview
);
