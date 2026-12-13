# Encore

**Find your next night out.** A full-stack event ticket booking platform (mini BookMyShow) built test-first with React 19, Tailwind CSS v4, Express 5, Prisma, and PostgreSQL.

- **Live Demo:** https://incubyte-assignment-three.vercel.app
- **Demo Accounts:** Admin `admin@encore.dev` / `Admin@1234` · Member `demo@encore.dev` / `Demo@1234`

![Encore Dashboard](docs/screenshots/02-dashboard.png)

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

- **Frontend (`apps/web`):** React 19, TypeScript, Vite 6, Tailwind CSS v4, TanStack Query v5, React Router v7, Axios, Lucide icons, Sonner
- **Backend (`apps/api`):** Node.js 22, TypeScript, Express 5, Prisma 6, PostgreSQL 16, Zod, `jsonwebtoken`, `bcryptjs`, Helmet, CORS, `express-rate-limit`
- **Testing:** Vitest, Supertest, Testing Library (`jsdom`), `@vitest/coverage-v8`, Playwright
- **Hosting:** Vercel Services (SPA + Express API on one domain) + Supabase PostgreSQL (`encore` schema); Docker Postgres for local dev

```mermaid
flowchart LR
  Web[React 19 SPA · Vercel Web] -->|HTTPS /api + Bearer JWT| API[Express 5 API · Vercel Services]
  API --> Rules[Zod + Role/Owner Auth + Transactions]
  Rules --> DB[(PostgreSQL 16 · Docker local / Supabase prod)]
```

---

## Core Functionality & Business Rules

