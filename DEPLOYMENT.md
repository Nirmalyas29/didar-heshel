# Deploying Didar Heshel to Vercel

One Vercel project serves the Vite site as static files and every file in `api/` as a Serverless Function on the same domain. Orders live in **PostgreSQL**; **Upstash Redis** holds only rate-limit counters and other expiring data.

Follow the sections in order. You need Node **22.9 or later** (22.x), and accounts with GitHub, Vercel, a PostgreSQL host and Upstash. Vercel's Hobby plan is limited to non-commercial use, so check which plan a live business needs.

## 1. Provision PostgreSQL

Any PostgreSQL 13 or later works. Create **two separate databases**, one for Production and one for Preview, so that test orders never mix with real customers.

### Neon (simplest)

1. Sign in at <https://console.neon.tech> and create a project. Pick the region closest to your customers (for Kolkata, Singapore or India if offered).
2. For Preview, create a second branch from the still-empty database (or a second project). A branch created later copies real customer data.
3. Click **Connect** and copy two strings for each database:
   - **Pooled** (hostname contains `-pooler`): the app's `DATABASE_URL`.
   - **Direct** (connection pooling switched off): for migrations and integration tests.
4. The locked `pg` version verifies the server certificate for `sslmode=require`. Write `sslmode=verify-full` instead so that a future `pg` upgrade cannot silently weaken this.

### Supabase (alternative)

Use the **transaction pooler** string for `DATABASE_URL`. Two differences matter:

- Supabase signs certificates with its own authority, so `sslmode=require` can fail in Node with `self-signed certificate in certificate chain`. `?uselibpqcompat=true&sslmode=require` connects, but encrypts **without verifying the server's identity**. Prefer a provider with a publicly trusted certificate if that is not acceptable.
- Tables in the `public` schema can be reachable through Supabase's Data API. After migrating, disable that API or enable row-level security (the app connects as the table owner and is unaffected):

```sql
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE schema_migrations ENABLE ROW LEVEL SECURITY;
```

### Access and retention

Orders contain names, phone numbers and addresses. Limit who can open the database console, turn on your provider's backups, and decide how long to keep old orders.

## 2. Run the migration

Migrations are **not** run by the Vercel build. From your computer, once for **each** database, using its direct connection string:

```bash
npm ci
DATABASE_URL='postgresql://…?sslmode=verify-full' npm run db:migrate
```

PowerShell: `$env:DATABASE_URL='postgresql://…'; npm run db:migrate`

First run prints `applied 001_orders.sql` and `Database is up to date.` Running it again prints only the second line.

It is safe to rerun: applied files are recorded in `schema_migrations`, the run is one transaction under an advisory lock, and `001_orders.sql` creates only what is missing (so it also copes with tables you created by pasting the SQL into a console). `IF NOT EXISTS` does not repair a table that exists with a different shape. Make future changes in a new file (`002_….sql`) and never edit an applied one.

## 3. Create the Upstash Redis database

1. Sign in at <https://console.upstash.com> → **Redis** → **Create Database**.
2. Choose a primary region near your Vercel Functions.
3. Open the database and copy the **REST** values `UPSTASH_REDIS_REST_URL` (starts `https://`) and `UPSTASH_REDIS_REST_TOKEN`. Not the `rediss://` string, and not the read-only token.

Preview and Production use separate key prefixes, so they can share one Redis database. A separate one gives harder isolation.

Redis is required for admin sign-in (no Redis, no sign-in). Ordering keeps working without it, but with no rate limit.

## 4. Set the business details

Before launch, edit and commit:

- `frontend/src/config/site.js` → `contact.whatsappNumber`, digits only with country code (`91XXXXXXXXXX`). **Ordering stays disabled while this is empty.**
- `frontend/src/content/menu.js` → real dishes, prices and availability, then `meta.isSample: false`. Totals read "To be confirmed" until every ordered dish has a price.

## 5. Push to GitHub and import into Vercel

