import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { createAdmin, createUser, futureDate, pastDate } from '../helpers/auth';
import { baseEvent } from '../helpers/events';

let now = new Date('2026-12-12T12:00:00.000Z');
const clock = { now: () => now };
const app = () => createApp({ clock });

beforeEach(() => {
  now = new Date('2026-12-12T12:00:00.000Z');
});

async function makeEvent(token: string, overrides: Record<string, unknown> = {}) {
  const response = await request(app())
    .post('/api/events')
    .set('Authorization', `Bearer ${token}`)
    .send({ ...baseEvent, ...overrides })
    .expect(201);

  return response.body.event as { id: string; seatsAvailable: number };
}

function book(token: string, eventId: string, tickets: unknown) {
  return request(app())
    .post(`/api/events/${eventId}/book`)
    .set('Authorization', `Bearer ${token}`)
    .send({ tickets });
}

describe('bookings', () => {
  it('books tickets, decrements seats, and snapshots the price and time', async () => {
    const admin = await createAdmin();
    const user = await createUser();
    const event = await makeEvent(admin.token, { imageUrl: '/banners/concert.png' });

    const response = await book(user.token, event.id, 2);

    expect(response.status).toBe(201);
    expect(response.body.booking).toMatchObject({
      tickets: 2,
      unitPrice: 1499.5,
      totalPrice: 2999,
      status: 'confirmed',
      bookedAt: '2026-12-12T12:00:00.000Z',
      cancelledAt: null,
    });
    expect(response.body.booking.event).toMatchObject({
      id: event.id,
      eventCode: 'ENC-001',
      name: 'Sunburn Arena',
      startsAt: futureDate,
      imageUrl: '/banners/concert.png',
    });

    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(118);

    const stored = await prisma.booking.findUnique({
      where: { id: response.body.booking.id },
    });
    expect(stored).toMatchObject({
      userId: user.user.id,
      eventId: event.id,
      tickets: 2,
      unitPricePaise: 149950,
      totalPricePaise: 299900,
      status: 'confirmed',
    });
    expect(stored?.bookedAt.toISOString()).toBe('2026-12-12T12:00:00.000Z');
  });

  it('requires authentication to book', async () => {
    const admin = await createAdmin();
    const event = await makeEvent(admin.token);

    const response = await request(app())
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 1 });

    expect(response.status).toBe(401);
  });

  it.each([[0], [-1], [1.5], ['2'], [undefined], [null]])(
    'rejects an invalid ticket count (%s) without touching seats',
    async (tickets) => {
      const admin = await createAdmin();
      const user = await createUser();
      const event = await makeEvent(admin.token, { seatsAvailable: 10 });

      const response = await book(user.token, event.id, tickets);

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
      expect((await prisma.event.findUnique({ where: { id: event.id } }))?.seatsAvailable).toBe(10);
      expect(await prisma.booking.count()).toBe(0);
    },
  );

  it('rejects more tickets than are available and leaves seats untouched', async () => {
    const admin = await createAdmin();
    const user = await createUser();
    const event = await makeEvent(admin.token, { seatsAvailable: 3 });

    const response = await book(user.token, event.id, 4);

    expect(response.status).toBe(409);
    expect(response.body.code).toBe('INSUFFICIENT_SEATS');
    expect((await prisma.event.findUnique({ where: { id: event.id } }))?.seatsAvailable).toBe(3);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('rejects a booking once the event has sold out', async () => {
    const admin = await createAdmin();
    const user = await createUser();
    const event = await makeEvent(admin.token, { seatsAvailable: 1 });

    await book(user.token, event.id, 1).expect(201);

    const soldOut = await book(user.token, event.id, 1);
    expect(soldOut.status).toBe(409);
    expect(soldOut.body.code).toBe('INSUFFICIENT_SEATS');
    expect((await prisma.event.findUnique({ where: { id: event.id } }))?.seatsAvailable).toBe(0);

    const listing = await request(app())
      .get('/api/events')
      .set('Authorization', `Bearer ${user.token}`);
    expect(listing.body.events[0].soldOut).toBe(true);
  });

  it('rejects bookings for past events and events starting exactly now', async () => {
    const admin = await createAdmin();
    const user = await createUser();

    const past = await makeEvent(admin.token, { eventCode: 'PAST', startsAt: pastDate });
    const pastResponse = await book(user.token, past.id, 1);
    expect(pastResponse.status).toBe(409);
    expect(pastResponse.body.code).toBe('EVENT_ALREADY_STARTED');

    const exact = await makeEvent(admin.token, {
      eventCode: 'NOW',
      startsAt: '2026-12-12T12:00:00.000Z',
    });
    const exactResponse = await book(user.token, exact.id, 1);
    expect(exactResponse.status).toBe(409);
    expect(exactResponse.body.code).toBe('EVENT_ALREADY_STARTED');

    expect((await prisma.event.findUnique({ where: { id: past.id } }))?.seatsAvailable).toBe(120);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('returns 404 for an unknown event', async () => {
    const user = await createUser();

    const response = await book(user.token, 'missing-event', 1);

    expect(response.status).toBe(404);
    expect(response.body.code).toBe('NOT_FOUND');
  });

  it('never oversells the last seat when two bookings race', async () => {
    const admin = await createAdmin();
    const first = await createUser();
    const second = await createUser();
    const event = await makeEvent(admin.token, { seatsAvailable: 1 });

    const [a, b] = await Promise.all([
      book(first.token, event.id, 1),
      book(second.token, event.id, 1),
    ]);

    expect([a.status, b.status].sort()).toEqual([201, 409]);
    expect((await prisma.event.findUnique({ where: { id: event.id } }))?.seatsAvailable).toBe(0);
    expect(await prisma.booking.count({ where: { eventId: event.id } })).toBe(1);
  });

  it('lists only the current user bookings, newest first, with event details', async () => {
    const admin = await createAdmin();
    const owner = await createUser();
    const other = await createUser();
    const firstEvent = await makeEvent(admin.token, { eventCode: 'FIRST' });
    const secondEvent = await makeEvent(admin.token, {
      eventCode: 'SECOND',
      name: 'Second Show',
      startsAt: '2027-03-01T18:30:00.000Z',
    });

    await book(owner.token, firstEvent.id, 1).expect(201);
    now = new Date('2026-12-12T13:00:00.000Z');
    await book(owner.token, secondEvent.id, 3).expect(201);
    await book(other.token, firstEvent.id, 1).expect(201);

    const guest = await request(app()).get('/api/bookings/me');
    expect(guest.status).toBe(401);

    const response = await request(app())
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${owner.token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(2);
    expect(
      response.body.bookings.map((booking: { event: { eventCode: string } }) =>
        booking.event.eventCode,
      ),
    ).toEqual(['SECOND', 'FIRST']);
    expect(response.body.bookings[0]).toMatchObject({
      tickets: 3,
      unitPrice: 1499.5,
      totalPrice: 4498.5,
      status: 'confirmed',
      event: { name: 'Second Show', venue: 'Mahalaxmi Lawns', category: 'concert' },
    });
    expect(response.body.bookings[0].bookedAt).toBe('2026-12-12T13:00:00.000Z');
  });

  it('keeps the historical price after the event price changes', async () => {
    const admin = await createAdmin();
    const user = await createUser();
    const event = await makeEvent(admin.token);

    await book(user.token, event.id, 2).expect(201);

    await request(app())
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ price: 2000 })
      .expect(200);

    const response = await request(app())
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.body.bookings[0]).toMatchObject({
      unitPrice: 1499.5,
      totalPrice: 2999,
    });
  });

  it('lets the owner cancel before the start and restores seats exactly once', async () => {
    const admin = await createAdmin();
    const user = await createUser();
    const event = await makeEvent(admin.token, { seatsAvailable: 10 });

    const booking = await book(user.token, event.id, 4).expect(201);
    expect((await prisma.event.findUnique({ where: { id: event.id } }))?.seatsAvailable).toBe(6);

    const response = await request(app())
      .post(`/api/bookings/${booking.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe('cancelled');
    expect(response.body.booking.cancelledAt).toBe('2026-12-12T12:00:00.000Z');
    expect((await prisma.event.findUnique({ where: { id: event.id } }))?.seatsAvailable).toBe(10);

    const second = await request(app())
      .post(`/api/bookings/${booking.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${user.token}`);
    expect(second.status).toBe(409);
    expect(second.body.code).toBe('BOOKING_ALREADY_CANCELLED');
    expect((await prisma.event.findUnique({ where: { id: event.id } }))?.seatsAvailable).toBe(10);
  });

  it('blocks anyone but the owner from cancelling, including admins', async () => {
    const admin = await createAdmin();
    const owner = await createUser();
    const stranger = await createUser();
    const event = await makeEvent(admin.token);

    const booking = await book(owner.token, event.id, 2).expect(201);

    for (const token of [stranger.token, admin.token]) {
      const response = await request(app())
        .post(`/api/bookings/${booking.body.booking.id}/cancel`)
        .set('Authorization', `Bearer ${token}`);
      expect(response.status).toBe(403);
    }

    expect((await prisma.event.findUnique({ where: { id: event.id } }))?.seatsAvailable).toBe(118);
  });

  it('refuses cancellation once the event has started', async () => {
    const admin = await createAdmin();
    const user = await createUser();
    const event = await makeEvent(admin.token, {
      startsAt: '2026-12-12T14:00:00.000Z',
    });

    const booking = await book(user.token, event.id, 1).expect(201);
    now = new Date('2026-12-12T14:00:00.000Z');

    const response = await request(app())
      .post(`/api/bookings/${booking.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(409);
    expect(response.body.code).toBe('EVENT_ALREADY_STARTED');
    expect((await prisma.event.findUnique({ where: { id: event.id } }))?.seatsAvailable).toBe(119);
  });

  it('returns 404 for an unknown booking', async () => {
    const user = await createUser();

    const response = await request(app())
      .post('/api/bookings/not-a-booking/cancel')
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(404);
  });
});
