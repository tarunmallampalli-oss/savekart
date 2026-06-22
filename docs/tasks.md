# SaveKart — Implementation Tasks

Tasks are ordered for incremental delivery. Complete each phase before moving on. MVP = Phases 0–4.

**Reference:** [prd.md.pdf](./prd.md.pdf) (PRD), [architecture.md](./architecture.md)

---

## Phase 0 — Project Scaffolding

| #   | Task                     | Details                                                                | Done |
| --- | ------------------------ | ---------------------------------------------------------------------- | ---- |
| 0.1 | Initialize monorepo      | npm/pnpm workspaces; root `package.json`, `.gitignore`, `.env.example` | ☐    |
| 0.2 | Create `apps/web`        | Next.js 15, TypeScript, Tailwind CSS, App Router                       | ☐    |
| 0.3 | Create `apps/api`        | NestJS, TypeScript, ESLint                                             | ☐    |
| 0.4 | Create `packages/shared` | Shared types: `CompareRequest`, `CompareResponse`, platform enums      | ☐    |
| 0.5 | Docker Compose           | PostgreSQL 16 + Redis 7 for local dev                                  | ☐    |
| 0.6 | Dev scripts              | `dev:web`, `dev:api`, concurrent root `dev` script                     | ☐    |

---

## Phase 1 — Database & Mock Data Layer

| #   | Task                 | Details                                                           | Done |
| --- | -------------------- | ----------------------------------------------------------------- | ---- |
| 1.1 | Choose ORM           | Prisma (recommended) or TypeORM; add to `apps/api`                | ☐    |
| 1.2 | Define schema        | `products`, `platform_prices`, `platform_config` per architecture | ☐    |
| 1.3 | Migrations           | Initial migration; platform ENUM: Zepto, Blinkit, Instamart       | ☐    |
| 1.4 | Seed script          | Products: milk, bread, eggs, rice, cooking_oil (+ sugar optional) | ☐    |
| 1.5 | Seed prices          | PRD example (Milk ₹70/₹72/₹71) + mockup-aligned totals            | ☐    |
| 1.6 | Seed delivery config | Per-platform delivery fee and ETA (Zepto ₹15/12min, etc.)         | ☐    |
| 1.7 | Catalog service      | Resolve item slugs/names → product IDs; handle unknown items      | ☐    |

---

## Phase 2 — Backend API

| #    | Task                              | Details                                                      | Done |
| ---- | --------------------------------- | ------------------------------------------------------------ | ---- |
| 2.1  | Location service                  | Validate Hyderabad pincodes (allowlist or `500` prefix rule) | ☐    |
| 2.2  | `PlatformPriceProvider` interface | Abstraction in `platforms/` module                           | ☐    |
| 2.3  | `MockPlatformProvider`            | Load quotes from PostgreSQL for given pincode + products     | ☐    |
| 2.4  | Compare service                   | Sum totals, pick winner, compute savings, build item matrix  | ☐    |
| 2.5  | Redis cache module                | Cache compare responses by pincode + sorted items hash       | ☐    |
| 2.6  | Compare controller                | `POST /api/compare` with DTO validation (`class-validator`)  | ☐    |
| 2.7  | Error handling                    | 400/404/422 responses; global exception filter               | ☐    |
| 2.8  | Rate limiting                     | `@nestjs/throttler` on compare endpoint                      | ☐    |
| 2.9  | Health check                      | `GET /health` — DB + Redis connectivity                      | ☐    |
| 2.10 | API tests                         | Unit tests for compare logic; e2e test for happy path        | ☐    |

---

## Phase 3 — Frontend Foundation & Home Page

| #    | Task              | Details                                               | Done |
| ---- | ----------------- | ----------------------------------------------------- | ---- |
| 3.1  | Install ShadCN UI | Button, Input, Badge, Card, Table, Toast              | ☐    |
| 3.2  | Brand theme       | Green/orange CSS variables; load logo from `/public`  | ☐    |
| 3.3  | Root layout       | Header with SaveKart logo; responsive container       | ☐    |
| 3.4  | `PincodeInput`    | Text input, Hyderabad validation, default `500081`    | ☐    |
| 3.5  | `ItemSearch`      | Search field + Add button; dedupe items               | ☐    |
| 3.6  | `ItemChipList`    | Removable chips for selected items                    | ☐    |
| 3.7  | `PopularSearches` | Quick-add: Milk, Bread, Eggs, Rice, Cooking Oil       | ☐    |
| 3.8  | `CompareButton`   | Disabled until valid pincode + ≥1 item; loading state | ☐    |
| 3.9  | Home page (`/`)   | Compose all home components; tagline from mockups     | ☐    |
| 3.10 | API client        | `lib/api.ts` — `comparePrices(pincode, items)`        | ☐    |