```bash
git init && git add -A && git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

Commit `package-lock.json`; Vercel runs `npm ci`. In Vercel choose **Add New… → Project**, import the repository, and set:

| Setting | Value |
| --- | --- |
| Framework Preset | **Other** |
| Root Directory | `./` (leave empty) |
| Install Command | `npm ci` (from `vercel.json`) |
| Build Command | `npm run build` (from `vercel.json`) |
| Output Directory | `frontend/dist` (from `vercel.json`) |
| Node.js Version | **22.x** (from `engines` in `package.json`) |

Also set **Settings → Functions → Function Region** close to your database. The default is in the United States, which adds delay to every order. Keep **Enable access to System Environment Variables** switched on (Settings → Environment Variables); Redis key prefixes depend on `VERCEL_ENV`.

## 6. Add environment variables

**Settings → Environment Variables.** Add these before the first deploy:

| Name | Value | Type | Production and Preview |
| --- | --- | --- | --- |
| `DATABASE_URL` | **pooled** PostgreSQL string | Secret | **different** |
| `UPSTASH_REDIS_REST_URL` | `https://….upstash.io` | Config or Secret | may match |
| `UPSTASH_REDIS_REST_TOKEN` | REST token | Secret | may match |
| `ADMIN_ID` | the user id you will type to sign in | Config | **different** |
| `ADMIN_PASSWORD` | any length you like; seeds the first account only | Secret | **different** |
| `ADMIN_SESSION_SECRET` | at least 32 random characters | Secret | **different** |
| `ADMIN_RECOVERY_CODE` | at least 16 random characters, for "Forgot password?" | Secret | **different** |

Generate the secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

- **Never** prefix any of these with `VITE_`: such values are published in the browser bundle. The build fails on secret-looking `VITE_` names.
- A changed variable applies only to **new** deployments. Redeploy afterwards.
- The Vercel Marketplace integrations may create other names (`KV_REST_API_*`, `POSTGRES_URL`). For Redis the server also accepts `KV_REST_API_URL` / `KV_REST_API_TOKEN`, or a single `REDIS_URL` (`redis://` / `rediss://`, e.g. a Redis Cloud database from the Marketplace) in place of the two Upstash values. PostgreSQL is read **only** from `DATABASE_URL`.

Then click **Deploy**.

## 7. Admin area

Open `https://YOUR-DOMAIN/admin` and sign in with `ADMIN_ID` and `ADMIN_PASSWORD`.

- **Orders** — search by name, phone number or order ID; filter by status and by the day the order was placed (India time). The list shows 50 per page and does not refresh on its own: press **Refresh**. Every change asks first and is recorded in the order's history.
- **Homepage, Menu, Our story, Contact page, Contact & footer** — every piece of text on the site, including the small Bengali line above each heading, plus dish names, descriptions, prices and availability, contact details and the WhatsApp number. Saving updates the live site within about half a minute. Photographs can be uploaded: the browser crops each one to the shape of its space, converts it to WebP (usually under 150 KB) and stores it in PostgreSQL; press **Save** afterwards. Pasting a URL still works. HEIC files, and uploads from Safari, download a converter from jsDelivr when needed. Replaced photos stay in the `images` table.
- **Security** — change the password. Forgot it? Sign out, choose **Forgot password?**, and enter `ADMIN_RECOVERY_CODE`.
- Prices and availability saved under **Menu** are the ones the ordering system charges and accepts.
- A session lasts 8 hours in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie. Five sign-in attempts per IP address per 5 minutes, successful ones included.
- The password is stored as a scrypt hash in the `admin_users` table; `ADMIN_PASSWORD` is only read to create the first account.

Every order starts as **Pending**. Nothing changes a status automatically, including sending the WhatsApp message. Set **Confirmed** only after you have actually confirmed with the customer.

## 8. Verify the deployment

The automated tests cannot prove that your hosting, credentials or database work. Run these after the first deploy, ideally against a Preview deployment. If Vercel Deployment Protection is on, Preview URLs reject `curl`; test in the browser or use a protection bypass.

