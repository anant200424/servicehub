import { z } from 'zod';

export const createAddressSchema = z.object({
  label: z.string().default('Home').optional(),
  street: z.string().min(3, 'Street address is required').trim(),
  landmark: z.string().optional(),
  city: z.string().min(2, 'City is required').trim(),
  state: z.string().min(2, 'State is required').trim(),
  postalCode: z.string().min(4, 'Postal code is required').trim(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  isDefault: z.boolean().default(false).optional(),
});

export const updateAddressSchema = createAddressSchema.partial();