---

## Phase 4 — Results Page & Integration

| #    | Task                       | Details                                                           | Done |
| ---- | -------------------------- | ----------------------------------------------------------------- | ---- |
| 4.1  | Results route (`/results`) | Read pincode + items from query/state; fetch compare on mount     | ☐    |
| 4.2  | `VerdictBanner`            | "SaveKart Verdict" — winner, cart total, savings vs runner-up     | ☐    |
| 4.3  | `PlatformCard`             | Name, total, delivery ETA, delivery fee; highlight winner         | ☐    |
| 4.4  | `ItemComparisonTable`      | Columns: Item, Zepto, Blinkit, Instamart; green cheapest price    | ☐    |
| 4.5  | `SavingsSummary`           | Footer summary row (platform, cart total, savings, delivery time) | ☐    |
| 4.6  | Loading & error UI         | Skeleton/spinner; error message with link back to Home            | ☐    |
| 4.7  | Navigation flow            | Compare on Home → navigate to Results with data                   | ☐    |
| 4.8  | Responsive polish          | Mobile card stack; horizontal scroll table on small screens       | ☐    |
| 4.9  | CORS / proxy               | Configure API CORS or Next.js rewrite to `/api/compare`           | ☐    |
| 4.10 | End-to-end smoke test      | Manual: pincode + items → correct winner and savings              | ☐    |

---

## Phase 5 — MVP Hardening & Launch Prep

| #   | Task                | Details                                                        | Done |
| --- | ------------------- | -------------------------------------------------------------- | ---- |
| 5.1 | README              | Setup, env vars, run instructions (root README only if needed) | ☐    |
| 5.2 | Lint & format       | ESLint + Prettier across workspaces                            | ☐    |
| 5.3 | Performance         | Verify fast first load; lazy-load results components if needed | ☐    |
| 5.4 | Accessibility pass  | Keyboard nav, focus rings, aria labels on compare flow         | ☐    |
| 5.5 | Cross-browser check | Chrome, Safari, mobile viewport                                | ☐    |

---

## Phase 6 — Post-MVP Backlog (Do Not Build for MVP)

Tracked for alignment with UI mockups; implement only when scoped.

| #    | Task                            | Notes                                          |
| ---- | ------------------------------- | ---------------------------------------------- |
| 6.1  | Search history screen           | Anonymous session cookie + `comparisons` table |
| 6.2  | Share results                   | Generate shareable link with cached snapshot   |
| 6.3  | "View on {platform}" deep links | Platform URL templates                         |
| 6.4  | Item autocomplete               | Search products from catalog API               |
| 6.5  | Real Zepto integration          | `ZeptoPlatformProvider` adapter                |
| 6.6  | Real Blinkit integration        | `BlinkitPlatformProvider` adapter              |
| 6.7  | Real Instamart integration      | `InstamartPlatformProvider` adapter            |
| 6.8  | User auth                       | Login, profile (mockups show Profile/Logout)   |
| 6.9  | Price alerts                    | Requires auth + notification service           |
| 6.10 | Premium tier                    | Subscription billing                           |
| 6.11 | Expand beyond Hyderabad         | Multi-city pincode rules                       |

---

## Suggested Build Order (Single Developer)

```
Week 1:  Phase 0 → Phase 1 → Phase 2 (API working with curl/Postman)
Week 2:  Phase 3 → Phase 4 (full UI flow)
Week 3:  Phase 5 + buffer for polish
```

---

## Definition of Done (MVP)

- [ ] User can open Home, enter Hyderabad pincode, add items via search or popular chips
- [ ] User can click **Compare Prices** and see loading feedback
- [ ] Results show SaveKart Verdict with cheapest platform and savings amount
- [ ] Results show three platform cards with total, ETA, and delivery fee
- [ ] Results show item-wise table with cheapest prices highlighted in green
- [ ] No login required
- [ ] All prices served from mock PostgreSQL data
- [ ] App is responsive and matches SaveKart green/orange branding

---

## Quick Verification Checklist

Use this after Phase 4:

```bash
# API
curl -X POST http://localhost:3001/api/compare \
  -H "Content-Type: application/json" \
  -d '{"pincode":"500081","items":["milk","bread","eggs"]}'

# Expected: winner, savings, platforms array, items array
```

```text
Browser:
1. Go to http://localhost:3000
2. Pincode: 500081
3. Add: Milk, Bread, Eggs
4. Click Compare Prices
5. Confirm Zepto (or seeded winner) shown with savings
```
