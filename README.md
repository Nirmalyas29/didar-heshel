# Didar Heshel (দিদার হেঁশেল)

Premium Bengali cloud kitchen — React + Vite + Tailwind frontend, Vercel Serverless Functions, Upstash Redis for temporary state, PostgreSQL planned for permanent data.

## Layout

```
didar-heshel/
├── package.json        npm workspace root (one package-lock.json)
├── vercel.json         build settings, SPA rewrites, headers
├── frontend/           Public website — workspace "didar-heshel-frontend"
├── api/                Vercel Serverless Functions (each file = one /api/<name> route)
│   └── health.js       GET /api/health — API + Redis connectivity check
├── server/lib/         Server-only code shared by functions (never imported by the frontend)
│   ├── redis.js        Upstash client from UPSTASH_REDIS_REST_URL / _TOKEN
│   ├── cache.js        Read-through cache with TTL
│   ├── rateLimit.js    Fixed-window rate limiter
│   ├── tempStore.js    Temporary cart / session state
│   └── keys.js         Key namespacing (per Vercel environment)
├── scripts/            check-env.mjs (build guard), dev-api.mjs (local API server)
├── tests/              node:test suite (runs against a local fake Upstash)
└── admin/              Placeholder for a future separate admin app
```

## Commands (run from the repo root)

| Command | Purpose |
| --- | --- |
| `npm ci` | Install exactly what the lockfile says |
| `npm run dev` | Vite dev server on :5173 (proxies `/api` to :3000) |
| `npm run dev:api` | Local API server on :3000 (reads `./.env`) |
| `npm run lint` | Lint frontend + api/server/scripts/tests |
| `npm test` | API/Redis test suite |
| `npm run build` | Secret guard, then production build to `frontend/dist` |

## Data responsibilities

- **Redis (Upstash)** — disposable, expiring data only: cache, guest carts, rate-limit counters, session-related state.
- **PostgreSQL** *(not added yet)* — the permanent record of orders, menus and customers. Nothing durable should ever live only in Redis.

## Security rules

- Redis credentials exist only as server environment variables: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.
- Never prefix a secret with `VITE_` — those values ship to every visitor. `npm run build` fails if a `VITE_*` name looks like a secret.
- `.env` files are git-ignored; only `.env.example` files are committed.

## Deploying

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the exact Vercel steps and environment variables.

## Brand

Terracotta `#A65336` · Mustard `#D5A642` · Cream `#FFF8EB` · Deep green `#344B38` · Dark brown `#38271F`.
Type: Cormorant Garamond + Tiro Bangla (headings), Jost + Hind Siliguri (body).
