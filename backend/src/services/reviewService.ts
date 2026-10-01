import { ReviewModel, IReview } from '../models/Review.js';
import { BookingModel } from '../models/Booking.js';
import { ProviderModel } from '../models/Provider.js';
import { NotificationService } from './notificationService.js';
import { BOOKING_STATUS } from '../constants/status.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import mongoose from 'mongoose';

export class ReviewService {
  public static async createReview(params: {
    bookingId: string;
    customerId: string;
    rating: number;
    comment: string;
  }): Promise<IReview> {
    const booking = await BookingModel.findById(params.bookingId);
    if (!booking) {
      const err: any = new Error('Booking record not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    if (booking.customerId.toString() !== params.customerId) {
      const err: any = new Error('You can only review services you personally booked.');
      err.statusCode = 403;
      err.code = ERROR_CODES.FORBIDDEN;
      throw err;
    }

    if (booking.status !== BOOKING_STATUS.COMPLETED) {
      const err: any = new Error('Reviews can only be submitted for completed bookings.');
      err.statusCode = 400;
      err.code = ERROR_CODES.INVALID_STATE_TRANSITION;
      throw err;
    }

    const existingReview = await ReviewModel.findOne({ bookingId: booking._id });
    if (existingReview) {
      const err: any = new Error('A review has already been submitted for this booking.');
      err.statusCode = 409;
      err.code = ERROR_CODES.CONFLICT;
      throw err;
    }

    const review = await ReviewModel.create({
      bookingId: booking._id,
      customerId: new mongoose.Types.ObjectId(params.customerId),
      providerId: booking.providerId,
      serviceId: booking.serviceId,
      rating: params.rating,
      comment: params.comment,
    });

    // Recalculate provider rating atomically
    const stats = await ReviewModel.aggregate([
      { $match: { providerId: booking.providerId, isVisible: true } },
      {
        $group: {
          _id: '$providerId',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      const roundedAvg = Math.round(stats[0].avgRating * 10) / 10;
      await ProviderModel.findByIdAndUpdate(booking.providerId, {
        rating: roundedAvg,
        reviewCount: stats[0].count,
      });
    }

    // Notify provider
    const provider = await ProviderModel.findById(booking.providerId);
    if (provider) {
      await NotificationService.send(
        provider.userId.toString(),
        'New Customer Review',
        `A customer left a ${params.rating}-star review for booking #${booking.bookingNumber}.`,
        'REVIEW_RECEIVED',
        { bookingId: booking._id.toString() }
      );
    }

    return review;
  }

  public static async getProviderReviews(providerId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const filter = { providerId: new mongoose.Types.ObjectId(providerId), isVisible: true };

    const [reviews, total] = await Promise.all([
      ReviewModel.find(filter)
        .populate('customerId', 'firstName lastName avatarUrl')
        .populate('serviceId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ReviewModel.countDocuments(filter),
    ]);

    return {
      reviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public static async replyReview(reviewId: string, providerUserId: string, replyText: string) {
    const review = await ReviewModel.findById(reviewId);
    if (!review) {
      const err: any = new Error('Review not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    const provider = await ProviderModel.findOne({ userId: new mongoose.Types.ObjectId(providerUserId) });
    if (!provider || review.providerId.toString() !== provider._id.toString()) {
      const err: any = new Error('Unauthorized to reply to this review.');
      err.statusCode = 403;
      err.code = ERROR_CODES.FORBIDDEN;
      throw err;
    }

    review.providerReply = replyText;
    await review.save();
    return review;
  }
}
