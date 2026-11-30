import express from 'express';
import apiRouter from './routes/index.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(express.json({ limit: '50kb' }));
  app.use(requestLogger);

  app.use('/v1', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
