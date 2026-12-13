# Deploying Didar Heshel to Vercel

The repo deploys as **one Vercel project**: the Vite site is served as static files and everything in `api/` becomes a Serverless Function on the same domain.

## 1. Create the Upstash Redis database

1. Sign in at <https://console.upstash.com> → **Redis** → **Create Database**.
2. Choose a region close to your Vercel Functions. For customers in Kolkata that usually means **AWS ap-south-1 (Mumbai)**.
3. Open the database → **REST API** section and copy:
   - `UPSTASH_REDIS_REST_URL` (starts with `https://`)
   - `UPSTASH_REDIS_REST_TOKEN`

Use the **REST** URL/token, not the `rediss://` connection string.

## 2. Push the code to GitHub

```bash
cd didar-heshel
git init && git add -A && git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

`package-lock.json` (one, at the repo root) must be committed — Vercel runs `npm ci`.

## 3. Import the project in Vercel

Vercel dashboard → **Add New… → Project** → import the repository, then set:

| Setting | Value |
| --- | --- |
| Framework Preset | **Other** |
| Root Directory | `./` (the repository root — leave it empty) |
| Install Command | `npm ci` *(already set by `vercel.json`)* |
| Build Command | `npm run build` *(already set by `vercel.json`)* |
| Output Directory | `frontend/dist` *(already set by `vercel.json`)* |
| Node.js Version | **22.x** *(already pinned by `engines` in `package.json`)* |

The three "already set" values are read from `vercel.json`; the dashboard shows them as overridden. Don't change them.

## 4. Add environment variables (before the first deploy)

Project → **Settings → Environment Variables**. Add both for **Production, Preview and Development**:

| Name | Value | Notes |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | `https://…upstash.io` | From step 1 |
| `UPSTASH_REDIS_REST_TOKEN` | the REST token | Mark as **Secret** (older Vercel UIs call this **Sensitive**) |

Rules:

- **Never** add these with a `VITE_` prefix. `VITE_*` values are published in the browser bundle. `npm run build` deliberately fails if a `VITE_*` name looks like a secret.
- Changing a variable only affects **new** deployments — redeploy afterwards.
- Preview and Production use separate key prefixes (`dh:preview:…` vs `dh:production:…`), so they can safely share one Redis database. Use a separate database for Production if you prefer hard isolation.
- If you add Upstash through the Vercel Marketplace integration it creates `KV_REST_API_URL` / `KV_REST_API_TOKEN` instead. The server also accepts those names, so either approach works — but use one pair consistently.
- Alternatively, set a single `REDIS_URL` (`redis://` or `rediss://`) — for example from a Redis Cloud database added through the Vercel Marketplace. The server detects it and uses a standard Redis client over TCP.
- Later, when PostgreSQL is added, put its connection string in `DATABASE_URL` (also without `VITE_`).

## 5. Deploy and verify

Click **Deploy** (or push to `main`). Then check, replacing the domain:

```bash
# API + Redis connectivity — expect HTTP 200
curl -i https://YOUR-DOMAIN.vercel.app/api/health
# {"ok":true,"service":"didar-heshel-api","timestamp":"…","redis":"connected","latencyMs":…}

# SPA deep link — expect HTTP 200 and the site's HTML (not a 404)
curl -I https://YOUR-DOMAIN.vercel.app/menu

# Unknown API route — expect a 404 that is NOT the site's HTML
curl -i https://YOUR-DOMAIN.vercel.app/api/nope
```

Also open `/menu`, refresh the page, and use the browser's back button — all should stay on the site.

### `/api/health` responses

| HTTP | `redis` | Meaning / fix |
| --- | --- | --- |
| 200 | `connected` | Healthy |
| 503 | `not-configured` | A variable is missing in this environment → add it, then **redeploy** |
| 503 | `invalid-config` | `UPSTASH_REDIS_REST_URL` isn't an `https://` REST URL (you pasted the `rediss://` string) |
| 503 | `connection-failed` | Wrong token, deleted/paused database, or Upstash unreachable. Details are in **Deployment → Functions → Logs** |
| 405 | — | Only `GET`/`HEAD` are allowed |

## Local development

```bash
cp .env.example .env        # then fill in the two Upstash values
npm ci
npm run dev:api             # terminal 1 — API on http://localhost:3000
npm run dev                 # terminal 2 — site on http://localhost:5173 (proxies /api → :3000)
```

`npx vercel dev` is an alternative that emulates Vercel more closely.

## Quality gates

```bash
npm ci && npm run lint && npm test && npm run build
```

`npm test` runs against a local fake of Upstash's REST API. It checks the code paths, not the real Upstash service, so always run the `curl` check above after the first real deployment.
