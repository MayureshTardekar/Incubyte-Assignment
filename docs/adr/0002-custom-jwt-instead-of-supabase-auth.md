# ADR 0002: Custom JWT Auth Instead of Supabase Auth

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

Although production hosting uses Supabase for managed PostgreSQL, the assessment explicitly requires implementing registration, login, password hashing, role-based access (`USER`, `ADMIN`), and token authentication in our own REST API.

## Decision

Use Supabase **strictly as managed PostgreSQL**, and implement registration, login, `bcryptjs` password hashing (12 rounds in production, 4 in test), and signed JWT verification (`jsonwebtoken`) directly inside `apps/api`. All client requests flow exclusively through the Express API; the frontend never connects directly to the database.

## Consequences

- **Positive:** All authentication, role-escalation guards, and authorization middleware live in tested backend TypeScript modules rather than being hidden behind a BaaS SDK.
- **Negative:** Features such as password reset emails, OAuth providers, and token revocation lists are out of scope for this assessment and would need to be added later.
- **Alternatives considered:** Supabase Auth + PostgREST client calls (faster to wire up, but bypasses the assessed REST API and backend TDD requirements).
