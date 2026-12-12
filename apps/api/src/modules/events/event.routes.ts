import { Router, type RequestHandler } from 'express';

export interface EventsRouterOptions {
  clock: { now(): Date };
}

export function createEventsRouter(_options: EventsRouterOptions) {
  const router = Router();
  const notImplemented: RequestHandler = (_request, response) => {
    response.status(501).json({ message: 'Events are not implemented yet.' });
  };

  router.post('/', notImplemented);
  router.get('/', notImplemented);
  router.get('/search', notImplemented);
  router.put('/:id', notImplemented);
  router.delete('/:id', notImplemented);
  router.post('/:id/add-seats', notImplemented);

  return router;
}
