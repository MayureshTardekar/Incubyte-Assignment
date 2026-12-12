# ADR 0003: Atomic Seat Claims and Immutable Price Snapshots

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

Ticket bookings must never oversell seats under concurrent requests, must reject bookings after an event starts, must allow cancellation only once before start, and must preserve historical booking prices if an admin later edits an event's ticket price.

## Decision

1. Wrap `createBooking` and `cancelBooking` in `prisma.$transaction`.
2. Claim seats with a conditional atomic update (`prisma.event.updateMany({ where: { id, seatsAvailable: { gte: tickets } }, data: { seatsAvailable: { decrement: tickets } } })`) and inspect `claimed.count`. If two requests race for the last seat, PostgreSQL locks the row for the first transaction and re-evaluates the `seatsAvailable >= tickets` predicate for the second, resulting in `claimed.count === 0` (`409 INSUFFICIENT_SEATS`).
3. Snapshot `unitPricePaise` and `totalPricePaise` on the `Booking` row at booking time.
4. Guard cancellation with a conditional `prisma.booking.updateMany({ where: { id, status: 'confirmed' }, data: { status: 'cancelled', cancelledAt } })` before incrementing `seatsAvailable`.

## Consequences

- **Positive:** Prevents double-booking and double-cancellation races at the database level without manual distributed locks, and keeps historical receipts accurate when event prices change.
- **Negative:** Deleting an event uses `onDelete: Cascade` on `Booking.eventId`, which removes booking history for deleted events (a production system would soft-delete events instead).
