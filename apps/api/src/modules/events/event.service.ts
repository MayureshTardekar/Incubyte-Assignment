import { Prisma, type Event } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { conflict, notFound } from '../../lib/errors';
import type { ListEventsQuery } from './event.schemas';

export function toPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function toEventResponse(event: Event, now: Date) {
  return {
    id: event.id,
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    startsAt: event.startsAt.toISOString(),
    price: event.pricePaise / 100,
    seatsAvailable: event.seatsAvailable,
    imageUrl: event.imageUrl ?? null,
    soldOut: event.seatsAvailable === 0,
    hasStarted: event.startsAt.getTime() <= now.getTime(),
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  };
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

function isMissingRecord(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
}

export async function createEvent(input: {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  price: number;
  seatsAvailable: number;
  imageUrl?: string | null;
}): Promise<Event> {
  try {
    return await prisma.event.create({
      data: {
        eventCode: input.eventCode,
        name: input.name,
        venue: input.venue,
        category: input.category,
        startsAt: new Date(input.startsAt),
        pricePaise: toPaise(input.price),
        seatsAvailable: input.seatsAvailable,
        imageUrl: input.imageUrl ?? null,
      },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw conflict('An event with that code already exists.', 'EVENT_CODE_TAKEN');
    }

    throw error;
  }
}

export async function updateEvent(
  id: string,
  input: Partial<{
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    imageUrl: string | null;
  }>,
): Promise<Event> {
  const data: Prisma.EventUpdateInput = {};

  if (input.eventCode !== undefined) data.eventCode = input.eventCode;
  if (input.name !== undefined) data.name = input.name;
  if (input.venue !== undefined) data.venue = input.venue;
  if (input.category !== undefined) data.category = input.category;
  if (input.startsAt !== undefined) data.startsAt = new Date(input.startsAt);
  if (input.price !== undefined) data.pricePaise = toPaise(input.price);
  if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl;

  try {
    return await prisma.event.update({ where: { id }, data });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw conflict('An event with that code already exists.', 'EVENT_CODE_TAKEN');
    }

    if (isMissingRecord(error)) {
      throw notFound('Event not found.');
    }

    throw error;
  }
}

export async function deleteEvent(id: string): Promise<void> {
  try {
    await prisma.event.delete({ where: { id } });
  } catch (error) {
    if (isMissingRecord(error)) {
      throw notFound('Event not found.');
    }

    throw error;
  }
}

export async function addSeats(id: string, seats: number): Promise<Event> {
  try {
    return await prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
  } catch (error) {
    if (isMissingRecord(error)) {
      throw notFound('Event not found.');
    }

    throw error;
  }
}

export async function listEvents(
  query: ListEventsQuery,
  options: { now: Date; includePast: boolean },
): Promise<Event[]> {
  const where: Prisma.EventWhereInput = {};
  const startsAt: Prisma.DateTimeFilter = {};

  if (!options.includePast) {
    startsAt.gt = options.now;
  }
  if (query.from) startsAt.gte = new Date(query.from);
  if (query.to) startsAt.lte = new Date(query.to);
  if (Object.keys(startsAt).length > 0) where.startsAt = startsAt;

  const text = query.q ?? query.name;
  if (text) {
    where.OR = [
      { name: { contains: text, mode: 'insensitive' } },
      { venue: { contains: text, mode: 'insensitive' } },
      { category: { contains: text, mode: 'insensitive' } },
    ];
  }

  if (query.venue) where.venue = { contains: query.venue, mode: 'insensitive' };
  if (query.category) where.category = { contains: query.category, mode: 'insensitive' };
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.pricePaise = {
      ...(query.minPrice !== undefined ? { gte: toPaise(query.minPrice) } : {}),
      ...(query.maxPrice !== undefined ? { lte: toPaise(query.maxPrice) } : {}),
    };
  }

  return prisma.event.findMany({
    where,
    orderBy: [{ startsAt: 'asc' }, { createdAt: 'asc' }],
    take: 200,
  });
}
