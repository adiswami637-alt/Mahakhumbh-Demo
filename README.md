# Project Faridabad

A consent-led civic community directory for families, livelihoods and local heritage.

## Local development

- Install with `pnpm install --frozen-lockfile`
- `pnpm run build; pnpm --filter @workspace/api-server run start` — build the UI/API and run them together (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run test` — build the UI and run API tests
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run generate` — create a migration from schema changes
- `pnpm --filter @workspace/db run migrate` — apply migrations to the configured PostgreSQL database
- Required env: `DATABASE_URL`; `PORT` defaults to 5000 and `BASE_PATH` defaults to `/`
- Clerk env: `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `SUPERADMIN_EMAIL`
- Optional: `CORS_ORIGIN` — comma-separated additional browser origins
- Optional: `PUBLIC_APP_URL` — canonical deployed site URL/custom domain
- Required for production builds: `VITE_CLERK_PUBLISHABLE_KEY` and `VITE_SUPERADMIN_EMAIL`
- `VITE_CLERK_PROXY_URL` is optional; production defaults it to the deployed origin's Clerk proxy path
- In Clerk, set the superadmin user's **public metadata** to `{ "role": "superadmin" }`.

## Netlify production deployment

See [deploy/netlify/README.md](./deploy/netlify/README.md) for Netlify Functions, managed PostgreSQL, Clerk configuration, and deployment verification.

Never commit `.env` files or paste production secrets into chat or source control.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Key source directories

- `artifacts/project-faridabad` — React web application
- `artifacts/api-server` — Express API and production entry point
- `artifacts/api-server/netlify/functions` — Netlify serverless API entry point
- `lib/api-spec` — OpenAPI source of truth
- `lib/db` — Drizzle schema and SQL migrations
