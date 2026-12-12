import { z } from 'zod';

export const bookTicketsSchema = z
  .object({
    tickets: z
      .number({ invalid_type_error: 'Tickets must be a whole number.' })
      .int('Tickets must be a whole number.')
      .positive('Book at least one ticket.')
      .max(1000, 'That is too many tickets for one booking.'),
  })
  .strict('Only the ticket count is accepted.');
