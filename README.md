# Encore

**Find your next night out.** A full-stack event ticket booking system built test-first with Node.js, TypeScript, Express 5, Prisma, PostgreSQL, React 19, and Tailwind CSS v4.

> Built for the Incubyte Software Craftsperson assessment with Red–Green TDD commits, atomic seat-inventory transactions, deterministic clock testing, and full AI transparency.
>
> **Live Demo:** [https://incubyte-assignment-three.vercel.app](https://incubyte-assignment-three.vercel.app) *(Vercel Services + Supabase PostgreSQL)*

![Encore Dashboard](docs/screenshots/02-dashboard.png)

---

## Features

- **Authentication & Roles:** Visitor registration (`USER` role enforced server-side), login with `bcryptjs` + JWT Bearer tokens, reviewer demo shortcuts, route guards, and automatic `401` session-expiry logout.
- **Event Discovery & Search:** Authenticated upcoming events dashboard sorted chronologically (`startsAt > now`), URL-synced search/filters across name, venue, category, date range, and price range, bespoke category event banners (with optional per-event custom URL override), plus disabled booking states with clear reasons for sold-out or started shows.
- **Atomic Ticket Booking:** Transactional seat reservation (`updateMany` with `seatsAvailable >= tickets`) preventing overselling under concurrent requests, immutable unit/total price snapshots, and live inline booking validation.
- **My Bookings & Cancellation:** Scoped booking history with status tabs (`All`, `Confirmed`, `Cancelled`), confirmation modal, owner-only pre-start single cancellation, and atomic seat restoration.
- **Admin Control Room:** Lazy-loaded admin interface to create, edit, and delete events (including past-event visibility via `includePast=true`) and top up seat inventory via `add-seats`.

<details>
<summary>More screenshots (Login, Booking Dialog, My Bookings, Admin Control Room, Mobile)</summary>

| Login | Booking Dialog |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Booking Dialog](docs/screenshots/03-booking-dialog.png) |

| My Bookings | Admin Control Room |
|---|---|
| ![My Bookings](docs/screenshots/04-my-bookings.png) | ![Admin Events](docs/screenshots/05-admin-events.png) |

| Admin Create / Edit Event | Mobile Dashboard |
|---|---|
| ![Admin Event Form](docs/screenshots/06-admin-event-form.png) | ![Mobile Dashboard](docs/screenshots/07-mobile-dashboard.png) |

</details>

---

## Tech Stack & Architecture

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, TanStack Query v5, React Router v7, Axios, Lucide icons, Sonner toasts (`@fontsource-variable/space-grotesk` & `inter`).
- **Backend:** Node.js 22, TypeScript, Express 5, Prisma 6, PostgreSQL 16, Zod, `jsonwebtoken`, `bcryptjs`, Helmet, CORS, `express-rate-limit`.
- **Testing:** Vitest, Supertest, Testing Library (`jsdom`), `@vitest/coverage-v8`, Playwright.

```mermaid
flowchart LR
  B[React 19 SPA<br/>Vite / Vercel] -->|HTTPS /api + Bearer JWT| E[Express 5 API<br/>Vercel Services · Optional Render]
  E --> M[Auth & Role Middleware<br/>JWT + Zod]
  M --> S[Services & Transactions<br/>Clock + Integer Paise]
  S --> P[Prisma Client]
  P --> D[(PostgreSQL 16<br/>Docker local/CI · Supabase prod)]
```

---

## Quick Start (Local Docker)

### Prerequisites

- **Node.js >= 20** (tested on `v22.20.0`)
- **Docker Desktop** (for PostgreSQL 16 on port `5433`, plus `encore_test` test DB)

### Setup & Run

```bash
# 1. Start PostgreSQL (creates both `encore` and `encore_test` databases)
docker compose up -d db

# 2. Install workspace dependencies
npm ci

# 3. Configure environment variables
cp .env.example apps/api/.env
# On Windows PowerShell: Copy-Item .env.example apps/api/.env

# 4. Run database migrations and seed demo accounts & events
npm run db:migrate
npm run db:seed

# 5. Start API (http://localhost:4000/api) and Web (http://localhost:5173)
npm run dev
```

Open **http://localhost:5173** in your browser.

### Demo Accounts

