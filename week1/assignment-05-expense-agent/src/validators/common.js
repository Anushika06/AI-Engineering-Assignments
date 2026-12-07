import { ValidationError } from '../middleware/errorHandler.js';

/**
 * Run a Zod schema against a request body. Throws ValidationError (HTTP 400)
 * listing every failing field; returns the parsed, trimmed data otherwise.
 * Always called BEFORE any model or tool work.
 */
export function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {});
  if (result.success) {
    return result.data;
  }
  const fields = result.error.issues.map((issue) => ({
    field: issue.path.length ? issue.path.join('.') : 'body',
    message: issue.message,
  }));
  throw new ValidationError('Request validation failed', fields);
}
