import { z } from 'zod';
import { parseBody } from './common.js';

export const compareRequestSchema = z.object({
  productNeed: z
    .string({ error: 'productNeed is required' })
    .trim()
    .min(5, 'productNeed must be at least 5 characters')
    .max(300, 'productNeed must be at most 300 characters'),
  budget: z
    .number({ error: 'budget must be a number' })
    .positive('budget must be greater than 0')
    .max(10_000_000, 'budget must be at most 10,000,000'),
  priorities: z
    .array(z.string().trim().min(2, 'each priority must be at least 2 characters').max(60, 'each priority must be at most 60 characters'), {
      error: 'priorities must be an array of strings',
    })
    .max(5, 'priorities can list at most 5 items')
    .optional(),
});

export const validateCompareRequest = (body) => parseBody(compareRequestSchema, body);