| Role | Email | Password | Notes |
|---|---|---|---|
| **Admin** | `admin@encore.dev` | `Admin@1234` | Full event CRUD, `add-seats`, and past-event view |
| **Member** | `demo@encore.dev` | `Demo@1234` | Browse, search, book, and cancel own bookings |

---

## Environment Variables

See [`.env.example`](.env.example) and [`apps/api/.env.example`](apps/api/.env.example).

| Variable | App | Default / Example | Purpose |
|---|---|---|---|
| `NODE_ENV` | API | `development` | `development`, `test`, or `production` |
| `PORT` | API | `4000` | Express server port (proxied by Vite `/api`) |
| `DATABASE_URL` | API | `postgresql://encore:encore@127.0.0.1:5433/encore?schema=public` | Runtime Postgres connection (or Supabase pooler) |
| `DIRECT_URL` | API | `postgresql://encore:encore@127.0.0.1:5433/encore?schema=public` | Direct Postgres URL for Prisma migrations |
| `JWT_SECRET` | API | *(min 16 chars)* | HMAC secret for signing access tokens |
| `JWT_EXPIRES_IN` | API | `7d` | Token TTL |
| `CORS_ORIGIN` | API | `http://localhost:5173` | Comma-separated allowed browser origins |
| `VITE_API_URL` | Web | `/api` | Override in production (`https://<api-host>/api`) |

---

## API Reference

Base URL: `/api`. All protected endpoints expect `Authorization: Bearer <jwt>`. Monetary amounts are rupees in JSON (`number`, max 2 decimals) and stored as integer paise in PostgreSQL.

| Method | Path | Access | Success | Description |
|---|---|---|---|---|
| `GET` | `/health` | Public | `200` | Health probe (`{ status: "ok" }`) |
| `POST` | `/auth/register` | Public | `201` | Register `USER`, return `{ token, user }` |
| `POST` | `/auth/login` | Public | `200` | Authenticate user, return `{ token, user }` |
| `GET` | `/auth/me` | Authenticated | `200` | Current authenticated user |
| `GET` | `/events` | Authenticated | `200` | Upcoming events sorted ascending (`includePast=true` admin-only) |
| `GET` | `/events/search` | Authenticated | `200` | Filter by `q` (`name`), `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| `POST` | `/events` | Admin | `201` | Create event (normalizes & enforces unique `eventCode`; optional `imageUrl`) |
| `PUT` | `/events/:id` | Admin | `200` | Partial update of event details (excludes `seatsAvailable`; optional `imageUrl`) |
| `DELETE` | `/events/:id` | Admin | `204` | Delete event and cascade its bookings |
| `POST` | `/events/:id/add-seats` | Admin | `200` | Increment `seatsAvailable` by positive integer `{ seats }` |
| `POST` | `/events/:id/book` | Authenticated | `201` | Atomically book `{ tickets }` seats, snapshot price/time |
| `GET` | `/bookings/me` | Authenticated | `200` | Current user's bookings, newest first |
| `POST` | `/bookings/:id/cancel` | Owner | `200` | Cancel once before `startsAt`, restore seats atomically |

<details>
<summary>Example curl requests</summary>

```bash
# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@encore.dev","password":"Demo@1234"}'

# Search upcoming music events under ₹1500
curl "http://localhost:4000/api/events/search?category=music&maxPrice=1500" \
  -H "Authorization: Bearer <TOKEN>"

