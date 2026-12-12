# ADR 0004: Integer Paise Money and Injected Clock

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

Floating-point currency arithmetic (`0.1 + 0.2`) introduces rounding drift, and wall-clock `new Date()` calls inside services make "exact start time" and "past event" tests flaky or slow.

## Decision

- Store all prices and booking totals in PostgreSQL as **integer paise** (`pricePaise`, `unitPricePaise`, `totalPricePaise`). Accept and return rupees (validated to at most 2 decimal places) at the HTTP boundary via `toPaise` and serialization helpers.
- Inject a `Clock` interface (`{ now(): Date }`) into `createApp({ clock })`, defaulting to `systemClock` in production. Both event visibility (`startsAt > now`) and booking/cancellation start-time checks compare against `clock.now()`.

## Consequences

- **Positive:** Exact integer totals, zero floating-point drift, and deterministic, sleep-free integration tests for exact-boundary start times and ordering.
- **Negative:** Every currency conversion must go through `toPaise` / `/ 100`, and time-dependent endpoints must accept the injected clock.
