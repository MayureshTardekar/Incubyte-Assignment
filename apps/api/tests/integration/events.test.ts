import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { createAdmin, createUser, futureDate, nearFutureDate, pastDate } from '../helpers/auth';
import { baseEvent } from '../helpers/events';

const clock = { now: () => new Date('2026-12-12T12:00:00.000Z') };
const app = () => createApp({ clock });

function createEvent(token: string, overrides: Record<string, unknown> = {}) {
  return request(app())
    .post('/api/events')
    .set('Authorization', `Bearer ${token}`)
    .send({ ...baseEvent, ...overrides });
}

describe('events', () => {
  it('lets an admin create an event and returns the public shape', async () => {
    const admin = await createAdmin();

    const response = await createEvent(admin.token, { eventCode: '  enc-001  ' });

    expect(response.status).toBe(201);
    expect(response.body.event).toMatchObject({
      eventCode: 'ENC-001',
      name: 'Sunburn Arena',
      venue: 'Mahalaxmi Lawns',
      category: 'concert',
      startsAt: futureDate,
      price: 1499.5,
      seatsAvailable: 120,
      imageUrl: null,
      soldOut: false,
    });
    expect(response.body.event.id).toEqual(expect.any(String));
    expect(response.body.event).not.toHaveProperty('pricePaise');
  });

  it('rejects guests and non-admin users from creating or changing events', async () => {
    const user = await createUser();

    const guest = await request(app()).post('/api/events').send(baseEvent);
    expect(guest.status).toBe(401);

    const nonAdmin = await createEvent(user.token);
    expect(nonAdmin.status).toBe(403);

    const created = await createEvent((await createAdmin()).token);
    expect(created.status).toBe(201);

    const updateAsUser = await request(app())
      .put(`/api/events/${created.body.event.id}`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ name: 'Hijacked' });
    expect(updateAsUser.status).toBe(403);

    const deleteAsUser = await request(app())
      .delete(`/api/events/${created.body.event.id}`)
      .set('Authorization', `Bearer ${user.token}`);
    expect(deleteAsUser.status).toBe(403);

    const addSeatsAsUser = await request(app())
      .post(`/api/events/${created.body.event.id}/add-seats`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ seats: 5 });
    expect(addSeatsAsUser.status).toBe(403);
  });

  it('enforces case-insensitive uniqueness of the event code on create', async () => {
    const admin = await createAdmin();
    await createEvent(admin.token, { eventCode: 'ENC-001' }).expect(201);

    const duplicate = await createEvent(admin.token, { eventCode: 'enc-001' });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.code).toBe('EVENT_CODE_TAKEN');

    const different = await createEvent(admin.token, { eventCode: 'ENC-002' });
    expect(different.status).toBe(201);
  });

  it.each([
    ['missing name', { name: undefined }, 'name'],
    ['blank venue', { venue: '   ' }, 'venue'],
    ['invalid category', { category: '' }, 'category'],
    ['unparseable date', { startsAt: 'not-a-date' }, 'startsAt'],
    ['zero price', { price: 0 }, 'price'],
    ['negative price', { price: -10 }, 'price'],
    ['fractional paise', { price: 10.999 }, 'price'],
    ['zero seats', { seatsAvailable: 0 }, 'seatsAvailable'],
    ['fractional seats', { seatsAvailable: 2.5 }, 'seatsAvailable'],
  ])('rejects %s with a field-level validation error', async (_label, overrides, field) => {
    const admin = await createAdmin();

    const response = await createEvent(admin.token, overrides);

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(response.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field })]),
    );
    expect(await prisma.event.count()).toBe(0);
  });

  it('lists only upcoming events, sorted by start time, for authenticated users', async () => {
    const admin = await createAdmin();
    const user = await createUser();

    await createEvent(admin.token, { eventCode: 'LATE', startsAt: nearFutureDate }).expect(201);
    await createEvent(admin.token, { eventCode: 'PAST', startsAt: pastDate }).expect(201);
    await createEvent(admin.token, { eventCode: 'SOON', startsAt: futureDate }).expect(201);

    const guest = await request(app()).get('/api/events');
    expect(guest.status).toBe(401);

    const response = await request(app())
      .get('/api/events')
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      'SOON',
      'LATE',
    ]);
  });

  it('shows past events to admins who explicitly ask for them', async () => {
    const admin = await createAdmin();
    await createEvent(admin.token, { eventCode: 'PAST', startsAt: pastDate }).expect(201);

    const user = await createUser();
    const forbidden = await request(app())
      .get('/api/events?includePast=true')
      .set('Authorization', `Bearer ${user.token}`);
    expect(forbidden.status).toBe(403);

    const response = await request(app())
      .get('/api/events?includePast=true')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode).toBe('PAST');
  });

  it('searches by text, venue, category, date range, and price range', async () => {
    const admin = await createAdmin();
    const user = await createUser();

    await createEvent(admin.token, {
      eventCode: 'JAZZ',
      name: 'Midnight Jazz',
      venue: 'Blue Note',
      category: 'music',
      startsAt: futureDate,
      price: 900,
    }).expect(201);
    await createEvent(admin.token, {
      eventCode: 'TECH',
      name: 'React Summit',
      venue: 'Grand Hall',
      category: 'conference',
      startsAt: nearFutureDate,
      price: 2500,
    }).expect(201);

    const authorize = (path: string) =>
      request(app()).get(path).set('Authorization', `Bearer ${user.token}`);

    const byName = await authorize('/api/events/search?q=jazz');
    expect(byName.body.events.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      'JAZZ',
    ]);

    const byNameAlias = await authorize('/api/events/search?name=react');
    expect(byNameAlias.body.events).toHaveLength(1);
    expect(byNameAlias.body.events[0].eventCode).toBe('TECH');

    const byVenue = await authorize('/api/events/search?venue=blue');
    expect(byVenue.body.events).toHaveLength(1);

    const byCategory = await authorize('/api/events/search?category=CONFERENCE');
    expect(byCategory.body.events).toHaveLength(1);
    expect(byCategory.body.events[0].eventCode).toBe('TECH');

    const byDate = await authorize(
      `/api/events/search?from=${encodeURIComponent('2027-01-01T00:00:00.000Z')}&to=${encodeURIComponent('2027-01-31T23:59:59.000Z')}`,
    );
    expect(byDate.body.events.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      'JAZZ',
    ]);

    const byPrice = await authorize('/api/events/search?minPrice=1000&maxPrice=3000');
    expect(byPrice.body.events.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      'TECH',
    ]);

    const combined = await authorize('/api/events/search?category=music&maxPrice=1000');
    expect(combined.body.events).toHaveLength(1);

    const none = await authorize('/api/events/search?q=zzzz');
    expect(none.body.events).toEqual([]);
  });

  it('rejects inverted search ranges with a 400', async () => {
    const user = await createUser();
    const authorize = (path: string) =>
      request(app()).get(path).set('Authorization', `Bearer ${user.token}`);

    const badDates = await authorize(
      `/api/events/search?from=${encodeURIComponent(futureDate)}&to=${encodeURIComponent(pastDate)}`,
    );
    expect(badDates.status).toBe(400);

    const badPrices = await authorize('/api/events/search?minPrice=500&maxPrice=100');
    expect(badPrices.status).toBe(400);

    const badDate = await authorize('/api/events/search?from=not-a-date');
    expect(badDate.status).toBe(400);

    const badPrice = await authorize('/api/events/search?minPrice=free');
    expect(badPrice.status).toBe(400);
  });

  it('partially updates an event and normalises its code', async () => {
    const admin = await createAdmin();
    const created = await createEvent(admin.token).expect(201);

    const response = await request(app())
      .put(`/api/events/${created.body.event.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ name: 'Sunburn Arena 2027', price: 1799, eventCode: ' enc-010 ' });

    expect(response.status).toBe(200);
    expect(response.body.event).toMatchObject({
      eventCode: 'ENC-010',
      name: 'Sunburn Arena 2027',
      price: 1799,
      venue: 'Mahalaxmi Lawns',
      seatsAvailable: 120,
    });
  });

  it('allows an event to keep its own code but rejects another event code', async () => {
    const admin = await createAdmin();
    const first = await createEvent(admin.token, { eventCode: 'ENC-001' }).expect(201);
    await createEvent(admin.token, { eventCode: 'ENC-002' }).expect(201);

    const ownCode = await request(app())
      .put(`/api/events/${first.body.event.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ eventCode: 'enc-001' });
    expect(ownCode.status).toBe(200);

    const takenCode = await request(app())
      .put(`/api/events/${first.body.event.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ eventCode: 'ENC-002' });
    expect(takenCode.status).toBe(409);
    expect(takenCode.body.code).toBe('EVENT_CODE_TAKEN');
  });

  it('rejects empty updates, seat edits, and unknown event ids', async () => {
    const admin = await createAdmin();
    const created = await createEvent(admin.token).expect(201);

    const empty = await request(app())
      .put(`/api/events/${created.body.event.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({});
    expect(empty.status).toBe(400);

    const seats = await request(app())
      .put(`/api/events/${created.body.event.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ seatsAvailable: 10 });
    expect(seats.status).toBe(400);

    const missing = await request(app())
      .put('/api/events/does-not-exist')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ name: 'Nope' });
    expect(missing.status).toBe(404);
  });

  it('deletes an event and its bookings', async () => {
    const admin = await createAdmin();
    const created = await createEvent(admin.token).expect(201);

    await prisma.booking.create({
      data: {
        userId: admin.user.id,
        eventId: created.body.event.id,
        tickets: 2,
        unitPricePaise: 149950,
        totalPricePaise: 299900,
      },
    });

    const response = await request(app())
      .delete(`/api/events/${created.body.event.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(response.status).toBe(204);

    const missing = await request(app())
      .delete(`/api/events/${created.body.event.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(missing.status).toBe(404);

    expect(await prisma.event.count()).toBe(0);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('lets an admin add seats and validates the amount', async () => {
    const admin = await createAdmin();
    const created = await createEvent(admin.token, { seatsAvailable: 10 }).expect(201);

    const response = await request(app())
      .post(`/api/events/${created.body.event.id}/add-seats`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ seats: 15 });

    expect(response.status).toBe(200);
    expect(response.body.event.seatsAvailable).toBe(25);

    for (const seats of [0, -5, 1.5, '5']) {
      const invalid = await request(app())
        .post(`/api/events/${created.body.event.id}/add-seats`)
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ seats });
      expect(invalid.status).toBe(400);
    }

    expect((await prisma.event.findUnique({ where: { id: created.body.event.id } }))?.seatsAvailable)
      .toBe(25);
  });

  it('stores, updates, clears, and validates optional event banner URLs', async () => {
    const admin = await createAdmin();

    const invalidUrl = await createEvent(admin.token, {
      eventCode: 'BAD-IMG',
      imageUrl: 'javascript:alert(1)',
    });
    expect(invalidUrl.status).toBe(400);
    expect(invalidUrl.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'imageUrl' })]),
    );

    const created = await createEvent(admin.token, {
      eventCode: 'BANNER-01',
      imageUrl: 'https://cdn.example.com/shows/sunburn.jpg',
    });
    expect(created.status).toBe(201);
    expect(created.body.event.imageUrl).toBe('https://cdn.example.com/shows/sunburn.jpg');

    const updated = await request(app())
      .put(`/api/events/${created.body.event.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ imageUrl: '/banners/concert.png' });
    expect(updated.status).toBe(200);
    expect(updated.body.event.imageUrl).toBe('/banners/concert.png');

    const cleared = await request(app())
      .put(`/api/events/${created.body.event.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ imageUrl: '' });
    expect(cleared.status).toBe(200);
    expect(cleared.body.event.imageUrl).toBeNull();
  });
});
