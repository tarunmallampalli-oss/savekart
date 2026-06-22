# SaveKart — System Architecture

## 1. Overview

SaveKart is a grocery price comparison platform for Hyderabad. Users enter a pincode and a list of grocery items; the system compares cart totals across Zepto, Blinkit, and Swiggy Instamart, then surfaces the cheapest platform, total cost, and savings.

**MVP constraints (from PRD):**

- No login or payment required
- Hyderabad pincode only
- Mock platform data in Phase 1; real integrations deferred
- Two primary screens: Home (search) and Results (comparison)

UI mockups include History, Price Alerts, Premium, and Profile. Those are **out of MVP scope** unless explicitly added later; the architecture below notes extension points without building them now.

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client (Browser)                          │
│              Next.js 15 · TypeScript · Tailwind · ShadCN         │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS
                             │ POST /api/compare
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API Layer (NestJS)                           │
│  CompareController → CompareService → PlatformPriceProvider    │
└────────────┬───────────────────────────────┬────────────────────┘
             │                               │
             ▼                               ▼
    ┌────────────────┐              ┌────────────────┐
    │   PostgreSQL   │              │     Redis      │
    │  catalog,      │              │  compare       │
    │  mock prices   │              │  result cache  │
    └────────────────┘              └────────────────┘
```

**Repository layout (monorepo):**

```
SaveKart/
├── apps/
│   ├── web/                 # Next.js 15 frontend
│   └── api/                 # NestJS backend
├── packages/
│   └── shared/              # Shared TypeScript types & validators
├── docs/
├── docker-compose.yml       # PostgreSQL + Redis for local dev
└── package.json             # Workspace root (pnpm or npm workspaces)
```

---

## 3. Technology Stack

| Layer    | Choice                       | Rationale                                     |
| -------- | ---------------------------- | --------------------------------------------- |
| Frontend | Next.js 15 (App Router)      | SSR/SSG, API routes as BFF optional           |
| UI       | Tailwind CSS + ShadCN        | PRD requirement; fast, accessible components  |
| Backend  | NestJS + TypeScript          | Structured modules, DI, validation pipes      |
| Database | PostgreSQL                   | Relational catalog and price seed data        |
| Cache    | Redis                        | Cache compare responses by pincode + item set |
| Tooling  | TypeScript, ESLint, Prettier | Consistency across apps                       |

---

## 4. Frontend Architecture

### 4.1 Routes

| Route      | Screen  | Purpose                                        |
| ---------- | ------- | ---------------------------------------------- |
| `/`        | Home    | Pincode, item search, chips, compare CTA       |
| `/results` | Results | Verdict, platform cards, item comparison table |

Search state (pincode, items) is passed to `/results` via URL query params or client state restored from `sessionStorage` so results are shareable/bookmarkable without auth.

### 4.2 Key Components

```
apps/web/src/
├── app/
│   ├── layout.tsx           # Root layout, fonts, SaveKart theme
│   ├── page.tsx             # Home
│   └── results/page.tsx     # Results
├── components/
│   ├── layout/
│   │   ├── Header.tsx       # Logo, nav (MVP: Home only)
│   │   └── Footer.tsx
│   ├── home/
│   │   ├── PincodeInput.tsx
│   │   ├── ItemSearch.tsx
│   │   ├── ItemChipList.tsx
│   │   ├── PopularSearches.tsx
│   │   └── CompareButton.tsx
│   └── results/
│       ├── VerdictBanner.tsx
│       ├── PlatformCard.tsx
│       ├── ItemComparisonTable.tsx
│       └── SavingsSummary.tsx
├── lib/
│   ├── api.ts               # comparePrices(pincode, items)
│   └── validators.ts        # Client-side pincode/item checks
└── styles/
    └── globals.css          # Green/orange brand tokens
```

### 4.3 Design System

- **Brand:** Green primary (`#16a34a` range), orange accent, white/light gray backgrounds (per PRD and mockups).
- **Responsive:** Mobile-first; platform cards stack on small screens, table scrolls horizontally.
- **Accessibility:** Focus states, semantic headings, `aria-live` on verdict after compare.

### 4.4 Data Flow (Home → Results)

