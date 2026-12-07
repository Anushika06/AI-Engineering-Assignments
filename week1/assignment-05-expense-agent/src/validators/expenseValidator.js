import { z } from 'zod';
import { parseBody } from './common.js';

export const expenseChatSchema = z.object({
  message: z
    .string({ error: 'message is required' })
    .trim()
    .min(3, 'message must be at least 3 characters')
    .max(500, 'message must be at most 500 characters'),
});

export const validateExpenseChat = (body) => parseBody(expenseChatSchema, body);
