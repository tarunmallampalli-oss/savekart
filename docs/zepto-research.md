# Zepto Product Search — Research Notes

**Date:** 2026-06-22  
**Scope:** Research only — no scraping, no browser automation, no SaveKart implementation changes.  
**Goal:** Understand how Zepto’s web product search works to inform a future `ZeptoLiveProvider`.

---

## 1. Executive Summary

| Question | Finding |
|----------|---------|
| Public developer API? | **No.** Zepto does not publish a documented public REST/GraphQL catalog API for third parties. |
| How does search work technically? | **Internal REST BFF** behind `bff-gateway.zepto.com`, called by the **Next.js web app** (`www.zepto.com`). |
| GraphQL? | **Not observed** for consumer product search on the web path researched. |
| Can SaveKart call search directly today? | **No (cold calls fail).** Endpoints require session cookies, CSRF tokens, request signatures, and `storeId` from a resolved delivery location. |
| Pincode on web UI? | **No direct pincode field.** Web uses **Google Places–style address autocomplete**; pincode is resolved indirectly to lat/lng + dark-store `storeId`. |
| Official integration path | Zepto **MCP server** (`https://mcp.zepto.co.in/mcp`) for OAuth-authenticated users — not suitable for anonymous price comparison. |

**Bottom line for SaveKart:** Zepto search is **location-scoped**, **session-bound**, and **signature-protected**. A live connector must first establish location → `storeId`, then search within that store context. Mock mode remains the correct default.

---

## 2. Web Experience Inspected

### 2.1 Primary domains

| URL | Role |
|-----|------|
| `https://www.zepto.com` | **Primary consumer web app** (Next.js SPA, CloudFront) |
| `https://www.zeptonow.com` | **301 redirect** → `www.zepto.com` |
| `https://cdn.zeptonow.com` | Static assets, product images (ImageKit transforms) |
| `https://cdn.bff.zeptonow.com` | BFF-related CDN preconnect |

**HTTP probe (2026-06-22):** `GET https://www.zepto.com` returned `200 OK` with Next.js headers, CloudFront (`X-Amz-Cf-Pop: HYD57-P1`), and session cookies (see §4).

### 2.2 Frontend stack

- **Framework:** Next.js (App Router signals in response headers: `rsc`, `next-router-*`)
- **Delivery:** CloudFront CDN
- **CSP:** Scripts restricted to `*.zeptonow.com`, `*.zepto.com`, `cdn.zeptonow.com`
- **Maps:** Google Maps / Places used for address autocomplete (`maps.googleapis.com` in CSP)

### 2.3 User search flow (web)

1. **Set delivery location first** — header shows “Select Location” until an address is chosen.
2. User types a **free-text area** (e.g. `Koramangala Bangalore`, `Bandra West Mumbai`) — **not a 6-digit pincode field**.
3. User picks a **Places suggestion**; modal closes; header shows area label + ETA (e.g. `9 minutes`).
4. Search via URL: `https://www.zepto.com/search?query={encodedTerm}`.
5. Results render as product cards; infinite scroll loads more (~30 cards initially, lazy-loaded grids).

### 2.4 Search result page states

The same `/search?query=` URL can render different top-level states:

| Heading / signal | Meaning |
|------------------|---------|
| `Showing results for "…"` | Success — parse product cards |
| `Could not find any products for "…"` | Zero SKU matches |
| `Sit Tight! We're Coming Soon!` | Location not serviceable |
| `Try Again in … Mins` (no products) | Local dark store offline |
| `Try Again in … Mins` + products | Browsable but ordering paused |

**Implication:** Hyderabad pincode `500081` must be mapped to a **serviceable area string** (e.g. `Gachibowli Hyderabad`) before search; pincode alone is not accepted in the web location picker.

---

## 3. API Architecture

Zepto uses a **Backend-for-Frontend (BFF)** pattern — not a single monolithic public API.

```
Browser (www.zepto.com)
    │
    │  POST + signed headers + cookies
    ▼
bff-gateway.zepto.com          ← product search (user-search-service)
    │
    ├── (other BFF services — location, cart, etc.; not fully enumerated)
    │
api.zeptonow.com (Kong 3.6.1)  ← separate gateway surface; root returns 404 JSON
```

### 3.1 REST vs GraphQL vs internal

| Type | Used for product search? | Notes |
|------|--------------------------|-------|
| **REST (internal BFF)** | **Yes** | `POST …/user-search-service/api/v3/search` |
| **GraphQL** | **Not found** | No public GraphQL endpoint identified for catalog search |
| **Public REST** | **No** | No official third-party catalog API |

Third-party “Zepto API” products (Parse, Apify, etc.) are **managed scrapers/wrappers**, not Zepto-owned APIs.

### 3.2 Gateway hosts

| Host | Observation |
|------|-------------|
| `bff-gateway.zepto.com` | Responds to search path; cold POST returned `400 invalid request` (no auth headers) |
| `api.zeptonow.com` | Kong gateway; `GET /` → `404` JSON — **not the same surface as BFF search** |

