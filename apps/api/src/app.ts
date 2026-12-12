import express from 'express';

export function createApp() {
  const app = express();

  app.get('/api/health', (_request, response) => {
    response.status(501).json({ message: 'Not implemented yet.' });
  });

  return app;
}
