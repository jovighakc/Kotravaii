import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
  role: z.enum(['Admin', 'Manager', 'Artisan']).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export const recordSchema = z.record(
  z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/),
  z.union([z.string().trim().max(500), z.number().finite(), z.boolean(), z.null()]),
).refine((value) => Object.keys(value).length > 0 && Object.keys(value).length <= 30, {
  message: 'A record must contain between 1 and 30 fields.',
});
