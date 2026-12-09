import { Request, Response, NextFunction } from 'express';
import { BookingService } from '../services/bookingService.js';
import { sendSuccess } from '../utils/response.js';

export class BookingController {
  public static async createBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await BookingService.createBooking({
        ...req.body,
        customerId: req.user!.id,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      });

      return sendSuccess(res, booking, 201, undefined, 'Booking created successfully.');
    } catch (error) {
      next(error);
    }
  }

  public static async getBookings(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await BookingService.getBookings(req.user!, {
        status: req.query.status as string,
        date: req.query.date as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 15,
      });

      return sendSuccess(res, result.bookings, 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  public static async getBookingById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await BookingService.getBookingById(req.params.id, req.user!);
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await BookingService.updateStatus(
        req.params.id,
        req.body.status,
        req.user!,
        req.body.notes,
        req.body.otp
      );

      return sendSuccess(res, booking, 200, undefined, 'Booking status updated.');
    } catch (error) {
      next(error);
    }
  }

  public static async cancelBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await BookingService.cancelBooking(
        req.params.id,
        req.body.reason,
        req.user!
      );

      return sendSuccess(res, booking, 200, undefined, 'Booking cancelled.');
    } catch (error) {
      next(error);
    }
  }
}
