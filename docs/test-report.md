# Test Report — Encore

Automated verification report covering backend integration tests, frontend React Testing Library tests, accessibility (`@axe-core/playwright`), responsive layout checks, production bundle telemetry, and Playwright end-to-end flows.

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
| API Integration + Coverage | `npm run test:coverage -w @encore/api` | **53 / 53 passed** (5 files, `20.08s`) | Real Express app + Postgres test DB (`encore_test`); unchanged since `v1-submission` |
| Web Unit / RTL + Coverage | `npm run test:coverage -w @encore/web` | **49 / 49 passed** (18 files, `80.19s`) | Vitest + jsdom + Testing Library |
| Production Build | `npm run build` | Passed | API `tsc -p tsconfig.build.json` + Vite split chunks (`5.19s`) |
| Playwright E2E + Axe + Responsive | `npm run test:e2e` | **10 / 10 passed** | Booking/admin E2E (2), Axe WCAG 2.1 AA & reduced-motion (1), 6-viewport overflow (1), canonical screenshots (6) |

---

## Backend Coverage (`@encore/api`)

Configured thresholds in `apps/api/vitest.config.ts`: **90% statements, 90% lines, 85% functions, 85% branches**. Backend source (`apps/api/src/`) remained frozen (`0` diff from `v1-submission`).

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

- **18 test files passed, 49 tests passed:**
  - `src/lib/banners.test.ts` (3 tests — `imageUrl > eventCode > category > generic` precedence, focal points, broken-image fallback)
  - `src/lib/calendar.test.ts` (3 tests — RFC 5545 CRLF, `, ; \ \n` escaping, UTF-8 safe 75-octet folding, stable booking UID)
  - `src/lib/format.test.ts` (5 tests — `formatINR`/`formatPrice` rupees, pinned `Asia/Kolkata` + `IST`, `toDateTimeLocal`, `isBookable`, `pluralize`)
  - `src/lib/routes.test.ts` (4 tests — open-redirect rejection on `//evil.com` & `javascript:`, category slug normalization)
  - `src/lib/api.test.ts` (3 tests — 401 protected-route logout interceptor, login 401 bypass, error extraction)
  - `src/auth/guards.test.tsx` (4 tests — loading splash, redirect preserving target path, admin-only guard, authed redirect)
  - `src/components/ticket/Barcode.test.tsx` (1 test — deterministic SVG bars + `aria-hidden="true"`)
  - `src/components/ErrorBoundary.test.tsx` (1 test — paper-styled error boundary hiding internal stacks)
  - `src/components/EventCard.test.tsx` (4 tests — available, sold out, started disabled states, custom/category artwork)
  - `src/components/FilterBar.test.tsx` (2 tests — search, category select & chips, advanced filters, reset)
  - `src/components/BookingDialog.test.tsx` (5 tests — stepper bounds, `MAX_BOOKING_TICKETS` (`1000`) cap, live INR total, validation alerts, submit/error)
  - `src/components/admin/EventFormDialog.test.tsx` (2 tests — unsafe URL rejection, local `/images/...` & `https://` URLs, create/edit flow)
  - `src/pages/LandingPage.test.tsx` (1 test — public CTAs, Mumbai/Goa copy honesty, `/login?next=/events?category=music` links)
  - `src/pages/EventsPage.test.tsx` (2 tests — loading stat placeholders, unknown category slug handling, non-`q` filter empty state)
  - `src/pages/MyBookingsPage.test.tsx` (3 tests — conditional cancel visibility, `aria-pressed` filters, `.ics` calendar export, confirmation flow)
  - `src/pages/AdminEventsPage.test.tsx` (1 test — backstage edit drawer trigger & honest cascade delete confirmation copy)
  - `src/pages/LoginPage.test.tsx` (3 tests — validation, server error display, demo credential chips)
  - `src/pages/RegisterPage.test.tsx` (2 tests — client validation rules, duplicate email feedback)

```text
All files          |   82.94 |    86.90 |   65.93 |   82.94 |
```

Helper/component coverage includes `format.ts` (`100%`), `banners.ts` (`100%`), `calendar.ts` (`100%`), `constants.ts` (`100%`), `EventCard.tsx` (`100%`), `AuthLayout.tsx` (`100%`), `LandingPage` & all landing sections (`100%`), `RegisterPage.tsx` (`99.3%`), `LoginPage.tsx` (`97.77%`), `FilterBar.tsx` (`97.48%`), `BookingDialog.tsx` (`97.36%`), `ConfirmDialog.tsx` (`97.14%`), and `EventFormDialog.tsx` (`93.12%`).

---

## Playwright E2E, Accessibility & Performance (`npm run test:e2e`)

- **10 / 10 passed** against the full Vite + Express + PostgreSQL stack:
  1. `e2e/booking.spec.ts`: Member registers from `/` -> searches `Jazz` -> books 2 seats -> verifies in My Bookings -> cancels booking & confirms status flips to `Cancelled`.
  2. `e2e/booking.spec.ts`: Admin logs in -> navigates to Event Control Room -> creates event -> adds 5 seats (`25` -> `30`) -> deletes event.
  3. `e2e/a11y-and-responsive.spec.ts`: Runs `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21aa`) with **0 critical/serious violations** across `/`, `/login`, `/events`, `BookingDialog`, `/bookings`, `/admin/events`, `EventFormDialog`, and `/404`; verifies paper theme computed tokens, `prefers-reduced-motion: reduce`, and **0 console/page errors**.
  4. `e2e/a11y-and-responsive.spec.ts`: Verifies **zero horizontal overflow** (`scrollWidth <= innerWidth`) at `320px`, `360px`, `390px`, `768px`, `1024px`, and `1440px`.
  5. `e2e/screenshots.spec.ts` (6 specs): Verifies image decode completion and captures desktop & mobile screenshots in [`docs/screenshots/`](screenshots/).

### Production Build Telemetry (`/` at `1440×900`, headless Chromium preview)

- **First Contentful Paint (FCP):** `208 ms`
- **Largest Contentful Paint (LCP):** `308 ms` (`hero-1600.webp`)
- **Cumulative Layout Shift (CLS):** `0`
- **Landing Initial Transfer:** `162.91 KB` gzipped (`index.html` `0.73 KB`, CSS `8.72 KB`, JS `153.46 KB`; lazy `AdminEventsPage` chunk `4.62 KB`), `385.6 KB` WebP images, `111.6 KB` Latin font subsets (`Fraunces Variable`, `Inter Variable`, `IBM Plex Mono`).
