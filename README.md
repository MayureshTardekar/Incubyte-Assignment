# Encore

**Find your next night out.** A full-stack event ticket booking system built with
React, TypeScript, Express, Prisma, and PostgreSQL.

> This repository is being built TDD-first for the Incubyte Software Craftsperson
> assessment. The full README, screenshots, test report, and AI usage section will
> be completed before submission.

## Quick start

```bash
docker compose up -d db
npm ci
cp .env.example apps/api/.env
npm run db:migrate
npm run db:seed
npm run dev
```

- Web: http://localhost:5173
- API: http://localhost:3000/api

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@encore.dev` | `Admin@1234` |
| User | `demo@encore.dev` | `Demo@1234` |

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Run API and web app together |
| `npm test` | Run the test suites |
| `npm run test:coverage` | Run tests with coverage thresholds |
| `npm run build` | Build the API and web app |
| `npm run db:migrate` | Create/apply local migrations |
| `npm run db:seed` | Seed demo users and events |