1. User enters pincode and adds items (chips).
2. Client validates pincode (Hyderabad range) and at least one item.
3. `POST` to backend `/api/compare` (direct or via Next.js rewrite proxy).
4. Loading state on Compare button; error toast on failure.
5. Navigate to `/results` with response payload (or refetch on results page using stored query).

---

## 5. Backend Architecture

### 5.1 NestJS Modules

```
apps/api/src/
├── main.ts
├── app.module.ts
├── compare/
│   ├── compare.module.ts
│   ├── compare.controller.ts    # POST /api/compare
│   ├── compare.service.ts       # Orchestration, caching, winner logic
│   └── dto/
│       ├── compare-request.dto.ts
│       └── compare-response.dto.ts
├── catalog/
│   ├── catalog.module.ts
│   ├── catalog.service.ts       # Resolve item names → catalog IDs
│   └── entities/
│       ├── product.entity.ts
│       └── platform-price.entity.ts
├── platforms/
│   ├── platforms.module.ts
│   ├── platform-price.provider.ts   # Interface
│   └── mock/
│       └── mock-platform.provider.ts  # Phase 1 implementation
├── location/
│   └── location.service.ts      # Hyderabad pincode validation
└── cache/
    └── cache.module.ts          # Redis wrapper
```

### 5.2 Comparison Engine

**Input:** `{ pincode: string, items: string[] }`

**Steps:**

1. Validate pincode (Hyderabad MVP: allowlist or prefix rules, e.g. `500xxx`).
2. Normalize item names (trim, lowercase, alias map: e.g. `"Milk"` → `milk-1l`).
3. Check Redis cache key: `compare:{pincode}:{sorted-items-hash}`.
4. For each platform (Zepto, Blinkit, Instamart):
   - Resolve per-item price from `PlatformPriceProvider`
   - Sum item subtotal
   - Add platform delivery fee (from mock config)
   - Attach delivery ETA (mock)
5. Determine **winner**: lowest `total`; tie-breaker optional (fastest ETA).
6. Compute **savings**: `second_lowest_total - winner_total` (0 if only one platform or tie).
7. Build item-wise matrix with cheapest cell flagged.
8. Cache and return response.

### 5.3 Platform Price Provider (Abstraction)

```typescript
interface PlatformPriceProvider {
  getQuotes(input: { pincode: string; productIds: string[] }): Promise<PlatformQuote[]>;
}

interface PlatformQuote {
  platform: 'Zepto' | 'Blinkit' | 'Instamart';
  items: { productId: string; name: string; price: number }[];
  deliveryFee: number;
  deliveryEtaMinutes: number;
}
```

**Phase 1:** `MockPlatformProvider` reads from PostgreSQL seed data.

**Phase 2+:** Per-platform adapters (Zepto API, Blinkit API, Instamart API) implementing the same interface; feature-flagged or config-driven.

---

## 6. API Contract

### `POST /api/compare`

**Request**

```json
{
  "pincode": "500081",
  "items": ["milk", "bread", "eggs"]
}
```

**Response**

```json
{
  "winner": "Zepto",
  "savings": 24,
  "cartTotal": 832,
  "platforms": [
    {
      "name": "Zepto",
      "total": 832,
      "deliveryFee": 15,
      "deliveryEtaMinutes": 12,
      "isWinner": true
    },
    {
      "name": "Blinkit",
      "total": 856,
      "deliveryFee": 10,
      "deliveryEtaMinutes": 10,
      "isWinner": false
    },
    {
      "name": "Instamart",
      "total": 845,
      "deliveryFee": 15,
      "deliveryEtaMinutes": 15,
      "isWinner": false
    }
  ],
  "items": [
    {
      "name": "Milk 1L",
      "slug": "milk",
      "prices": {
        "Zepto": 70,
        "Blinkit": 72,
        "Instamart": 71
      },
      "cheapestPlatform": "Zepto"
    }
  ]
}
```

**Errors**

| Status | Condition                      |
| ------ | ------------------------------ |
| 400    | Invalid pincode or empty items |
| 404    | Unknown item(s)                |
| 422    | Pincode outside Hyderabad      |
| 500    | Internal error                 |

Validation via `class-validator` DTOs on the NestJS controller.

---