```bash
BASE=https://YOUR-DOMAIN

curl -i $BASE/api/health          # 200, "redis":"connected"
curl -I $BASE/admin               # 200, the site's HTML
curl -i $BASE/api/nope            # 404, not the site's HTML
curl -i $BASE/api/admin-orders    # 401

# Create a test order (use a future DATE). Expect 201 and "status":"pending".
DATE=2027-01-31
ORDER='{"requestId":"11111111-2222-4333-8444-555555555555","items":[{"id":"sample-thali","qty":1}],"customer":{"name":"Deploy Test","phone":"+91 00000 00000","address":"Deployment test, do not deliver","date":"'$DATE'","time":"12:30"}}'
curl -i -X POST $BASE/api/orders -H 'content-type: application/json' -d "$ORDER"
# Send it again: expect 200 and the SAME order id.
curl -i -X POST $BASE/api/orders -H 'content-type: application/json' -d "$ORDER"

# Sign in (expect 200), then list (expect exactly one "Deploy Test" order).
read -rs PW
curl -i -c jar.txt -X POST $BASE/api/admin-session -H 'content-type: application/json' -d "{\"password\":\"$PW\"}"
curl -b jar.txt "$BASE/api/admin-orders?q=Deploy%20Test"
rm jar.txt
```

`sample-thali` is a sample dish; use a real dish ID once you have replaced the menu. The `read`/`-d` line assumes the password contains no `"` or `\`.

Then, on a real phone:

1. Add dishes, open the cart, submit. The WhatsApp chat must open with the right number and an order ID.
2. **Before** pressing send, check that the order is already in `/admin` as **Pending**.
3. Turn on airplane mode, submit another order (an error, and WhatsApp must not open), reconnect, submit again without changing anything. Exactly one order must appear.
4. Filter it, mark it **Cancelled**, and confirm the history shows the change.
5. Check that no secret is in the public bundle. Locally, after `npm run build`, this must print nothing:

```bash
grep -rnE "DATABASE_URL|UPSTASH|ADMIN_PASSWORD|SESSION_SECRET|postgres(ql)?://" frontend/dist
```

Cancel the test orders, or delete them from the database (`order_history` rows first).

### `/api/health` responses

It checks **Redis only**, not PostgreSQL. A successful test order is the database check.

| HTTP | `redis` | Meaning |
| --- | --- | --- |
| 200 | `connected` | Healthy |
| 503 | `not-configured` | A variable is missing → add it and redeploy |
| 503 | `invalid-config` | The URL is not the `https://` REST URL |
| 503 | `connection-failed` | Wrong token, or database unavailable. See function logs |

### Troubleshooting

| Symptom | Cause |
| --- | --- |
| "Online ordering is not set up yet" | `DATABASE_URL` missing in this environment |
| "could not confirm that your order was saved" | See the `[orders]` log line. `42P01` = migration not run; `28P01` = wrong database password |
| "Admin sign-in is not set up" | Admin variables missing or too short |
| "Sign-in is unavailable" | Upstash variables wrong or missing |
| "Online ordering is not open yet" | `whatsappNumber` is empty |

## Local development and quality checks

```bash
cp .env.example .env     # fill in; use a development database
npm ci
npm run db:migrate
npm run dev:api          # terminal 1: API on :3000
npm run dev              # terminal 2: site on :5173
```

```bash
npm ci && npm run lint && npm test && npm run build
```

`npm test` needs no credentials: it uses in-process stand-ins for Upstash and PostgreSQL. To also run the SQL against a real server, give it a **disposable** database (direct connection, never Production):

```bash
docker run --rm -d --name dh-pg -e POSTGRES_PASSWORD=test -p 5432:5432 postgres:16
TEST_DATABASE_URL=postgres://postgres:test@localhost:5432/postgres npm test
docker stop dh-pg
```

Without `TEST_DATABASE_URL` the "PostgreSQL integration" suite is reported as skipped.

## Known limits

- Duplicate protection covers retries of the **same** cart and details in the same browser tab. If a customer changes anything after an unclear failure, or starts again in a new tab, a second order can result. Check for near-identical Pending orders.
- A saved order does not mean a WhatsApp message was sent. Follow up on Pending orders with no message.
- Orders are limited to 8 requests per IP address per 10 minutes. Mobile networks can share addresses between customers.
- The "Order on WhatsApp" buttons in the header and elsewhere open a plain chat and store nothing. Only **Place Order on WhatsApp** in the cart records an order.
- Any status can be changed to any other, so that mistakes can be corrected.
