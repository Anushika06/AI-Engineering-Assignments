import { z } from 'zod';

/**
 * Shape the model must return (used with model.withStructuredOutput).
 * Kept free of transforms so it converts cleanly to a JSON schema for Gemini.
 */
export const evaluationSchema = z.object({
  overallScore: z
    .number()
    .min(1)
    .max(10)
    .describe('Overall quality of the answer as a whole number from 1 (very weak) to 10 (outstanding).'),
  strengths: z
    .array(z.string().min(3))
    .min(1)
    .max(5)
    .describe('Specific things the candidate did well, each tied to something they actually said.'),
  weaknesses: z
    .array(z.string().min(3))
    .min(1)
    .max(5)
    .describe('Specific gaps or problems in the answer, each tied to something said or missing.'),
  suggestions: z
    .array(z.string().min(3))
    .min(1)
    .max(5)
    .describe('Concrete, actionable improvements the candidate can apply next time.'),
  modelAnswer: z
    .string()
    .min(40)
    .describe('A strong example answer to the same question, written in first person, 90-180 words.'),
});
