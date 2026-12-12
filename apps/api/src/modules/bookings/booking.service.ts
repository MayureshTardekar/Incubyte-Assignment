import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { conflict, forbidden, notFound } from '../../lib/errors';

type BookingWithEvent = Prisma.BookingGetPayload<{ include: { event: true } }>;

export function serializeBooking(booking: BookingWithEvent) {
  return {
    id: booking.id,
    tickets: booking.tickets,
    unitPrice: booking.unitPricePaise / 100,
    totalPrice: booking.totalPricePaise / 100,
    status: booking.status,
    bookedAt: booking.bookedAt.toISOString(),
    cancelledAt: booking.cancelledAt?.toISOString() ?? null,
    event: {
      id: booking.event.id,
      eventCode: booking.event.eventCode,
      name: booking.event.name,
      venue: booking.event.venue,
      category: booking.event.category,
      startsAt: booking.event.startsAt.toISOString(),
      price: booking.event.pricePaise / 100,
      seatsAvailable: booking.event.seatsAvailable,
      imageUrl: booking.event.imageUrl ?? null,
    },
  };
}

export async function createBooking(input: {
  userId: string;
  eventId: string;
  tickets: number;
  now: Date;
}): Promise<BookingWithEvent> {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: input.eventId } });

    if (!event) {
      throw notFound('Event not found.');
    }

    if (event.startsAt.getTime() <= input.now.getTime()) {
      throw conflict('This event has already started.', 'EVENT_ALREADY_STARTED');
    }

    // A single conditional update is the seat lock: Postgres re-evaluates the
    // predicate after waiting on a competing row lock, so the loser gets 0 rows.
    const claimed = await tx.event.updateMany({
      where: {
        id: input.eventId,
        seatsAvailable: { gte: input.tickets },
      },
      data: { seatsAvailable: { decrement: input.tickets } },
    });

    if (claimed.count === 0) {
      throw conflict(
        event.seatsAvailable === 0
          ? 'This event is sold out.'
          : `Only ${event.seatsAvailable} ${
              event.seatsAvailable === 1 ? 'seat is' : 'seats are'
            } available for this event.`,
        'INSUFFICIENT_SEATS',
      );
    }

    return tx.booking.create({
      data: {
        userId: input.userId,
        eventId: input.eventId,
        tickets: input.tickets,
        unitPricePaise: event.pricePaise,
        totalPricePaise: event.pricePaise * input.tickets,
        status: 'confirmed',
        bookedAt: input.now,
      },
      include: { event: true },
    });
  });
}

export async function listBookingsForUser(userId: string): Promise<BookingWithEvent[]> {
  return prisma.booking.findMany({
    where: { userId },
    orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
    include: { event: true },
  });
}

export async function cancelBooking(input: {
  bookingId: string;
  userId: string;
  now: Date;
}): Promise<BookingWithEvent> {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: input.bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw notFound('Booking not found.');
    }

    if (booking.userId !== input.userId) {
      throw forbidden('You can only cancel your own bookings.');
    }

    if (booking.status === 'cancelled') {
      throw conflict('This booking is already cancelled.', 'BOOKING_ALREADY_CANCELLED');
    }

    if (booking.event.startsAt.getTime() <= input.now.getTime()) {
      throw conflict('This event has already started.', 'EVENT_ALREADY_STARTED');
    }

    const cancelled = await tx.booking.updateMany({
      where: { id: input.bookingId, status: 'confirmed' },
      data: { status: 'cancelled', cancelledAt: input.now },
    });

    if (cancelled.count === 0) {
      throw conflict('This booking is already cancelled.', 'BOOKING_ALREADY_CANCELLED');
    }

    await tx.event.update({
      where: { id: booking.eventId },
      data: { seatsAvailable: { increment: booking.tickets } },
    });

    return tx.booking.findUniqueOrThrow({
      where: { id: input.bookingId },
      include: { event: true },
    });
  });
}
