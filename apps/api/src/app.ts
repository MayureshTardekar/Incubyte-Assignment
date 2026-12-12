import express from 'express';
import { createAuthRouter } from './modules/auth/auth.routes';

export function createApp() {
  const app = express();

  app.use(express.json());

  app.get('/api/health', (_request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  app.use('/api/auth', createAuthRouter());

  return app;
}
