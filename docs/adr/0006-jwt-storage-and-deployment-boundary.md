# ADR 0006: Bearer JWT Storage and Hybrid Deployment Boundary

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

The frontend (Vercel) and REST API (Render) can run on separate origins in production, and the brief explicitly requests token-based authentication.

## Decision

- Deploy the React SPA statically to **Vercel** (`vercel.json`) and the Express API as a standalone Node service on **Render** (`render.yaml`) with an explicit `CORS_ORIGIN` allowlist, rather than bundling Express + Prisma into serverless functions.
- Store the short-lived Bearer JWT (`JWT_EXPIRES_IN=7d`) in `localStorage` (`encore.token`), attach it via an Axios request interceptor, and clear it automatically on `401` responses via an Axios response interceptor.

## Consequences

- **Positive:** Eliminates serverless Prisma connection-pool / cold-bundling issues and avoids cross-origin `SameSite` cookie complexity between Vercel and Render.
- **Negative:** Storing tokens in `localStorage` assumes strict XSS hygiene (React auto-escaping, Helmet headers, no `dangerouslySetInnerHTML`); a production hardening pass would migrate to `httpOnly; Secure` cookies with CSRF protection.
