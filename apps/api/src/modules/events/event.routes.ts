import { Router, type RequestHandler } from 'express';
import type { Clock } from '../../lib/clock';
import { forbidden } from '../../lib/errors';
import { authenticate, requireRole } from '../../middleware/authenticate';
import { bookTicketsSchema } from '../bookings/booking.schemas';
import { createBooking, serializeBooking } from '../bookings/booking.service';
import {
  addSeatsSchema,
  createEventSchema,
  listEventsQuerySchema,
  updateEventSchema,
} from './event.schemas';
import {
  addSeats,
  createEvent,
  deleteEvent,
  listEvents,
  toEventResponse,
  updateEvent,
} from './event.service';

export interface EventsRouterOptions {
  clock: Clock;
}

export function createEventsRouter({ clock }: EventsRouterOptions) {
  const router = Router();

  router.use(authenticate);

  const respondWithList: RequestHandler = async (request, response) => {
    const query = listEventsQuerySchema.parse(request.query);

    if (query.includePast && request.user?.role !== 'ADMIN') {
      throw forbidden('Only administrators can include past events.');
    }

    const now = clock.now();
    const events = await listEvents(query, { now, includePast: query.includePast });

    response.status(200).json({ events: events.map((event) => toEventResponse(event, now)) });
  };

  router.get('/', respondWithList);
  router.get('/search', respondWithList);

  router.post('/', requireRole('ADMIN'), async (request, response) => {
    const input = createEventSchema.parse(request.body);
    const event = await createEvent(input);

    response.status(201).json({ event: toEventResponse(event, clock.now()) });
  });

  router.put('/:id', requireRole('ADMIN'), async (request, response) => {
    const input = updateEventSchema.parse(request.body);
    const event = await updateEvent(request.params.id, input);

    response.status(200).json({ event: toEventResponse(event, clock.now()) });
  });

  router.delete('/:id', requireRole('ADMIN'), async (request, response) => {
    await deleteEvent(request.params.id);
    response.status(204).send();
  });

  router.post('/:id/add-seats', requireRole('ADMIN'), async (request, response) => {
    const { seats } = addSeatsSchema.parse(request.body);
    const event = await addSeats(request.params.id, seats);

    response.status(200).json({ event: toEventResponse(event, clock.now()) });
  });

  router.post('/:id/book', async (request, response) => {
    const { tickets } = bookTicketsSchema.parse(request.body);
    const booking = await createBooking({
      userId: request.user!.id,
      eventId: request.params.id,
      tickets,
      now: clock.now(),
    });

    response.status(201).json({ booking: serializeBooking(booking) });
  });

  return router;
}