# Book 2 tickets
curl -X POST http://localhost:4000/api/events/<EVENT_ID>/book \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"tickets":2}'
```

</details>

---

## Business Rules & Error Contract

Every error returns a uniform JSON envelope: `{ "code": "...", "message": "...", "details?": [...] }`.

- **`400 VALIDATION_ERROR`**: Malformed JSON, missing/invalid fields, non-integer or `< 1` ticket counts, inverted `from > to` or `minPrice > maxPrice` search ranges, or `role` supplied during registration.
- **`401 UNAUTHORIZED`**: Missing, expired, or forged JWT; invalid login credentials; deleted user.
- **`403 FORBIDDEN`**: Non-admin calling admin endpoints (`POST/PUT/DELETE /events`, `add-seats`, `includePast=true`) or cancelling another user's booking (including admins).
- **`404 NOT_FOUND`**: Unknown route, event ID, or booking ID.
- **`409 CONFLICT`**:
  - `EMAIL_ALREADY_EXISTS`: Duplicate account email (case-insensitive).
  - `EVENT_CODE_TAKEN`: Duplicate `eventCode` on create or update (case-insensitive).
  - `INSUFFICIENT_SEATS`: Requested tickets exceed `seatsAvailable` or event is sold out (including concurrent last-seat races).
  - `EVENT_ALREADY_STARTED`: Booking or cancelling when `startsAt <= now`.
  - `BOOKING_ALREADY_CANCELLED`: Repeated cancellation attempt; seats are restored at most once.

---

## Testing & TDD Discipline

```bash
npm run lint           # ESLint (--max-warnings 0) across API and Web
npm run typecheck      # Strict TypeScript checks
npm test               # API integration suite + Web RTL suite
npm run test:coverage  # Enforces API coverage thresholds (90% lines/stmts, 85% branches/funcs)
npm run test:e2e       # Playwright end-to-end flows
```

- **Backend (`@encore/api`):** **53 integration tests** across 5 suites running against real PostgreSQL (`encore_test`), achieving **94.37% statements/lines, 87.91% branches, 95.45% functions** — including a `Promise.all` concurrency test proving two simultaneous bookings for the last seat never oversell.
- **Frontend (`@encore/web`):** **35 tests** across 12 suites covering booking dialog validation & totals, My Bookings cancel eligibility & ARIA tabs, EventsPage filter empty-states & loading states, route guards, auth forms, filter bar, event card disabled states, category/custom banner fallback, admin create/edit event form validation, and the 401 session interceptor.
- **E2E (`e2e/`):** **7 Playwright tests** covering end-to-end registration/booking/cancellation, admin CRUD/restock, and desktop/mobile screenshots.
- **TDD commit history:** Backend features were built with separate `(red)` failing test commits followed by `(green)` implementation commits. *Note: `(red)` commits intentionally fail CI because they record the failing test step prior to implementation.*

See [`docs/test-report.md`](docs/test-report.md) and [`docs/requirements-traceability.md`](docs/requirements-traceability.md) for full details.

---

## CI/CD & Deployment (Vercel + Supabase)

- **Single-Project Deployment (Vercel + Supabase):**
  - **Live URL:** [https://incubyte-assignment-three.vercel.app](https://incubyte-assignment-three.vercel.app)
  - **Database:** Managed PostgreSQL on **Supabase** (`DATABASE_URL` using the Session/Transaction Pooler, `DIRECT_URL` using the direct Postgres connection string). Custom JWT + `bcryptjs` auth remains inside Express rather than Supabase Auth so all assessed backend rules stay in our API.
  - **Web + API on Vercel:** [`vercel.json`](vercel.json) configures Vercel Services (`web` Vite SPA in `apps/web` + `api` Express service in `apps/api` via [`apps/api/src/index.ts`](apps/api/src/index.ts)) on the same domain, eliminating cross-origin CORS friction (`VITE_API_URL` defaults to `/api`).
  - **Optional Standalone API:** [`render.yaml`](render.yaml) is also included if you ever prefer hosting `@encore/api` as a long-running Node service separately.
- **GitHub Actions Workflow ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)):** Configured with `postgres:16-alpine` to run `db:generate`, `lint`, `typecheck`, `db:deploy`, `test:coverage`, and `build` via manual `workflow_dispatch` (kept manual so pushes do not fail on accounts with GitHub Actions disabled).

---

## Project Structure

```text
encore/
├── apps/
│   ├── api/                 # Express 5 + Prisma + PostgreSQL REST API
│   │   ├── prisma/          # schema.prisma, migrations/, seed.ts
│   │   ├── src/             # app.ts, server.ts, config/, lib/, middleware/, modules/
│   │   └── tests/           # Postgres test harness + integration specs
│   └── web/                 # React 19 + Vite + Tailwind CSS v4 SPA
│       └── src/             # auth/, components/, lib/, pages/, test/
├── docker/init.sql          # Creates encore_test database on container init
├── docs/
│   ├── adr/                 # Architecture Decision Records (0001–0006)
│   ├── screenshots/         # Desktop & mobile screenshots
│   ├── requirements-traceability.md
│   └── test-report.md
├── e2e/                     # Playwright specs + screenshot generator
├── prompts/                 # Raw AI session exports (never summarized)
├── .github/workflows/ci.yml
├── docker-compose.yml
├── render.yaml
└── vercel.json
```

---

## Key Decisions & Documented Assumptions

Architecture decisions are recorded in [`docs/adr/`](docs/adr/):
- [0001: Express, Prisma, and PostgreSQL Stack](docs/adr/0001-express-prisma-postgresql-stack.md)
- [0002: Custom JWT Auth Instead of Supabase Auth](docs/adr/0002-custom-jwt-instead-of-supabase-auth.md)
- [0003: Atomic Seat Claims and Immutable Price Snapshots](docs/adr/0003-atomic-seat-reservation-and-price-snapshot.md)
- [0004: Integer Paise Money and Injected Clock](docs/adr/0004-money-in-integer-paise-and-utc-injected-clock.md)
- [0005: Consistent Error Contract and 400 vs 409 Semantics](docs/adr/0005-http-error-contract-and-status-codes.md)
- [0006: Bearer JWT Storage and Hybrid Deployment Boundary](docs/adr/0006-jwt-storage-and-deployment-boundary.md)

Documented interpretation choices:
1. All event endpoints (`GET /events`, `GET /events/search`) require authentication (`Events (Protected)` read literally).
2. Admins may create past events (e.g., historical backfill), while booking and cancellation strictly reject `startsAt <= now`.
3. `PUT /events/:id` performs partial updates of event details and explicitly rejects `seatsAvailable`; inventory adjustments go through `add-seats`, booking, or cancellation.
4. `DELETE /events/:id` cascades to bookings for simplicity; production systems should soft-delete to preserve receipts.
5. Admin accounts are bootstrapped via `prisma/seed.ts` only; public registration rejects `role` fields via `.strict()`.

---

## My AI Usage

### Tools & Workflow

- **OpenCode (`DeepSeek V4.1 Flash Free`):** Used during initial planning (`PLAN.md`), workspace scaffolding, Red–Green backend API cycles, and initial React UI + Playwright setup.
- **Antigravity (`Gemini`):** Used to resume work after hitting OpenCode's daily message quota—performing a full codebase audit, resolving configuration drift, hardening frontend UX & tests, fixing an E2E race condition, and completing ADRs, traceability docs, test report, and README.
- **Guardrails:** Backend behavior followed Red–Green commits where failing integration tests were verified before writing service code. AI assistance (`OpenCode`, `Antigravity`) is attributed on the initial scaffold commit (`9f71e29`) and here in `My AI Usage` (commits are kept single-author on GitHub without external `Co-authored-by` trailers), and raw unedited session transcripts live in [`prompts/`](prompts/README.md).

### Concrete Issues Caught by Tests & Manual Review

1. **Debounced search race in E2E (`e2e/booking.spec.ts`):** When syncing search filters to URL query params with a 250ms debounce in `EventsPage`, Playwright found the target event heading before the debounce fired and clicked the first unfiltered card (`Sunset Rooftop Sessions`), failing the booking assertion. Running `npm run test:e2e` caught this immediately, and the test was tightened to wait for the grid to filter down to 1 card before booking.
2. **Silent input clamping in `BookingDialog`:** The initial modal clamped typed ticket numbers silently (`Math.min(..., max)`), hiding validation feedback and preventing users from clearing the input to type a multi-digit number. Code review replaced this with explicit integer and `seatsAvailable` validation rendering an accessible `role="alert"` message, verified in `BookingDialog.test.tsx`.
3. **Mid-session `401` handling & port mismatch:** Review caught that `api.ts` only cleared invalid tokens during initial mount rather than on active-session `401` responses (excluding login/register failures), and that `env.ts` defaulted `PORT` to `3000` while `.env.example` and `vite.config.ts` used `4000`. Both were aligned and covered with unit tests in `api.test.ts`.

### Reflection

AI accelerated repetitive wiring (Zod schemas, Tailwind layouts, RTL boilerplate), while strict PostgreSQL integration tests, an injected `Clock`, and Playwright E2E checks kept invariants honest. Reviewing diffs directly—especially around Prisma transaction boundaries and Axios interceptors—was essential to avoid subtle UX and concurrency regressions.

---

## What I Would Improve With More Time

- Soft-delete (`deletedAt`) events instead of cascading deletes so historical user receipts remain intact.
- Migrate JWT delivery to `httpOnly; Secure; SameSite` cookies with CSRF protection and short-lived access + refresh tokens.
- Add cursor-based pagination on `/events` and `/bookings/me` and run Playwright E2E inside GitHub Actions CI.
