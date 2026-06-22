# SaveKart API — Railway Deployment

This guide covers deploying the NestJS API (`apps/api`) to [Railway](https://railway.app) using the root `Dockerfile`.

## Architecture

| Component | Railway service | Required |
|-----------|-----------------|----------|
| SaveKart API | Web service (Docker) | Yes |
| PostgreSQL | Railway Postgres plugin | Yes |
| Redis | Railway Redis plugin | No (cache degrades gracefully) |

The web frontend (`apps/web`) is deployed separately (e.g. Vercel). Point it at the Railway API URL via `NEXT_PUBLIC_API_URL`.

## Prerequisites

- GitHub repository connected to Railway
- Railway project with Postgres attached
- Optional: Railway Redis for compare-result caching

## Deploy steps

### 1. Create the API service

1. In Railway, create a **New Service** → **GitHub Repo** → select SaveKart.
2. Leave **Root Directory** empty or set it to `/` (repository root).
3. **Do not** set Root Directory to `apps/api` — the API depends on `@savekart/shared` from `packages/shared`.
4. Railway must use the root **`Dockerfile`** (Settings → Build → Dockerfile Path: `Dockerfile`).

The Docker build:

1. Runs `npm ci` from the root `package.json`
2. Builds `@savekart/shared` first
3. Builds `@savekart/api` after an explicit `prisma generate` in the builder stage (not during `npm ci`)
4. Production image copies the generated Prisma client from the builder
5. Starts the API from `apps/api`

1. Add **PostgreSQL** to the project.
2. Copy the `DATABASE_URL` from the Postgres service variables.
3. Paste it into the API service variables (or use Railway variable references).

### 3. Set environment variables

See [Required environment variables](#required-environment-variables) below.

### 4. Configure networking

- Railway sets `PORT` automatically — the API reads `process.env.PORT`.
- Enable **Public Networking** on the API service.
- Set **Healthcheck Path** to `/health` (not `/api/health`).

### 5. Deploy

On each deploy the container:

1. Optionally runs `npx prisma migrate deploy` via Docker `CMD` (see [Database initialization](#database-initialization))
2. Starts the API with compiled JavaScript: `node dist/main.js`
3. On startup, may run migrations and/or one-time seed when `DATABASE_AUTO_MIGRATE` / `DATABASE_AUTO_SEED` are enabled

**Production start command:** Railway runs `npm run start`, which must **not** use the Nest CLI (`nest start`). The Nest CLI is a dev dependency only. Production uses:

```json
"start": "node dist/main.js"
```

Set Railway **Start Command** to `npm run start` (default) or leave the Docker `CMD` as-is. Do not use `nest start` in production.

### 6. Verify

```bash
curl https://<your-railway-domain>/health
```

Expected:

```json
{"status":"ok","service":"savekart-api"}
```

```bash
curl -X POST https://<your-railway-domain>/api/compare \
  -H "Content-Type: application/json" \
  -d '{"pincode":"500081","items":["milk","bread"]}'
```

## Required environment variables

### Always required

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string from Railway Postgres | `postgresql://user:pass@host:5432/railway` |
| `CORS_ORIGIN` | Allowed frontend origin (no wildcard) | `https://savekart.vercel.app` |
| `ADMIN_DEBUG_TOKEN` | Secret for `/debug/*` endpoints | Generate a long random string |

Railway injects:

| Variable | Description |
|----------|-------------|
| `PORT` | HTTP port the app must listen on (set automatically) |

### Optional — caching

| Variable | Description | Example |
|----------|-------------|---------|
| `REDIS_URL` | Redis URL for compare cache | `redis://default:pass@redis.railway.internal:6379` |

If unset or unreachable, the API starts normally and compare caching is disabled.

### Optional — pricing providers

| Variable | Description | Default |
|----------|-------------|---------|
| `USE_THIRD_PARTY_PROVIDER` | Use QuickCommerce provider | `false` |
| `QUICKCOMMERCE_USE_REAL_API` | Call live QuickCommerce API | `false` |
| `QUICKCOMMERCE_API_KEY` | QuickCommerce API key | — |
| `QUICKCOMMERCE_BASE_URL` | QuickCommerce base URL | `https://api.quickcommerceapi.com` |
| `QUICKCOMMERCE_DEBUG` | Extra provider logging | `false` |
| `QUICKCOMMERCE_TIMEOUT_MS` | Request timeout (ms) | `10000` |
| `USE_LIVE_PRICES` | Legacy live price flag | `false` |
| `LIVE_PLATFORM` | Legacy live platform | `zepto` |

`QUICKCOMMERCE_API_KEY` is **required** only when `QUICKCOMMERCE_USE_REAL_API=true`.

### Database initialization (Railway)

Set these on the **API service** when you want the app to prepare the database on boot (recommended for first deploy):

| Variable | Description | Recommended (Railway) |
|----------|-------------|------------------------|
| `DATABASE_AUTO_MIGRATE` | Run `prisma migrate deploy` before the API listens | `true` |
| `DATABASE_AUTO_SEED` | Seed catalog **only if** the `products` table is empty | `true` (first deploy), then `false` |

Behavior:

- **`DATABASE_AUTO_MIGRATE=true`** — logs `[Database] Running migrations` then `[Database] Migrations complete` (or fails startup on error).
- **`DATABASE_AUTO_SEED=true`** — checks `products` row count; if zero, runs idempotent upsert seed once and logs `[Database] Running seed` / `[Database] Seed complete`. Restarts skip seed when products already exist.

Manual CLI (from `apps/api` or via workspace):

```bash
npm run db:migrate -w @savekart/api
npm run db:seed -w @savekart/api
```

The Docker `CMD` also runs `prisma migrate deploy` before `node dist/main.js`. With `DATABASE_AUTO_MIGRATE=true`, migrate may run twice per deploy (safe and idempotent). To avoid duplication, set `DATABASE_AUTO_MIGRATE=true` and change the Docker `CMD` to `node dist/main.js` only, or leave both for belt-and-suspenders.

**Minimum Railway variables for a fresh API + Postgres deploy:**

| Variable | Value |
|----------|--------|
| `DATABASE_URL` | From Railway Postgres (reference or copy) |
| `CORS_ORIGIN` | Your Vercel frontend URL |
| `ADMIN_DEBUG_TOKEN` | Long random secret |
| `DATABASE_AUTO_MIGRATE` | `true` |
| `DATABASE_AUTO_SEED` | `true` (first deploy) |
| `REDIS_URL` | Optional — from Railway Redis if used |

`PORT` is injected by Railway automatically.

## Health check

| Path | Method | Auth | Purpose |
|------|--------|------|---------|
| `/health` | GET | None | Railway healthcheck / uptime |

Returns `200` with `{ "status": "ok", "service": "savekart-api" }`.

## Prisma migrations and seed

Migrations live in `apps/api/prisma/migrations/`.

Production deploy:

```bash
npm run db:migrate -w @savekart/api
```

Local development migrate:

```bash
npm run prisma:migrate:dev -w @savekart/api
```

Seed (idempotent upserts; safe to re-run manually):

```bash
npm run db:seed -w @savekart/api
```

Automatic seed on Railway: set `DATABASE_AUTO_SEED=true`. The API seeds only when the `products` table is empty, so restarts do not reseed.

## Redis behavior

Redis is **optional**:

- Startup does not require `REDIS_URL`.
- `CacheService` connects lazily on the first compare request.
- If Redis is down, compares still work; `meta.cacheHit` stays `false`.

To enable caching on Railway, add a Redis plugin and set `REDIS_URL` on the API service.

## Local Docker test

From the **repository root** (not `apps/api`):

```bash
docker build -t savekart-api .
docker run --rm -p 3001:3001 \
  -e PORT=3001 \
  -e DATABASE_URL="postgresql://..." \
  -e CORS_ORIGIN="http://localhost:3000" \
  -e ADMIN_DEBUG_TOKEN="local-debug-token" \
  savekart-api
```

Then:

```bash
curl http://localhost:3001/health
```

## Production build (without Docker)

```bash
npm ci
npm run build -w @savekart/shared
npm run prisma:generate -w @savekart/api
npm run build -w @savekart/api
cd apps/api
npx prisma migrate deploy --schema=prisma/schema.prisma
npm run start
```

Local development with hot reload:

```bash
npm run start:dev -w @savekart/api
```

## Debug endpoints

All `/debug/*` routes require:

```http
x-admin-token: <ADMIN_DEBUG_TOKEN>
```

Do not expose debug routes publicly without this header.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `Cannot find module '@savekart/shared'` | Use repository root as Railway root; use root `Dockerfile`; do not set root directory to `apps/api` |
| `sh: nest: not found` | Production must use `npm run start` (`node dist/main.js`), not `nest start` |
| App crashes on boot | Check Railway logs for missing `DATABASE_URL`, `CORS_ORIGIN`, or `ADMIN_DEBUG_TOKEN` |
| Healthcheck fails | Use `/health`, not `/api/health` |
| CORS errors from frontend | Set `CORS_ORIGIN` to exact Vercel URL (no trailing slash mismatch) |
| Migrations fail | Confirm `DATABASE_URL` points to Railway Postgres and network is linked |
| Compare always `cacheHit: false` | Add Redis and set `REDIS_URL`, or ignore if cache not needed |

## What is not deployed from this repo

- `apps/web` — deploy to Vercel (or similar)
- `UI Screens/`, local PDFs — gitignored
- `.env` files — never commit; use Railway variables
