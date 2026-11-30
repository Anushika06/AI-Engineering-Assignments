import { z } from 'zod';
import { parseBody } from './common.js';

export const CATEGORIES = ['billing', 'technical', 'plan_change', 'other'];

export const supportQuerySchema = z.object({
  customerName: z
    .string({ error: 'customerName is required' })
    .trim()
    .min(2, 'customerName must be at least 2 characters')
    .max(80, 'customerName must be at most 80 characters'),
  accountNumber: z
    .string()
    .trim()
    .regex(/^TN\d{8}$/, 'accountNumber must look like TN followed by 8 digits, e.g. TN20481937')
    .optional(),
  category: z.enum(CATEGORIES, { error: `category must be one of: ${CATEGORIES.join(', ')}` }),
  issue: z
    .string({ error: 'issue is required' })
    .trim()
    .min(10, 'issue must be at least 10 characters')
    .max(1500, 'issue must be at most 1500 characters'),
});

export const validateSupportQuery = (body) => parseBody(supportQuerySchema, body);
