import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().min(2, 'Category name is required').trim(),
  slug: z.string().min(2).toLowerCase().trim(),
  description: z.string().min(5, 'Description is required').trim(),
  icon: z.string().default('scissors'),
  imageUrl: z.string().url('Valid image URL is required'),
  sortOrder: z.number().int().default(0).optional(),
});

export const createServiceSchema = z.object({
  categoryId: z.string().min(1, 'Category ID is required'),
  name: z.string().min(2, 'Service name is required').trim(),
  slug: z.string().min(2).toLowerCase().trim(),
  description: z.string().min(10, 'Description must be at least 10 characters').trim(),
  durationMinutes: z.number().int().min(15, 'Duration must be at least 15 minutes'),
  basePrice: z.number().positive('Price must be greater than zero'),
  currency: z.string().default('INR'),
  imageUrl: z.string().url('Valid image URL is required'),
});

export const queryServicesSchema = z.object({
  category: z.string().optional().transform(v => (v === '' ? undefined : v)),
  search: z.string().optional().transform(v => (v === '' ? undefined : v)),
  location: z.string().optional().transform(v => (v === '' ? undefined : v)),
  city: z.string().optional().transform(v => (v === '' ? undefined : v)),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
  sortBy: z
    .enum(['price_asc', 'price_desc', 'name', 'duration', ''])
    .optional()
    .transform(v => (v === '' ? undefined : v)),
});


