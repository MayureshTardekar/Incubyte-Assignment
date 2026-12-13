import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { systemClock, type Clock } from './lib/clock';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { createAuthRouter } from './modules/auth/auth.routes';
import { createBookingsRouter } from './modules/bookings/booking.routes';
import { createEventsRouter } from './modules/events/event.routes';

export interface AppOptions {
  clock?: Clock;
}

const allowedOrigins = Array.from(
  new Set([
    ...env.CORS_ORIGIN.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    ...[process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
      .filter((host): host is string => Boolean(host))
      .map((host) => `https://${host}`),
  ]),
);

const authRateLimit = rateLimit({
  windowMs: 60_000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: {
    code: 'RATE_LIMITED',
    message: 'Too many attempts. Please wait a minute and try again.',
  },
});

export function createApp(options: AppOptions = {}) {
  const clock = options.clock ?? systemClock;
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }

        callback(new Error(`Origin ${origin} is not allowed by CORS.`));
      },
    }),
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  app.use('/api/auth', authRateLimit, createAuthRouter());
  app.use('/api/events', createEventsRouter({ clock }));
  app.use('/api/bookings', createBookingsRouter({ clock }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
