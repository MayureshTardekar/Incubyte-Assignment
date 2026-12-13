# Test Report — Encore

Automated verification report covering backend integration tests, frontend React Testing Library tests, production builds, and Playwright end-to-end flows.

## Environment

- **Runtime:** Node.js `v22.20.0`, npm workspaces (`@encore/api`, `@encore/web`)
- **Database:** PostgreSQL 16 (`postgres:16-alpine` in Docker Compose on port `5433`, separate `encore_test` database)
- **CI Pipeline:** [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs `db:generate`, `lint`, `typecheck`, `db:deploy`, `test:coverage`, and `build` against a `postgres:16-alpine` service container via `workflow_dispatch`.
  *(Note: earlier `(red)` TDD commits intentionally fail tests as the documented Red step before each `(green)` implementation commit.)*

## Summary

| Check | Command | Result | Scope / Notes |
|---|---|---|---|
| ESLint | `npm run lint` | Passed (0 warnings) | `@encore/api` (`src`, `tests`) and `@encore/web` (`src`) |
| TypeScript | `npm run typecheck` | Passed | `tsc --noEmit` on API and Web |
| API Integration + Coverage | `npm run test:coverage -w @encore/api` | **53 / 53 passed** (5 files, `22.12s`) | Real Express app + Postgres test DB (`encore_test`) |
| Web Unit / RTL + Coverage | `npm run test:coverage -w @encore/web` | **35 / 35 passed** (12 files, `45.09s`) | Vitest + jsdom + Testing Library |
| Production Build | `npm run build` | Passed | API `tsc -p tsconfig.build.json` + Vite bundle (`7.07s`) |
| Playwright E2E | `npm run test:e2e` | **7 / 7 passed** (`49.3s`) | Real browser flows + visual screenshot capture |

---

## Backend Coverage (`@encore/api`)

Configured thresholds in `apps/api/vitest.config.ts`: **90% statements, 90% lines, 85% functions, 85% branches**.

- **5 test files passed, 53 tests passed:**
  - `tests/integration/health.test.ts` (1 test)
  - `tests/integration/auth.test.ts` (6 tests)
  - `tests/integration/events.test.ts` (22 tests — includes optional `imageUrl` validation, update, and clearing)
  - `tests/integration/bookings.test.ts` (19 tests — includes `Promise.all` last-seat concurrency race)
  - `tests/integration/hardening.test.ts` (5 tests — 404 JSON, malformed JSON, expired/forged/bad-role tokens, deleted user, CORS)

```text
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   94.41 |    87.97 |   95.45 |   94.41 |
 src               |    98.3 |    88.88 |     100 |    98.3 |
  app.ts           |    98.3 |    88.88 |     100 |    98.3 | 54
 src/config        |   82.35 |        0 |     100 |   82.35 |
  env.ts           |   82.35 |        0 |     100 |   82.35 | 17-19
 src/lib           |   98.63 |    85.71 |   81.81 |   98.63 |
  clock.ts         |     100 |      100 |       0 |     100 |
  errors.ts        |   95.23 |      100 |   83.33 |   95.23 | 14
  jwt.ts           |     100 |    91.66 |     100 |     100 | 34
  password.ts      |     100 |    66.66 |     100 |     100 | 8
  prisma.ts        |     100 |        0 |     100 |     100 | 8
 src/middleware    |   77.89 |     86.2 |     100 |   77.89 |
  authenticate.ts  |   93.02 |    92.85 |     100 |   93.02 | 42-44
  error-handler.ts |   65.38 |       80 |     100 |   65.38 | 33-45,55-60
 src/modules/auth  |   97.89 |    93.75 |     100 |   97.89 |
  auth.routes.ts   |     100 |      100 |     100 |     100 |
  auth.schemas.ts  |     100 |      100 |     100 |     100 |
  auth.service.ts  |      95 |       90 |     100 |      95 | 42-43
 modules/bookings  |   98.55 |    93.54 |     100 |   98.55 |
  booking.routes.ts|     100 |      100 |     100 |     100 |
  booking.schemas  |     100 |      100 |     100 |     100 |
  booking.service  |   98.14 |    92.59 |     100 |   98.14 | 124-125
 modules/events    |   95.56 |    86.84 |     100 |   95.56 |
  event.routes.ts  |     100 |      100 |     100 |     100 |
  event.schemas.ts |   98.16 |    90.47 |     100 |   98.16 | 40-41
  event.service.ts |   91.66 |    79.48 |     100 |   91.66 | ...13-114,124-129
```

---

## Frontend Coverage (`@encore/web`)

- **12 test files passed, 35 tests passed:**
  - `src/lib/banners.test.ts` (3 tests — category artwork resolution, custom URL override, broken-image fallback)
  - `src/lib/format.test.ts` (5 tests)
  - `src/lib/api.test.ts` (3 tests — 401 protected-route logout interceptor, login 401 bypass, error extraction)
  - `src/auth/guards.test.tsx` (4 tests — loading splash, redirect preserving target path, admin-only guard, authed redirect)
  - `src/components/EventCard.test.tsx` (4 tests — available, sold out, started disabled states, custom/category banner rendering)
  - `src/components/FilterBar.test.tsx` (2 tests — search, category, advanced filters, reset)
  - `src/components/BookingDialog.test.tsx` (4 tests — stepper bounds, live total, inline max-seat/whole-number validation, submit/error)
  - `src/components/admin/EventFormDialog.test.tsx` (2 tests — unsafe banner URL rejection, optional `imageUrl` create submission, edit prefill & `updateEvent` flow)
  - `src/pages/EventsPage.test.tsx` (1 test — loading stat placeholders and non-query filter empty-state recovery)
  - `src/pages/MyBookingsPage.test.tsx` (2 tests — conditional cancel visibility, `aria-pressed` filters, cancelled date/time, confirmation flow)
  - `src/pages/LoginPage.test.tsx` (3 tests — validation, server error display, demo credential fill)
  - `src/pages/RegisterPage.test.tsx` (2 tests — client validation rules, duplicate email feedback)

```text
All files          |   68.88 |    77.74 |   67.74 |   68.88 |
```

Core UI rule and helper modules reach **75%–100%** line coverage (`banners.ts` 100%, `format.ts` 100%, `guards.tsx` 100%, `BookingDialog.tsx` 100%, `EmptyState.tsx` 100%, `Skeletons.tsx` 100%, `EventCard.tsx` 99.03%, `EventFormDialog.tsx` 98.29%, `FilterBar.tsx` 97.67%, `LoginPage.tsx` 98.51%, `RegisterPage.tsx` 98.70%, `MyBookingsPage.tsx` 86.77%, `EventsPage.tsx` 75.43%).

---

## Playwright E2E (`npm run test:e2e`)

- **7 / 7 passed (`49.3s`)** against the full Vite + Express + PostgreSQL stack:
  1. `e2e/booking.spec.ts`: Member registers -> searches `Jazz` -> books 2 seats -> verifies in My Bookings -> cancels booking & confirms status flips to `Cancelled`.
  2. `e2e/booking.spec.ts`: Admin logs in -> navigates to Event Control Room -> creates event -> adds 5 seats (`25` -> `30`) -> deletes event.
  3. `e2e/screenshots.spec.ts` (5 specs): Verifies rendering and captures desktop & mobile screenshots in [`docs/screenshots/`](screenshots/).
