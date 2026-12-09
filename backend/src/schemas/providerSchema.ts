import { z } from 'zod';

export const updateProviderProfileSchema = z.object({
  businessName: z.string().min(2).optional(),
  bio: z.string().min(10).optional(),
  experienceYears: z.number().int().min(0).max(50).optional(),
  serviceAreaRadiusKm: z.number().positive().max(100).optional(),
  city: z.string().min(2).optional(),
  serviceIds: z.array(z.string()).optional(),
});

export const updateAvailabilitySchema = z.object({
  schedule: z.array(
    z.object({
      dayOfWeek: z.number().int().min(0).max(6),
      startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Format HH:MM'),
      endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Format HH:MM'),
      slotDurationMinutes: z.number().int().min(15).max(180).default(60),
      isActive: z.boolean().default(true),
    })
  ),
});
