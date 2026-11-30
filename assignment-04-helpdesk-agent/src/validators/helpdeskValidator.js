import { z } from 'zod';
import { parseBody } from './common.js';

export const helpdeskQuerySchema = z.object({
  query: z
    .string({ error: 'query is required' })
    .trim()
    .min(5, 'query must be at least 5 characters')
    .max(600, 'query must be at most 600 characters'),
  department: z
    .string()
    .trim()
    .min(2, 'department must be at least 2 characters')
    .max(80, 'department must be at most 80 characters')
    .optional(),
});

export const validateHelpdeskQuery = (body) => parseBody(helpdeskQuerySchema, body);