---

## 4. Search Endpoint

### 4.1 Primary endpoint (web app)

```
POST https://bff-gateway.zepto.com/user-search-service/api/v3/search
Content-Type: application/json
```

**Request body (documented by third-party reverse-engineering):**

```json
{
  "query": "milk",
  "pageNumber": 0,
  "mode": "SHOW_ALL_RESULTS",
  "userSessionId": "<session-uuid>"
}
```

| Field | Purpose |
|-------|---------|
| `query` | Search keyword |
| `pageNumber` | Zero-based pagination |
| `mode` | e.g. `SHOW_ALL_RESULTS` |
| `userSessionId` | Tied to browser session |

**Cold-call test (SaveKart research, 2026-06-22):**

```bash
curl -X POST "https://bff-gateway.zepto.com/user-search-service/api/v3/search" \
  -H "Content-Type: application/json" \
  -d '{"query":"milk","pageNumber":0,"mode":"SHOW_ALL_RESULTS","userSessionId":""}'
# → HTTP 400, body: "invalid request"
```

Without session headers/signatures, the gateway rejects or sanitizes requests. Published reports indicate **401/403** when more headers are present but signatures are wrong.

### 4.2 Required headers (reported; not independently verified end-to-end)

Reverse-engineering sources report ~30 headers, including:

| Header / cookie | Role |
|-----------------|------|
| `session_id` / `sessionId` | Browser session (set on first `www.zepto.com` visit) |
| `device_id` / `deviceId` | Device fingerprint cookie |
| `csrfSecret` / `x-csrf-secret` | CSRF secret (cookie + header) |
| `XSRF-TOKEN` / `x-xsrf-token` | CSRF token |
| `request-signature` | SHA hash of body + secret; **rotates per request** |
| `storeId` / `store_ids` | Dark-store UUID from selected location |
| `compatible_components` | Large (~1.5KB) feature-flag string |

**Session cookies observed on first page load (`www.zepto.com`):**

```
session_id=<uuid>
device_id=<uuid>
csrfSecret=<short-secret>
XSRF-TOKEN=<encoded-token>
marketplace=SUPER_SAVER
serviceability={"timeSaved":...}
```

### 4.3 Pagination

- API: `pageNumber` in JSON body.
- Web UI: **infinite scroll** — no reliable `?page=N` URL param; lazy-loaded `PRODUCT_GRID` widgets (~3 cards × ~10 grids ≈ 30 cards per viewport).

---

## 5. Location / Pincode Handling

### 5.1 Web UI (authoritative for consumer site)

| Aspect | Behavior |
|--------|----------|
| Input | Google Places **address autocomplete** (area + city) |
| Pincode | **Not typed directly** in location modal — 6-digit pincode does not typeahead |
| Output | Selected place → page reload → header ETA + implicit **`storeId`** for API calls |
| Price/stock | **Store-specific** — same SKU can differ by dark store |

**Hyderabad (SaveKart):** Map `500081` → area label (e.g. `Gachibowli`, `Madhapur`, `Kondapur`) + `Hyderabad, Telangana` for autocomplete, then verify serviceability via ETA header or API.

### 5.2 Internal resolution model (inferred)

```
User address / pincode
    → lat/lng (Google Places)
    → nearest dark store (storeId UUID)
    → catalog + prices + ETA for that store
```

Third-party wrappers describe a `set_delivery_location(pincode)` step that:

1. Resolves pincode → coordinates (via Places)
2. Returns `store_id`, `serviceable`, `lat`, `lng`, `short_address`

This aligns with BFF needing `storeId` on search requests even when the web UI never shows pincode entry.

### 5.3 Serviceability

- **Not serviceable:** “Sit Tight! We're Coming Soon!”
- **Store offline:** “Try Again in N Mins”
- **Serviceable:** Header shows `N minutes` delivery ETA

---

## 6. Product Response Structure

### 6.1 BFF JSON (`productResponse` blocks)

Reported fields from `POST …/v3/search` response:

```json
{
  "productResponse": [
    {
      "product": {
        "brand": "Amul",
        "name": "..."
      },
      "productVariant": {
        "formattedPacksize": "1 L",
        "ratingSummary": {
          "averageRating": 4.6,
          "totalRatings": 16800
        }
      },
      "discountedSellingPrice": 7000,
      "mrp": 7200,
      "outOfStock": false
    }
  ]
}
```

| Field | Notes |
|-------|-------|
| `discountedSellingPrice` | **Paise** — divide by 100 for ₹ |
| `mrp` | **Paise** |
| `product.brand` | Structured brand (preferred over card parsing) |
| `productVariant.formattedPacksize` | e.g. `1 pack (500 ml)` |
| `outOfStock` | Boolean availability |

Product URLs follow: `https://www.zepto.com/pn/{slug}/pvid/{uuid}`

