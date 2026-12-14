# Didar Heshel (দিদার হেঁশেল)

Premium Bengali cloud kitchen — React + Vite + Tailwind frontend, Vercel Serverless Functions, Upstash Redis for temporary state, PostgreSQL for orders.

## Layout

```
didar-heshel/
├── frontend/           Website and /admin page (workspace "didar-heshel-frontend")
│   └── src/lib/        order.js (rules shared with the API), placeOrder.js (submit and retry)
├── api/                Vercel Serverless Functions (each file = one /api/<name> route)
│   ├── orders.js       POST: store an order
│   ├── admin-session.js  GET / POST / DELETE: admin sign-in
│   ├── admin-orders.js   GET: list, filter, view; PATCH: change status
│   └── health.js       GET: API + Redis check
├── server/lib/         Server-only code (never imported by the frontend)
├── db/migrations/      PostgreSQL schema
├── scripts/            migrate.mjs, check-env.mjs (build guard), dev-api.mjs (local API)
├── tests/              node:test suite
└── admin/              Placeholder for a possible separate admin app (/admin lives in frontend/)
```

## Commands (run from the repo root)

| Command | Purpose |
| --- | --- |
| `npm ci` | Install exactly what the lockfile says |
| `npm run dev` | Vite dev server on :5173 (proxies `/api` to :3000) |
| `npm run dev:api` | Local API server on :3000 (reads `./.env`) |
| `npm run lint` | Lint frontend + api/server/scripts/tests |
| `npm test` | Test suite; no credentials needed |
| `npm run db:migrate` | Apply database migrations (safe to rerun) |
| `npm run build` | Secret guard, then production build to `frontend/dist` |

## Data responsibilities

- **PostgreSQL**: the permanent record of orders and their status history.
- **Redis (Upstash)**: expiring data only, such as rate-limit counters. Nothing durable lives only in Redis.

## Security rules

- `DATABASE_URL`, `ADMIN_ID`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `ADMIN_RECOVERY_CODE` and the Upstash variables exist only as server environment variables.
- Prices and totals are rebuilt on the server from the menu; values sent by a browser are ignored.
- Never prefix a secret with `VITE_` — those values ship to every visitor. `npm run build` fails if a `VITE_*` name looks like a secret.
- `.env` files are git-ignored; only `.env.example` files are committed.

## Deploying

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for PostgreSQL provisioning, migration, Upstash, Vercel environment variables, admin access and post-deploy verification.

## Brand

Terracotta `#A65336` · Mustard `#D5A642` · Cream `#FFF8EB` · Deep green `#344B38` · Dark brown `#38271F`.
Type: Cormorant Garamond + Tiro Bangla (headings), Jost + Hind Siliguri (body).

## WhatsApp ordering and admin

1. The customer submits the cart. The browser sends dish IDs, quantities and details with a request ID.
2. The API validates them and commits the order as **Pending**.
3. Only then does the browser open WhatsApp with the order ID. The customer still has to press send.
4. Staff confirm with the customer, then change the status at `/admin`.

If the reply is lost, submitting the same details again returns the stored order instead of creating another. Nothing marks an order Confirmed automatically, and no payment is taken.

Ordering stays closed until `whatsappNumber` is set in `frontend/src/config/site.js`. The menu in `frontend/src/content/menu.js` is still sample data.

## Tests

`npm test` checks the handlers against stand-ins for PostgreSQL and Upstash. Set `TEST_DATABASE_URL` to a disposable database to run the real SQL too. See DEPLOYMENT.md, "Local development and quality checks".
