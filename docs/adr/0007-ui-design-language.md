# ADR 0007: Box Office Editorial Design Language & Client Performance Guardrails

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

While Encore's REST API, Prisma transactions, and functional flows were test-verified, the initial dark `#08080c` + neon acid-green (`#d4ff3f`) SaaS UI looked generic and suffered from low-contrast microcopy, dark-mode browser input defaults, heavy 4.68 MB uncompressed JPG banners, and an authenticated-only root URL (`/`).

To deliver a cohesive event-discovery experience without touching the tested backend (`apps/api/src/`) or introducing fragility before submission, the frontend needed a principled design language, strict accessibility thresholds, and strict performance and honesty gates.

## Decision

1. **Box Office Editorial Token System (`apps/web/src/index.css`):**
   - Light-only theme (`color-scheme: light`) built on warm editorial paper (`#F6F0E4` / `#FFFBF2` / `#EFE6D6`) and ink (`#17130E`), paired with vermilion press red fills (`--color-accent: #C73224`, hover `--color-accent-ink: #A42318`) and muted ink (`#63594C`).
   - Enforced zero `dark:` utility classes and zero raw hex literals outside `index.css`.
   - Avoided opacity fading (`opacity-85`) on inactive cards so text inside past-event rows and cancelled boarding passes maintains WCAG 2.1 AA (`>= 4.5:1`) contrast.

2. **Typography & Zero-CLS Font Metrics (`apps/web/public/fonts/`):**
   - Replaced Space Grotesk with `Fraunces Variable` (display serif), `Inter Variable` (UI sans), and `IBM Plex Mono` `400`/`500` (ticket serials, dates, seat counts, and INR prices).
   - Shipped Latin `.woff2` subsets (`111.6 KB` total) and computed fallback overrides (`size-adjust`, `ascent-override`, `descent-override`) against system `Georgia`, `Arial`, and `Courier New` in headless Chromium (`CLS = 0`).

3. **Self-Hosted Responsive Imagery (`apps/web/public/images/`):**
   - Preserved strict Content Security Policy compatibility (`img-src 'self' data:`) by storing Pillow-compressed `400w`/`800w`/`1200w`/`1600w` `.webp` + progressive `.jpg` fallback assets locally with per-event `eventCode` overrides (`imageUrl > eventCode > category > generic`) and tuned focal `object-position` crops.
   - Reduced total landing image transfer from `~4,680 KB` to `385.6 KB` (`hero-1600.webp` at `132.2 KB`), cutting production Vite preview LCP to `308 ms` (`FCP 208 ms`).

4. **Route Split, Security & Domain Alignment:**
   - Split `/` (`LandingPage`) from `/events` (`EventsPage`), guarded open redirects with an explicit `safeRedirect` allowlist (`src/lib/routes.ts`), pinned `Asia/Kolkata` (`IST`) timestamps (`src/lib/format.ts`), unified rupee formatting (`formatINR`) matching API conversions (`pricePaise / 100`), capped ticket steppers at `min(seatsAvailable, MAX_BOOKING_TICKETS)` (`1000`), and added RFC 5545 `.ics` calendar exports plus `@media print` pass styles.

## Verification Gates

- `@axe-core/playwright`: `0` critical or serious WCAG 2.1 AA violations across `/`, `/login`, `/events`, `BookingDialog`, `/bookings`, `/admin/events`, `EventFormDialog`, and `/404`.
- Responsive overflow: `scrollWidth <= innerWidth` across `320px`, `360px`, `390px`, `768px`, `1024px`, and `1440px`.
- Backend invariance: `git diff v1-submission -- apps/api/src/` remains empty (`0` changes).
