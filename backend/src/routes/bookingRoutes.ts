import { Router } from 'express';
import { BookingController } from '../controllers/bookingController.js';
import { authenticate } from '../middlewares/auth.js';
import { requirePermission } from '../middlewares/rbac.js';
import { validate } from '../middlewares/validate.js';
import { PERMISSIONS } from '../constants/roles.js';
import {
  createBookingSchema,
  updateBookingStatusSchema,
  cancelBookingSchema,
} from '../schemas/bookingSchema.js';

export const bookingRouter = Router();

bookingRouter.use(authenticate);

bookingRouter.post(
  '/',
  requirePermission(PERMISSIONS.BOOKINGS_CREATE),
  validate(createBookingSchema),
  BookingController.createBooking
);

bookingRouter.get('/', requirePermission(PERMISSIONS.BOOKINGS_READ), BookingController.getBookings);
bookingRouter.get('/:id', requirePermission(PERMISSIONS.BOOKINGS_READ), BookingController.getBookingById);

bookingRouter.patch(
  '/:id/status',
  requirePermission(PERMISSIONS.BOOKINGS_UPDATE),
  validate(updateBookingStatusSchema),
  BookingController.updateStatus
);

bookingRouter.post(
  '/:id/cancel',
  requirePermission(PERMISSIONS.BOOKINGS_CANCEL),
  validate(cancelBookingSchema),
  BookingController.cancelBooking
);
