import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

// An empty string in .env (e.g. `LLM_MODEL=`) counts as "not set".
const withDefault = (fallback) =>
  z
    .string()
    .optional()
    .transform((value) => (value && value.trim() ? value.trim() : fallback));

const secret = (name) =>
  z
    .string({ error: `${name} is required` })
    .trim()
    .min(1, `${name} is required`);

const schema = z.object({
  GOOGLE_API_KEY: secret('GOOGLE_API_KEY'),
  TAVILY_API_KEY: secret('TAVILY_API_KEY'),
  LLM_MODEL: withDefault('gemini-3.5-flash-lite'),
  LLM_TIMEOUT_MS: withDefault('60000').pipe(z.coerce.number().int().min(1000)),
  PORT: withDefault('4006').pipe(z.coerce.number().int().min(1).max(65535)),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration. Copy .env.example to .env and fill it in:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.') || 'env'}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = Object.freeze(parsed.data);
