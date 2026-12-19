# Deploy with Netlify Functions

Netlify serves the React site and runs the existing Express API as a Netlify Function. PostgreSQL must be provisioned separately with a managed database provider. The function entry point is in `artifacts/api-server/netlify/functions`.

## 1. Connect the GitHub repository

In Netlify, choose **Add new site** → **Import an existing project**, connect GitHub, and select the repository containing this project and `netlify.toml`. Use the repository root as the base directory; the build settings and function path are configured from there.

## 2. Provision PostgreSQL

Create a managed PostgreSQL database with a pooled connection URL suitable for serverless applications. In the Netlify site environment variables, set `DATABASE_URL` to that connection string. Do not commit it or share it in chat.

The production build runs Drizzle migrations automatically. Deploy previews and branch deploys do not run migrations.

## 3. Configure environment variables

Add these in the Netlify site environment settings:

- `DATABASE_URL` — managed PostgreSQL connection string
- `CLERK_SECRET_KEY` — Clerk secret key
- `CLERK_PUBLISHABLE_KEY` — Clerk publishable key
- `VITE_CLERK_PUBLISHABLE_KEY` — same Clerk publishable key (available at build time)
- `SUPERADMIN_EMAIL` — administrator account email
- `VITE_SUPERADMIN_EMAIL` — same administrator email (available at build time)
- `PUBLIC_APP_URL` — Netlify site's HTTPS URL, such as `https://your-site.netlify.app`
- `CORS_ORIGIN` — Netlify site's HTTPS origin; use the same value as `PUBLIC_APP_URL`
- `NODE_ENV` — set to `production` for Functions

Set the frontend values so they are available during builds, and server credentials so they are available to Functions. `DATABASE_URL` must be available to both the production build (for migrations) and Functions (for API requests). Never use a `VITE_` prefix for secrets.

## 4. Configure Clerk

In Clerk, set the superadmin user's public metadata to:

```json
{ "role": "superadmin" }
```

Add the Netlify site URL to Clerk's allowed origins and redirect URLs. The app uses the same-origin `/api/__clerk` proxy.

## 5. Deploy and verify

Trigger a production deploy from Netlify. The build performs typechecking, builds the frontend, then applies database migrations before publishing. Open:

- `https://YOUR-SITE.netlify.app/`
- `https://YOUR-SITE.netlify.app/api/healthz`

The health endpoint should return `{"status":"ok"}` when the database is reachable.

## Notes

- Netlify Functions have execution and concurrency limits. Use the database provider's pooled connection string to avoid exhausting PostgreSQL connections.
- The current Express rate limiter uses in-memory state, which is not shared across serverless instances. Treat it as best-effort; use an external shared rate-limit store before relying on it for high-volume abuse protection.
- Production migrations run only for Netlify's production context. Ensure `DATABASE_URL` is configured for the production build.
