import { env } from './src/config/env.js';
import { createApp } from './src/app.js';
import { logger } from './src/utils/logger.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(`GadgetHub Market Comparison Agent listening on http://localhost:${env.PORT}`, { model: env.LLM_MODEL });
});

server.on('error', (err) => {
  logger.error('Server failed to start', { code: err.code, message: err.message });
  process.exit(1);
});

// Keep the process alive if something slips through; errors are logged, not fatal.
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason: String(reason) });
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    logger.info(`${signal} received, shutting down`);
    server.close(() => process.exit(0));
  });
}
