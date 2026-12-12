import { Router, type RequestHandler } from 'express';
import { authenticate } from '../../middleware/authenticate';

export function createBookingsRouter() {
  const router = Router();
  const notImplemented: RequestHandler = (_request, response) => {
    response.status(501).json({ message: 'Bookings are not implemented yet.' });
  };

  router.use(authenticate);
  router.get('/me', notImplemented);
  router.post('/:id/cancel', notImplemented);

  return router;
}
