import { logger } from '../utils/logger.js';

/** Raised when a request body fails Zod validation (HTTP 400). */
export class ValidationError extends Error {
  constructor(message = 'Request validation failed', fields = []) {
    super(message);
    this.name = 'ValidationError';
    this.status = 400;
    this.code = 'VALIDATION_ERROR';
    this.fields = fields;
  }
}

/** Raised when the AI provider fails, times out or returns nothing usable (HTTP 502). */
export class UpstreamError extends Error {
  constructor(message = 'The AI service could not produce a response. Please try again.', options = {}) {
    super(message, options.cause ? { cause: options.cause } : undefined);
    this.name = 'UpstreamError';
    this.status = 502;
    this.code = 'UPSTREAM_AI_ERROR';
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `No route matches ${req.method} ${req.originalUrl}`,
    },
  });
}

// Express recognises error middleware by its four-argument signature.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof ValidationError) {
    return res.status(400).json({
      success: false,
      error: { code: err.code, message: err.message, fields: err.fields },
    });
  }

  if (err instanceof UpstreamError) {
    logger.error('Upstream AI failure', { message: err.message, cause: err.cause?.message?.slice(0, 300) });
    return res.status(502).json({
      success: false,
      error: { code: err.code, message: err.message },
    });
  }

  // body-parser errors (malformed JSON, oversized payload ...)
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request body is not valid JSON.',
        fields: [{ field: 'body', message: 'Malformed JSON' }],
      },
    });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large.' },
    });
  }
  const clientStatus = err?.status ?? err?.statusCode;
  if (Number.isInteger(clientStatus) && clientStatus >= 400 && clientStatus < 500) {
    return res.status(400).json({
      success: false,
      error: { code: 'BAD_REQUEST', message: 'The request could not be processed.' },
    });
  }

  logger.error('Unhandled error', { name: err?.name, message: err?.message, stack: err?.stack });
  return res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'Unexpected server error.' },
  });
}
