# ADR 0005: Consistent Error Contract and 400 vs 409 Semantics

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

Clients and automated tests need predictable error payloads and unambiguous HTTP status codes distinguishing invalid input from domain-state conflicts.

## Decision

All errors flow through one central Express error handler (`errorHandler` in `apps/api/src/middleware/error-handler.ts`) emitting `{ code, message, details? }`:

- `400 VALIDATION_ERROR`: malformed JSON, missing fields, non-integer or `< 1` ticket counts, inverted date/price search ranges.
- `401 UNAUTHORIZED`: missing/expired/invalid JWT, unknown/wrong login credentials.
- `403 FORBIDDEN`: non-admin calling admin routes, or user attempting to cancel another user's booking.
- `404 NOT_FOUND`: missing route, event, or booking.
- `409 CONFLICT` (`EVENT_CODE_TAKEN`, `EMAIL_ALREADY_EXISTS`, `INSUFFICIENT_SEATS`, `EVENT_ALREADY_STARTED`, `BOOKING_ALREADY_CANCELLED`): valid request blocked by current resource state.

## Consequences

- **Positive:** Frontend forms and `apiErrorMessage` display exact field or domain errors without brittle string parsing.
- **Negative:** Requires keeping Zod schemas and Prisma error mappings (`P2002`, `P2025`) aligned in the error middleware and services.
