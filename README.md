# Encore

**Find your next night out.** A full-stack event ticket booking platform (mini BookMyShow) built test-first with React 19, Tailwind CSS v4, Express 5, Prisma, and PostgreSQL — featuring a custom **Box Office Editorial** UI, atomic PostgreSQL seat reservations, immutable INR receipts, and printable/calendar-exportable boarding passes.

- **Live Demo:** https://incubyte-assignment-three.vercel.app
- **Demo Accounts:** Admin `admin@encore.dev` / `Admin@1234` · Member `demo@encore.dev` / `Demo@1234`

![Encore Landing Page](docs/screenshots/00-landing.png)

<details>
<summary>More screenshots (Dashboard, Login, Booking Sheet, My Bookings Pass, Admin Drawer, Mobile)</summary>

| Upcoming Events Dashboard | Sign In (`Box Office Split`) |
|---|---|
| ![Dashboard](docs/screenshots/02-dashboard.png) | ![Login](docs/screenshots/01-login.png) |

| Booking Ticket Sheet | My Bookings (`Boarding Passes`) |
|---|---|
| ![Booking Dialog](docs/screenshots/03-booking-dialog.png) | ![My Bookings](docs/screenshots/04-my-bookings.png) |

| Admin Event Control Room | Admin Backstage Drawer |
|---|---|
| ![Admin Events](docs/screenshots/05-admin-events.png) | ![Admin Event Form](docs/screenshots/06-admin-event-form.png) |

| Mobile Dashboard (`390px`) | |
|---|---|
| ![Mobile Dashboard](docs/screenshots/07-mobile-dashboard.png) | |

</details>

---

## Tech Stack & Architecture

- **Frontend (`apps/web`):** React 19, TypeScript, Vite 6, Tailwind CSS v4 (`@theme` warm paper/ink tokens), self-hosted Latin `Fraunces Variable`, `Inter Variable`, and `IBM Plex Mono`, TanStack Query v5, React Router v7, Axios, Lucide icons, Sonner
- **Backend (`apps/api`):** Node.js 22, TypeScript, Express 5, Prisma 6, PostgreSQL 16, Zod, `jsonwebtoken`, `bcryptjs`, Helmet, CORS, `express-rate-limit`
- **Testing & Accessibility:** Vitest, Supertest, Testing Library (`jsdom`), `@vitest/coverage-v8`, Playwright, `@axe-core/playwright` (`wcag2a` / `wcag2aa` / `wcag21aa`)
- **Hosting:** Vercel Services (SPA + Express API on one domain) + Supabase PostgreSQL (`encore` schema); Docker Postgres for local dev

```mermaid
flowchart LR
  Web[React 19 SPA · Vercel Web] -->|HTTPS /api + Bearer JWT| API[Express 5 API · Vercel Services]
  API --> Rules[Zod + Role/Owner Auth + Transactions]
  Rules --> DB[(PostgreSQL 16 · Docker local / Supabase prod)]
```

---

## Core Functionality & Business Rules