## 7. Data Model (PostgreSQL)

### 7.1 Tables

**`products`**

| Column       | Type    | Notes               |
| ------------ | ------- | ------------------- |
| id           | UUID    | PK                  |
| slug         | VARCHAR | Unique, e.g. `milk` |
| display_name | VARCHAR | e.g. `Milk 1L`      |
| category     | VARCHAR | Optional            |
| is_active    | BOOLEAN | Default true        |

**`platform_prices`** (mock / seed data)

| Column         | Type        | Notes                     |
| -------------- | ----------- | ------------------------- |
| id             | UUID        | PK                        |
| product_id     | UUID        | FK → products             |
| platform       | ENUM        | Zepto, Blinkit, Instamart |
| pincode_prefix | VARCHAR(3)  | e.g. `500` for Hyderabad  |
| price          | DECIMAL     | INR                       |
| updated_at     | TIMESTAMPTZ |                           |

**`platform_config`** (delivery metadata for MVP mock)

| Column               | Type    | Notes |
| -------------------- | ------- | ----- |
| platform             | ENUM    | PK    |
| delivery_fee         | DECIMAL |       |
| delivery_eta_minutes | INT     |       |

### 7.2 Seed Data (Phase 1)

Seed PRD example and UI mockup items:

- Milk, Bread, Eggs, Rice, Cooking Oil (and Sugar if desired for popular searches)
- Prices aligned with mockups where possible (Milk: Zepto ₹70, Blinkit ₹72, Instamart ₹71)

Use TypeORM or Prisma migrations; document choice in implementation (Prisma recommended for speed in MVP).

---

## 8. Caching (Redis)

| Key pattern                     | TTL      | Purpose                                  |
| ------------------------------- | -------- | ---------------------------------------- |
| `compare:{pincode}:{itemsHash}` | 5–15 min | Full compare API response                |
| `catalog:products`              | 1 hr     | Product list for autocomplete (optional) |

Cache invalidation on seed/migration is manual in Phase 1.

---

## 9. Cross-Cutting Concerns

### 9.1 Configuration

Environment variables:

```
# API
DATABASE_URL=
REDIS_URL=
PORT=3001
CORS_ORIGIN=http://localhost:3000

# Web
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 9.2 Security (MVP)

- CORS restricted to web origin
- Rate limiting on `/api/compare` (e.g. 30 req/min/IP) via `@nestjs/throttler`
- Input sanitization; max items per request (e.g. 20)
- No PII stored in MVP

### 9.3 Observability

- Structured logging (request id, pincode, item count)
- Health check: `GET /health` (DB + Redis ping)

### 9.4 Local Development

`docker-compose.yml` services:

- `postgres:16`
- `redis:7`

Scripts: `dev:api`, `dev:web`, `db:migrate`, `db:seed`.

---

## 10. Deployment (Reference)

| Component  | Suggested target           |
| ---------- | -------------------------- |
| Web        | Vercel                     |
| API        | Railway / Fly.io / AWS ECS |
| PostgreSQL | Managed (Neon, RDS)        |
| Redis      | Upstash or ElastiCache     |

Next.js rewrites can proxy `/api/*` to the NestJS service in production to avoid CORS complexity.

---

## 11. Future Extensions (Post-MVP)

Documented for alignment with UI mockups; **not built in MVP**:

| Feature        | Architectural note                                        |
| -------------- | --------------------------------------------------------- |
| Search history | `comparisons` table + anonymous `session_id` cookie       |
| Price alerts   | Background jobs, user accounts                            |
| Premium        | Auth + subscription service                               |
| Real APIs      | `PlatformPriceProvider` per vendor, circuit breakers      |
| Share results  | Short-lived public URLs storing compare snapshot in Redis |
| Deep links     | Platform-specific URL templates in config                 |

---

## 12. Success Criteria Mapping

| PRD criterion          | Implementation                                      |
| ---------------------- | --------------------------------------------------- |
| Enter grocery items    | Home: search + chips + popular searches             |
| Compare prices         | Compare button → `POST /api/compare`                |
| View cheapest platform | Results: Verdict banner + highlighted platform card |
| View savings amount    | Results: savings in verdict and summary             |
| No login               | No auth module in MVP                               |
