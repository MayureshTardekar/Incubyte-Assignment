import { z } from 'zod';

const parseableDate = z
  .string()
  .trim()
  .min(1, 'Enter a date and time.')
  .refine((value) => !Number.isNaN(Date.parse(value)), 'Enter a valid date and time.');

const rupees = z
  .number({ invalid_type_error: 'Enter a ticket price in rupees.' })
  .finite('Enter a valid ticket price.')
  .positive('Ticket price must be greater than zero.')
  .max(10_000_000, 'Ticket price is too large.')
  .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, {
    message: 'Ticket price can have at most two decimal places.',
  });

const eventCode = z
  .string({ required_error: 'Event code is required.' })
  .trim()
  .min(2, 'Event code must be at least 2 characters.')
  .max(40, 'Event code must be 40 characters or fewer.')
  .transform((value) => value.toUpperCase());

const seats = z
  .number({ invalid_type_error: 'Seats must be a whole number.' })
  .int('Seats must be a whole number.')
  .positive('Seats must be at least 1.')
  .max(100_000, 'That is more seats than we can track.');

function isSafeImageUrl(value: string): boolean {
  if (value.startsWith('/') && !value.startsWith('//')) {
    return value.length > 1;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const optionalImageUrl = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
  z
    .string()
    .trim()
    .max(500, 'Banner URL must be 500 characters or fewer.')
    .refine(isSafeImageUrl, 'Enter a valid http(s) image URL or /path.')
    .nullable()
    .optional(),
);

export const createEventSchema = z
  .object({
    eventCode,
    name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
    venue: z.string().trim().min(2, 'Venue must be at least 2 characters.').max(160),
    category: z.string().trim().min(2, 'Category must be at least 2 characters.').max(40),
    startsAt: parseableDate,
    price: rupees,
    seatsAvailable: seats,
    imageUrl: optionalImageUrl,
  })
  .strict('Only event fields are accepted.');

export const updateEventSchema = z
  .object({
    eventCode: eventCode.optional(),
    name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120).optional(),
    venue: z.string().trim().min(2, 'Venue must be at least 2 characters.').max(160).optional(),
    category: z.string().trim().min(2, 'Category must be at least 2 characters.').max(40).optional(),
    startsAt: parseableDate.optional(),
    price: rupees.optional(),
    imageUrl: optionalImageUrl,
  })
  .strict('Only event details can be updated. Use add-seats to change inventory.')
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Provide at least one field to update.',
  });

export const addSeatsSchema = z
  .object({
    seats,
  })
  .strict('Only the number of seats is accepted.');

const optionalText = z.string().trim().max(160).optional();
const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);

export const listEventsQuerySchema = z
  .object({
    q: optionalText,
    name: optionalText,
    venue: optionalText,
    category: optionalText,
    from: z.preprocess(emptyToUndefined, parseableDate.optional()),
    to: z.preprocess(emptyToUndefined, parseableDate.optional()),
    minPrice: z.preprocess(
      emptyToUndefined,
      z.coerce.number().nonnegative('Minimum price cannot be negative.').optional(),
    ),
    maxPrice: z.preprocess(
      emptyToUndefined,
      z.coerce.number().nonnegative('Maximum price cannot be negative.').optional(),
    ),
    includePast: z
      .enum(['true', 'false'])
      .optional()
      .transform((value) => value === 'true'),
  })
  .refine(
    (value) =>
      !value.from || !value.to || new Date(value.from).getTime() <= new Date(value.to).getTime(),
    { message: 'The start of the range must be before its end.', path: ['from'] },
  )
  .refine(
    (value) => value.minPrice === undefined || value.maxPrice === undefined || value.minPrice <= value.maxPrice,
    { message: 'Minimum price cannot exceed maximum price.', path: ['minPrice'] },
  );

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;
