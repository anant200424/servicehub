import { z } from 'zod';
import { BOOKING_STATUS } from '../constants/status.js';

export const createBookingSchema = z.object({
  serviceId: z.string().min(1, 'Service ID is required'),
  providerId: z.string().min(1, 'Provider ID is required'),
  addressId: z.string().min(1, 'Address ID is required'),
  scheduledDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be formatted as YYYY-MM-DD')
    .refine(
      (dateStr) => {
        const todayStr = new Date().toISOString().split('T')[0];
        return dateStr >= todayStr;
      },
      { message: 'Appointment date cannot be in the past. Please select today or a future date.' }
    ),
  scheduledTimeSlot: z.string().min(1, 'Scheduled time slot is required'),
  notes: z.string().max(500, 'Notes cannot exceed 500 characters').optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum([
    BOOKING_STATUS.ACCEPTED,
    BOOKING_STATUS.ON_THE_WAY,
    BOOKING_STATUS.IN_PROGRESS,
    BOOKING_STATUS.COMPLETED,
    BOOKING_STATUS.CANCELLED,
  ]),
  notes: z.string().optional(),
});

export const cancelBookingSchema = z.object({
  reason: z.string().min(5, 'Cancellation reason must be at least 5 characters'),
});
