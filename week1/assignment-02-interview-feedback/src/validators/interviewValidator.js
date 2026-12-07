import { z } from 'zod';
import { parseBody } from './common.js';

export const evaluateRequestSchema = z.object({
  jobTitle: z
    .string({ error: 'jobTitle is required' })
    .trim()
    .min(2, 'jobTitle must be at least 2 characters')
    .max(120, 'jobTitle must be at most 120 characters'),
  interviewQuestion: z
    .string({ error: 'interviewQuestion is required' })
    .trim()
    .min(10, 'interviewQuestion must be at least 10 characters')
    .max(500, 'interviewQuestion must be at most 500 characters'),
  candidateAnswer: z
    .string({ error: 'candidateAnswer is required' })
    .trim()
    .min(30, 'candidateAnswer must be at least 30 characters')
    .max(4000, 'candidateAnswer must be at most 4000 characters'),
  skillsToAssess: z
    .array(
      z.string().trim().min(1, 'skills cannot be empty strings').max(60, 'each skill must be at most 60 characters'),
      { error: 'skillsToAssess must be an array of strings' }
    )
    .max(8, 'skillsToAssess can list at most 8 skills')
    .optional(),
});

export const validateEvaluateRequest = (body) => parseBody(evaluateRequestSchema, body);
