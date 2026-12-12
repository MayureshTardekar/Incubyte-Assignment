# Requirements Traceability Matrix

Every requirement and business rule from the Incubyte Event Ticket Booking System assessment mapped to its implementation and automated test coverage.

## 1. Authentication & Authorization

| Requirement | Implementation | Test Verification |
|---|---|---|
| Register user (`POST /api/auth/register`) with hashed password & JWT, no hash returned | [`auth.routes.ts`](../apps/api/src/modules/auth/auth.routes.ts), [`auth.service.ts`](../apps/api/src/modules/auth/auth.service.ts), [`password.ts`](../apps/api/src/lib/password.ts) | `auth.test.ts` → `registers a user, hashes the password, and returns a token without secrets` |
| Email normalization & duplicate email conflict | [`auth.schemas.ts`](../apps/api/src/modules/auth/auth.schemas.ts), `registerUser` | `auth.test.ts` → `normalizes email casing and rejects a duplicate email with a clear conflict` |
| Prevent role escalation via public registration | `registerSchema.strict()` (rejects `role` field; DB default `USER`) | `auth.test.ts` → `does not allow a public registration to escalate its role` |
| Login (`POST /api/auth/login`) with timing-safe generic failure | `authenticateUser` in [`auth.service.ts`](../apps/api/src/modules/auth/auth.service.ts) | `auth.test.ts` → `logs in with valid credentials and rejects bad credentials generically` |
| Protect routes with Bearer JWT (`401`) & role guard (`403`) | [`authenticate.ts`](../apps/api/src/middleware/authenticate.ts), [`jwt.ts`](../apps/api/src/lib/jwt.ts) | `auth.test.ts` → `protects the current-user endpoint with a bearer token`; `hardening.test.ts` → expired/forged/deleted-user tokens |

## 2. Events & Search

| Requirement | Implementation | Test Verification |
|---|---|---|
| Admin-only event creation (`POST /api/events`) | `createEventsRouter`, `requireRole('ADMIN')`, `createEvent` | `events.test.ts` → `lets an admin create an event and returns the public shape`, `rejects guests and non-admin users from creating or changing events` |
| Unique event code on create and update (case-insensitive) | `eventCode` uppercase transform + `@unique` + `P2002` → `409 EVENT_CODE_TAKEN` | `events.test.ts` → `enforces case-insensitive uniqueness of the event code on create`, `allows an event to keep its own code but rejects another event code` |
| Upcoming events only (`GET /api/events`), sorted ascending | `listEvents` (`startsAt > now`), `includePast` admin-only | `events.test.ts` → `lists only upcoming events, sorted by start time, for authenticated users`, `shows past events to admins who explicitly ask for them` |
| Search & filter (`GET /api/events/search` & `/events`) | `listEventsQuerySchema`, `listEvents` (`q`/`name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`) | `events.test.ts` → `searches by text, venue, category, date range, and price range`, `rejects inverted search ranges with a 400` |
| Admin update (`PUT /api/events/:id`), delete (`DELETE /api/events/:id`), add seats (`POST /api/events/:id/add-seats`), optional `imageUrl` | `updateEvent`, `deleteEvent`, `addSeats`, `optionalImageUrl` | `events.test.ts` → partial update, empty/seat-edit rejection, cascading delete, `lets an admin add seats and validates the amount`, `stores, updates, clears, and validates optional event banner URLs` |

## 3. Bookings & Inventory Rules

| Requirement | Implementation | Test Verification |
|---|---|---|
| Book whole tickets ≥ 1 and ≤ `seatsAvailable`; invalid leaves seats unchanged | `bookTicketsSchema`, `createBooking` | `bookings.test.ts` → `rejects an invalid ticket count (...) without touching seats`, `rejects more tickets than are available and leaves seats untouched`, `rejects a booking once the event has sold out` |
| Cannot book events that have already started (`startsAt <= now`) | `createBooking` checks `event.startsAt <= now` inside transaction | `bookings.test.ts` → `rejects bookings for past events and events starting exactly now` |
| No overselling under concurrent bookings | Conditional `tx.event.updateMany` (`seatsAvailable >= tickets`) | `bookings.test.ts` → `never oversells the last seat when two bookings race` |
| Permanent price snapshot, booking timestamp, and status | `unitPricePaise`, `totalPricePaise`, `bookedAt`, `status` on `Booking` | `bookings.test.ts` → `books tickets, decrements seats, and snapshots the price and time`, `keeps the historical price after the event price changes` |
| View own bookings newest first (`GET /api/bookings/me`) | `listBookingsForUser` (`where: { userId }`, `bookedAt desc`) | `bookings.test.ts` → `lists only the current user bookings, newest first, with event details` |
| Cancel only by owner, only before start, only once, restoring seats | `cancelBooking` (`userId` check, `startsAt > now`, guarded `updateMany`, atomic `increment`) | `bookings.test.ts` → `lets the owner cancel before the start and restores seats exactly once`, `blocks anyone but the owner from cancelling, including admins`, `refuses cancellation once the event has started` |

## 4. Frontend SPA

| Requirement | Implementation | Test Verification |
|---|---|---|
| Register & Login forms + validation + reviewer demo shortcuts | `LoginPage.tsx`, `RegisterPage.tsx` | `LoginPage.test.tsx`, `RegisterPage.test.tsx`, `e2e/booking.spec.ts` |
| Protected & Admin route guards + 401 session logout | `guards.tsx`, `AuthProvider.tsx`, `api.ts` interceptor | `guards.test.tsx`, `api.test.ts` |
| Event discovery dashboard, search/filter bar, URL filter state, category/custom banners | `EventsPage.tsx`, `FilterBar.tsx`, `EventCard.tsx`, `banners.ts` | `FilterBar.test.tsx`, `EventCard.test.tsx`, `banners.test.ts` |
| Disabled Book button when sold out or started | `EventCard.tsx`, `isBookable` in `format.ts` | `EventCard.test.tsx`, `format.test.ts` |
| Booking dialog with stepper, live total, inline max-seat validation | `BookingDialog.tsx` | `BookingDialog.test.tsx`, `e2e/booking.spec.ts` |
| My Bookings view with conditional Cancel & confirmation modal | `MyBookingsPage.tsx`, `ConfirmDialog.tsx` | `MyBookingsPage.test.tsx`, `e2e/booking.spec.ts` |
| Admin CRUD, Add Seats UI & optional banner URL preview | `AdminEventsPage.tsx`, `EventFormDialog.tsx`, `AddSeatsDialog.tsx` | `EventFormDialog.test.tsx`, `e2e/booking.spec.ts` → `an admin can create, restock, and delete an event` |
