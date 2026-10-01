import { z } from 'zod';

export const createReviewSchema = z.object({
  bookingId: z.string().min(1, 'Booking ID is required'),
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
  comment: z.string().min(5, 'Review comment must be at least 5 characters').max(1000).trim(),
});

export const replyReviewSchema = z.object({
  reply: z.string().min(2, 'Reply must be at least 2 characters').max(1000).trim(),
});
