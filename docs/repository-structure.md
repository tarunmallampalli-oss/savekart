# SaveKart Repository Structure

This document describes the monorepo layout and what should be committed to GitHub.

## Top-level layout

```
SaveKart/
├── apps/           # Runnable applications
├── packages/       # Shared libraries
├── docs/           # Project documentation
├── scripts/        # Setup and maintenance scripts
├── .env.example    # Environment variable template (placeholders only)
├── docker-compose.yml
└── package.json    # Workspace root
```

## `apps/`

Application code for the platform.

| Path | Purpose | Commit? |
|------|---------|---------|
| `apps/api/` | NestJS backend (compare, products, analytics, cache) | Yes — source, Prisma schema/migrations, tests |
| `apps/web/` | Next.js frontend | Yes — source, public assets, config |

**Do not commit:**

- `apps/api/.env` or any `.env` with real secrets
- `apps/api/dist/` (NestJS build output)
- `apps/web/.next/` or `out/` (Next.js build output)

Copy `.env.example` to `apps/api/.env` locally and fill in your values.

## `packages/`

Shared code consumed by apps.

| Path | Purpose | Commit? |
|------|---------|---------|
| `packages/shared/` | TypeScript types and shared constants | Yes — source and package config |

## `docs/`

Architecture notes, research, and task documentation.

| Commit? |
|---------|
| Yes — markdown and design docs |

## `scripts/`

Helper scripts for local development (e.g. database setup).

| Commit? |
|---------|
| Yes — scripts that help onboard new developers |

## What to commit

- Source code (`*.ts`, `*.tsx`, configs)
- `package.json`, `package-lock.json`
- Prisma schema and migrations
- `.env.example` (placeholders only)
- `docker-compose.yml`
- Documentation in `docs/`
- Root tooling config (ESLint, Prettier, TypeScript)

## What not to commit

- **Secrets:** API keys, database passwords, `ADMIN_DEBUG_TOKEN`
- **Environment files:** `.env`, `.env.local`, `.env.production`, etc.
- **Dependencies:** `node_modules/`
- **Build output:** `dist/`, `.next/`, `out/`, `coverage/`
- **Logs:** `*.log`, `logs/`
- **Local-only assets:** `UI Screens/`, `SaveKart - Grocery Price Comparison Platform.pdf`
- **OS junk:** `.DS_Store`, `Thumbs.db`

## First-time setup

1. Clone the repository.
2. Copy `.env.example` to `apps/api/.env` and set local values.
3. Copy `apps/web/.env.example` to `apps/web/.env.local` if needed.
4. Run `npm install` from the repo root.
5. Start Postgres/Redis (see `docker-compose.yml` and `scripts/`).
6. Run migrations and seed: `npm run prisma:migrate` and `npm run prisma:seed`.
