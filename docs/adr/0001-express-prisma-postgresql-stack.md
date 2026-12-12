# ADR 0001: Express, Prisma, and PostgreSQL Stack

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

Encore manages relational entities (`User` → `Booking` ← `Event`) with strict seat-inventory invariants, concurrent booking safety, and explicit REST API semantics required by the Incubyte assessment.

## Decision

Use **Node.js 22 + TypeScript + Express 5 + Prisma + PostgreSQL** for the API and **React 19 + Vite + TypeScript + Tailwind CSS v4** for the SPA in an npm workspace (`apps/api`, `apps/web`). Local development and GitHub Actions CI run `postgres:16-alpine` (via Docker Compose locally and a service container in CI), while production targets managed PostgreSQL on Supabase.

## Consequences

- **Positive:** Shared TypeScript language across frontend and backend, real database transactions and row locks in both tests and production, and identical Prisma migrations across local Docker, CI, and Supabase.
- **Negative:** Requires Docker (or a local PostgreSQL instance) for running API integration tests locally, compared to an embedded SQLite file.
- **Alternatives considered:** SQLite (faster zero-Docker startup, but weaker concurrency semantics and diverges from managed Postgres in production); NestJS (heavier boilerplate for a compact service).