- **Editorial Landing (`/`) & Protected Box Office (`/events`):** Public magazine-style discovery page showcasing categories and transparent booking guarantees; open-redirect allowlist (`safeRedirect`) routes signed-in members straight to `/events`.
- **Auth & Roles:** Public `register` (enforces `USER` role server-side) and `login` returning signed JWTs; automatic `401` logout on expired/invalid sessions.
- **Discovery & Search:** Protected upcoming events dashboard (`startsAt > now`, sorted ascending) with featured headliner spotlight, URL-synced search/filters (`q`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`), IST-pinned display times, and disabled `Book` states with clear reasons for sold-out or started events.
- **Atomic Booking:** Whole tickets `>= 1` and `<= min(seatsAvailable, 1000)` enforced across UI and Postgres transactions (`updateMany` with `seatsAvailable >= tickets`), storing immutable unit/total price snapshots (integer paise in DB, rupees in JSON) and booking timestamp—preventing overselling under concurrent requests.
- **My Bookings & Boarding Passes:** User-scoped passes with status filters (`All`, `Confirmed`, `Cancelled`), deterministic barcode stubs, RFC 5545 `.ics` calendar export, `@media print` pass styles, owner-only pre-start single cancellation, and atomic seat restoration.
- **Admin Event Control Room:** Admin-only create, partial update (rejects direct `seatsAvailable` edits) in a slide-over backstage drawer, cascading delete, `add-seats` inventory top-up, and unique uppercase `eventCode` enforcement.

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

**Prerequisites:** Node.js `>= 20` (developed and tested on Node.js `v22`) and Docker Desktop.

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

## Testing, Accessibility & Performance

```bash
npm run lint           # ESLint (--max-warnings 0) across API & Web
npm run typecheck      # Strict TypeScript checks
npm test               # API Postgres integration tests + Web RTL suite
npm run test:coverage  # Coverage run (API thresholds: 90% lines/stmts, 85% branches/funcs)
npm run test:e2e       # Playwright booking flows, Axe WCAG 2.1 AA, responsive viewports & screenshots
```

> **Note:** Backend integration tests (`npm test -w @encore/api`) and Playwright E2E (`npm run test:e2e`) require local PostgreSQL (`docker compose up -d db`) migrated and seeded (`npm run db:reset`).

- **Backend (`@encore/api`):** `53 / 53` integration tests against real PostgreSQL (`94.41%` lines/stmts, `87.97%` branches, `95.45%` functions), including concurrent last-seat booking race checks.
- **Frontend (`@encore/web`):** `49 / 49` Vitest + Testing Library tests across `18` suites (`82.94%` overall; `83%–100%` across core helpers, ticket primitives, auth/booking dialogs, and pages).
- **E2E & Accessibility (`e2e/`):** `10 / 10` Playwright tests covering member booking/cancellation, admin CRUD/restock, `@axe-core/playwright` (`0` critical/serious WCAG 2.1 AA violations across all routes/dialogs), zero horizontal overflow (`320px–1440px`), `prefers-reduced-motion`, and canonical full-page screenshots.
- **Performance (`/` preview build):** `FCP 208 ms` · `LCP 308 ms` · `CLS 0` · `162.91 KB` initial gzipped HTML/CSS/JS · `385.6 KB` WebP image transfer (`111.6 KB` Latin font subsets).

Detailed records: [`docs/test-report.md`](docs/test-report.md) · [`docs/requirements-traceability.md`](docs/requirements-traceability.md) · [`docs/adr/`](docs/adr/) · [`docs/image-credits.md`](docs/image-credits.md) · [`prompts/`](prompts/README.md)

---

## My AI Usage

### How I Used Two AI Tools in a Recursive Loop

To keep AI output disciplined and prevent it from drifting away from requirements, I used **two AI tools in a structured, recursive build-and-audit cycle**:

1. **OpenCode (`DeepSeek V4.1 Flash Free`) — Analysis, Planning & Independent Audits:**
   - Analyzed the assessment brief and business rules, wrote the architecture and Red–Green TDD specification, scaffolded the workspace and backend TDD commits, and ran independent post-implementation audits against every requirement and UI viewport.
2. **Google Antigravity (`Gemini`) — Implementation, Hardening & Recursive Cross-Audits:**
   - Resumed implementation from the plan, hardened backend/frontend edge cases, fixed audit findings across desktop and mobile (`390px`) layouts, executed the **Box Office Editorial** UI redesign (without altering the tested backend API), verified accessibility/performance telemetry, and continuously cross-audited implementation against both the spec and OpenCode’s feedback.

All backend behavior followed Red–Green commits, and AI co-authorship attribution is recorded on the initial scaffold commit (`9f71e29`), documented here in `My AI Usage`, and preserved as raw session logs (with only local paths and credentials redacted) in [`prompts/`](prompts/README.md).

### Key Issues Caught by Tests, Audits & Review

- **Legacy unlayered CSS rule (`index.css`) & variable-weight button contrast:** Computed-style Playwright + `@axe-core/playwright` checks caught a leftover dark-theme `:root`/`body` block painting `document.body` underneath `.bg-paper` and flagged `#fffbf2` on `#d93a2b` buttons at `4.42:1`; removing the legacy rules, tightening `--color-accent` to `#C73224` (`>5.1:1`), darkening `--color-muted` to `#63594C`, and removing `opacity-85` on inactive cards cleared every WCAG 2.1 AA check cleanly.
- **Transient hover/route transition contrast (`AppShell.tsx`):** Axe caught a 150ms `transition-colors` midpoint gray when active nav state switched away from `<NavLink to="/events">`; removing `transition-colors` on `navLinkClass` kept navigation contrast high on every frame.
- **Debounced filter E2E race & lazy full-page screenshots (`e2e/`):** Playwright matched pre-debounce event results and captured full-page screenshots before below-the-fold `loading="lazy"` card posters decoded; added scroll-settle verification in `screenshots.spec.ts` and distinct `Wait` conditions.
- **Mobile modal overflow & booking cap alignment (`Modal.tsx`, `BookingDialog.tsx`):** Live `390×844` checks fixed modal scrolling (`max-h-[calc(100dvh-2rem)]` / bottom-sheet + sticky footer) and aligned client stepper bounds with `MAX_BOOKING_TICKETS = 1000` (`booking.schemas.ts`).

### Reflection

Separating planning/auditing (OpenCode) from iterative implementation/verification (Antigravity)—and enforcing automated checks via Postgres concurrency tests, Vitest/RTL, Playwright E2E, `@axe-core/playwright`, and Web Vitals telemetry—kept the architecture clean, caught real contrast/layout regressions early, and preserved backend reliability across a full UI overhaul.
