import { z } from 'zod';
import { parseBody } from './common.js';

export const FOCUS_AREAS = ['salary', 'skills', 'roadmap', 'overview'];

export const careerInsightsSchema = z.object({
  targetRole: z
    .string({ error: 'targetRole is required' })
    .trim()
    .min(2, 'targetRole must be at least 2 characters')
    .max(100, 'targetRole must be at most 100 characters'),
  country: z
    .string({ error: 'country is required' })
    .trim()
    .min(2, 'country must be at least 2 characters')
    .max(80, 'country must be at most 80 characters'),
  focus: z.enum(FOCUS_AREAS, { error: `focus must be one of: ${FOCUS_AREAS.join(', ')}` }),
});

export const validateCareerInsights = (body) => parseBody(careerInsightsSchema, body);
