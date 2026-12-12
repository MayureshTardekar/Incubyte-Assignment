import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { cancelBooking, listBookingsForUser, serializeBooking } from './booking.service';

export interface BookingsRouterOptions {
  clock: { now(): Date };
}

export function createBookingsRouter({ clock }: BookingsRouterOptions) {
  const router = Router();

  router.use(authenticate);

  router.get('/me', async (request, response) => {
    const bookings = await listBookingsForUser(request.user!.id);
    response.status(200).json({ bookings: bookings.map(serializeBooking) });
  });

  router.post('/:id/cancel', async (request, response) => {
    const booking = await cancelBooking({
      bookingId: request.params.id,
      userId: request.user!.id,
      now: clock.now(),
    });

    response.status(200).json({ booking: serializeBooking(booking) });
  });

  return router;
}