Images: `https://cdn.zeptonow.com/production/.../cms/product_variant/{uuid}/...jpeg`

### 6.2 Rendered web card (DOM)

If scraping DOM later (out of scope for this doc), cards expose:

- Name, pack size, ₹ price, optional MRP, discount badge
- Rating + review count (often absent)
- Per-card ETA (`N mins`) when store online
- `ADD` button ⇒ in stock
- Sponsored slots (`P3 - Ad.png`)

Prices on **cards are whole rupees**; API uses **paise** — do not mix units.

### 6.3 Normalized product shape (third-party aggregator)

Useful reference for SaveKart mapping:

```json
{
  "id": "uuid",
  "pvid": "uuid",
  "name": "Godrej Jersey Toned Fresh Milk | Pouch",
  "brand": "Godrej Jersey",
  "packsize": "1 pack (490 ml or 500 ml)",
  "mrp": 27,
  "price": 26,
  "discount_percent": 3,
  "in_stock": true,
  "storeId": "uuid",
  "product_url": "https://www.zepto.com/pn/...",
  "images": ["cms/product_variant/....jpeg"]
}
```

---

## 7. Official Zepto Integration Surfaces

### 7.1 Zepto MCP (official, authenticated)

- Repo: [github.com/zeptonow/mcp](https://github.com/zeptonow/mcp)
- Endpoint: `https://mcp.zepto.co.in/mcp`
- Auth: OAuth + Indian mobile number
- Tools: Search products, cart, orders
- **Not applicable** to SaveKart’s anonymous compare flow

### 7.2 Zepto Payments API (unrelated)

- `docs.zeptopayments.com` — **payments** (Australia), not grocery catalog.

### 7.3 Zepto Atom / Brand Portal

- B2B analytics for brand partners — not consumer search.

---

## 8. Security & Anti-Automation

| Control | Impact |
|---------|--------|
| Request signing | Body + secret → `request-signature`; validated server-side |
| CSRF tokens | Required on BFF calls |
| Session binding | `storeId` tied to location in session |
| CSP | Blocks injected third-party scripts |
| CloudFront / WAF | Edge fingerprinting reported by automation researchers |
| Cold replay | Documented as **blocked** — out-of-band curl/fetch fails |

---

## 9. Implications for SaveKart `ZeptoLiveProvider`

Current skeleton (`platforms/live/zepto-live.provider.ts`) correctly throws `501 Not Implemented`.

**Recommended future phases (not in scope now):**

| Phase | Approach |
|-------|----------|
| 1 | Pincode → Hyderabad area string lookup table |
| 2 | Session + location bootstrap (how TBD — would require approved integration method) |
| 3 | Call BFF search with valid `storeId` + signatures |
| 4 | Map `productResponse` → SaveKart `ComparisonData` item rows |
| 5 | Cache by `(pincode, item, storeId)` with TTL |

**Do not:**

- Scrape without legal/compliance review
- Replay signed requests from captured browser sessions in production
- Assume `api.zeptonow.com` === `bff-gateway.zepto.com`

**Keep mock default:**

```env
USE_LIVE_PRICES=false
LIVE_PLATFORM=zepto
```

---

## 10. Research Methods & Limitations

### Methods used

1. HTTP header/cookie inspection of `www.zepto.com` and `www.zeptonow.com`
2. Cold POST probe to `bff-gateway.zepto.com/.../v3/search`
3. Review of Zepto MCP README (official GitHub)
4. Synthesis of published reverse-engineering notes (browse.sh Zepto skill, Parse marketplace docs)
5. Cross-check with third-party scraper field documentation (Apify, Parse)

### Not performed (per requirements)

- Browser automation
- Scraping / DOM parsing
- Captured HAR replay
- Mobile app traffic inspection

### Limitations

- BFF request/response samples are from **secondary sources**, not independently captured in this session
- Exact location-service endpoint paths were **not enumerated**
- Mobile app may use additional/different endpoints vs web
- Zepto can change signatures, headers, and paths without notice

---

## 11. References

| Source | URL | Use |
|--------|-----|-----|
| Zepto web app | https://www.zepto.com | Primary consumer surface |
| Zepto MCP | https://github.com/zeptonow/mcp | Official authenticated integration |
| BFF search (reported) | `POST https://bff-gateway.zepto.com/user-search-service/api/v3/search` | Internal search API |
| Browse.sh Zepto skill | https://browse.sh/skills/zepto.com/search-products-wtqzgb.md | Detailed flow + gotchas |
| Parse Zepto wrapper docs | https://parse.bot/marketplace/.../zepto-com-api | Product field reference (third-party) |

---

## 12. Glossary

| Term | Meaning |
|------|---------|
| **BFF** | Backend-for-Frontend — internal API tailored for Zepto’s web/mobile clients |
| **Dark store** | Local fulfillment center; identified by `storeId` |
| **pvid** | Product variant ID (UUID) |
| **Paise** | 1/100 INR; API prices often in paise |