- **Auth & Roles:** Public `register` (enforces `USER` role server-side) and `login` returning signed JWTs; automatic `401` logout on expired/invalid sessions.
- **Discovery & Search:** Protected upcoming events dashboard (`startsAt > now`, sorted ascending) with URL-synced search/filters (`q`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`) and disabled `Book` states with clear reasons for sold-out or started events.
- **Atomic Booking:** Whole tickets `>= 1` and `<= seatsAvailable` enforced inside a Postgres transaction (`updateMany` with `seatsAvailable >= tickets`), storing immutable unit/total price snapshots (integer paise in DB, rupees in JSON) and booking timestamp—preventing overselling under concurrent requests.
- **My Bookings & Cancellation:** User-scoped booking history with status tabs (`All`, `Confirmed`, `Cancelled`), owner-only pre-start single cancellation, and atomic seat restoration.
- **Admin Event Management:** Admin-only create, partial update (rejects direct `seatsAvailable` edits), cascading delete, `add-seats` inventory top-up, and unique uppercase `eventCode` enforcement.

---

## API Summary (`/api`)

| Method | Path | Access | Purpose |
|---|---|---|---|
| `GET` | `/health` | Public | Health check (`{ status: "ok" }`) |
| `POST` | `/auth/register`, `/auth/login` | Public | Register user (`201`) / Login (`200`) with JWT |
| `GET` | `/auth/me` | Authenticated | Current signed-in user |
| `GET` | `/events`, `/events/search` | Authenticated | List upcoming events (`includePast=true` admin-only) / filter |
| `POST`, `PUT`, `DELETE` | `/events`, `/events/:id` | Admin | Create, update details, delete event |
| `POST` | `/events/:id/add-seats` | Admin | Increment `seatsAvailable` |
| `POST` | `/events/:id/book` | Authenticated | Atomically reserve `{ tickets }` seats (`201`) |
| `GET` | `/bookings/me` | Authenticated | List current user's bookings |
| `POST` | `/bookings/:id/cancel` | Booking Owner | Cancel before `startsAt` and restore seats once |

---

## Local Setup & Run

**Prerequisites:** Node.js `>= 20` and Docker Desktop.

```bash
# 1. Start PostgreSQL 16 on port 5433 (creates `encore` and `encore_test`)
docker compose up -d db

# 2. Install dependencies for both workspaces
npm ci

# 3. Copy backend env defaults
cp .env.example apps/api/.env
# PowerShell: Copy-Item .env.example apps/api/.env

# 4. Generate Prisma client, apply migrations, and seed demo data
npm run db:generate
npm run db:migrate
npm run db:seed

# 5. Start API (http://localhost:4000/api) and Frontend SPA (http://localhost:5173)
npm run dev
```

Required backend env keys in `apps/api/.env` (see [`.env.example`](.env.example)): `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET` (min 16 chars), `JWT_EXPIRES_IN`, `PORT`, `CORS_ORIGIN`. Web calls `/api` via Vite proxy locally and same-origin Vercel Services in production (`VITE_API_URL` optional).

---

## Testing & Documentation

```bash
npm run lint           # ESLint (--max-warnings 0) across API & Web
npm run typecheck      # Strict TypeScript checks
npm test               # API Postgres integration tests + Web RTL suite
npm run test:coverage  # Coverage run (API thresholds: 90% lines/stmts, 85% branches/funcs)
npm run test:e2e       # Playwright end-to-end tests
```

- **Backend (`@encore/api`):** `53 / 53` integration tests against real PostgreSQL (`94.37%` lines/stmts, `87.91%` branches, `95.45%` functions), including concurrent last-seat booking race checks.
- **Frontend (`@encore/web`):** `35 / 35` Vitest + Testing Library tests (`68.89%` overall; `75%–100%` across core pages/dialogs/guards).
- **E2E (`e2e/`):** `7 / 7` Playwright tests covering member booking/cancellation, admin CRUD/restock, and screenshot capture.

Detailed records: [`docs/test-report.md`](docs/test-report.md) · [`docs/requirements-traceability.md`](docs/requirements-traceability.md) · [`docs/adr/`](docs/adr/) · [`prompts/`](prompts/README.md)

---

## My AI Usage

### How I Used Two AI Tools in a Recursive Loop

To keep AI output disciplined and prevent it from drifting away from requirements, I used **two AI tools in a structured, recursive build-and-audit cycle**:

1. **OpenCode (`DeepSeek V4.1 Flash Free`) — Analysis, Planning & Independent Audits:**
   - Analyzed the assessment brief and business rules, wrote the architecture & Red–Green TDD plan (`PLAN.md`), scaffolded the workspace and backend TDD commits, and ran independent post-implementation audits against every requirement and UI viewport.
2. **Google Antigravity (`Gemini`) — Implementation, Hardening & Recursive Cross-Audits:**
   - Resumed implementation from the plan, hardened backend/frontend edge cases, fixed audit findings across desktop and mobile (`390px`) layouts, configured Vercel Services + Supabase PostgreSQL deployment, verified live endpoints/browser flows, and continuously cross-audited implementation against both the spec and OpenCode’s audit feedback.

All backend behavior followed Red–Green commits, and raw unedited session logs (with only local paths and credentials redacted) are preserved in [`prompts/`](prompts/README.md). Initial scaffold commit `9f71e29` credits both tools while keeping GitHub commits single-author cleanly (`MayureshTardekar`).

### Key Issues Caught by Tests, Audits & Review

- **Debounced filter E2E race (`e2e/booking.spec.ts`):** Playwright matched the pre-debounce event grid before the 250ms search filter settled; fixed the test to await filtered API results.
- **Silent booking input clamping & filter empty-state bugs:** Replaced silent `Math.min` clamping in `BookingDialog` with accessible `role="alert"` validation, and fixed `EventsPage` so non-`q` filters (category/venue/date/price) show filter-specific empty states rather than `"No upcoming events yet"`.
- **Mobile modal overflow & focus accessibility (`Modal.tsx`):** Live `390×844` checks caught `CreateEventDialog` exceeding viewport height (`974px`) and missing keyboard focus restoration; constrained modal body scrolling (`max-h-[calc(100dvh-2rem)]`) and added dialog focus trapping + trigger focus restoration.
- **Vercel Services Express entrypoint collision:** `vercel build` inspection revealed `@vercel/backends` selected `apps/api/dist/app.js` instead of `src/index.ts` when `tsc` ran during the Vercel build command; adjusted `vercel.json` `services.api.buildCommand` to `prisma generate` cleanly.

### Reflection

Separating planning/auditing (OpenCode) from iterative implementation/verification (Antigravity)—and verifying everything with real Postgres concurrency tests, Vitest/RTL, Playwright, and live smoke checks—kept the codebase tight, prevented feature creep, and caught real production bugs before submission.
