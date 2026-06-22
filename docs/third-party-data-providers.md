# Third-Party Quick-Commerce Data Providers — Evaluation

**Date:** 2026-06-22  
**Scope:** Research and documentation only. No integration implemented.  
**SaveKart context:** Hyderabad pincode compare (Zepto, Blinkit, Instamart). Mock PostgreSQL remains default per [live-data-strategy.md](./live-data-strategy.md).

---

## 1. Executive Summary

None of Zepto, Blinkit, Swiggy Instamart, Flipkart Minutes, or BigBasket publish a **public, third-party grocery catalog API** suitable for anonymous price comparison. Every vendor below is an **unofficial wrapper** built on scraping, reverse-engineered mobile/web traffic, or proprietary aggregation pipelines.

| Provider type | Best for | SaveKart fit |
|---------------|----------|--------------|
| **Unified REST API** (QuickCommerce API) | Multi-platform compare in one integration | Strong MVP candidate |
| **Marketplace APIs** (Parse) | Per-platform typed REST, pincode-aware | Strong for phased rollout |
| **Credit platform** (Nextract) | Analytics / brand intelligence at scale | Better post-MVP |
| **Apify Actors** | Batch jobs, research, low initial cost | Secondary / ETL |
| **Custom scraping vendors** (FoodSpark, etc.) | Enterprise pipelines, bespoke fields | High touch, legal review required |

**Important:** Zepto Payments (`zeptopayments.com`) and Australian Zepto fintech APIs are **unrelated** to Indian grocery Zepto.

---

## 2. Platform Coverage Matrix

Legend: ✅ documented support · ⚠️ partial / blocked · ❌ not claimed · ? not verified

| Provider | Zepto | Blinkit | Swiggy Instamart | Flipkart Minutes | BigBasket |
|----------|-------|---------|------------------|------------------|-----------|
| **QuickCommerce API** | ✅ | ✅ | ✅ (`Swiggy`) | ✅ (`Minutes`) | ✅ |
| **Parse** | ✅ marketplace API | ✅ marketplace API | ⚠️ categories only; product search WAF-blocked | ❌ | ✅ marketplace API |
| **Nextract** | ✅ | ✅ | ✅ | ? (not listed on homepage; 7+ platforms) | ✅ |
| **Apify (solidcode)** | ✅ actor | ✅ actor | ❌ separate actors unclear | ❌ | ❌ |
| **Apify (krazee_kaushik)** | ✅ | ✅ | ❌ | ❌ | ❌ |
| **FoodSpark** | ✅ (custom) | ✅ (custom) | ✅ (custom) | ? | ✅ (custom) |
| **Real Data API / FoodDataScrape** | ✅ (services) | ✅ | ✅ | ✅ (dataset) | ✅ |

---

## 3. Provider Profiles

### 3.1 QuickCommerce API

| Field | Details |
|-------|---------|
| **Website** | https://quickcommerceapi.com |
| **Docs** | https://quickcommerceapi.com/docs |
| **Supported platforms** | BlinkIt, Zepto, Swiggy (Instamart), BigBasket, DMart, JioMart, **Minutes** (Flipkart) |
| **API availability** | Public REST v1 — `X-API-Key` auth; documented OpenAPI-style examples |
| **Pricing model** | Pay-as-you-go **credits** (INR). 1 successful API call = 1 credit. Packs: ₹500 / 2,500 credits (₹0.20); ₹7,500 / 50k (₹0.15); ₹24,000 / 200k (₹0.12). **30-day expiry.** 100 free credits on signup (per site). Rate limit **100 req/min**. |
| **Location / pincode** | **`lat` + `lon` required** on all search/item/ETA calls. `pincode` optional for BlinkIt/Zepto/Swiggy; **required** for DMart, JioMart, Minutes. Multi-platform `groupsearch` charges 1 credit per platform. |
| **Key endpoints** | `GET /v1/search`, `GET /v1/item`, `GET /v1/eta`, `GET /v1/groupsearch`, `GET /v1/groupeta`, `GET /v1/supported-platforms` (free) |
| **Sample response** | Unified JSON: `products[]` with `id`, `name`, `brand`, `mrp`, `offer_price`, `available`, `inventory`, `rating`, `platform.sla`, `deeplink` |
| **Legal / compliance** | Markets itself as avoiding DIY scraping; **still not an official platform API**. Terms of use and data rights must be reviewed before production. Consumer app **Quick Compare** (quickcompare.in) appears related — validates use case but not legal status. |
| **Pros** | Single integration for all SaveKart platforms + Minutes/BigBasket expansion; `groupsearch` matches compare flow; INR pricing; Hyderabad coords easy from pincode `500081`; ETA + stock in one contract |
| **Cons** | Credit expiry; dependency on undocumented upstream; 502/504 when platform upstream fails; Swiggy labeled `Swiggy` not `Instamart` in API — mapping needed |

**Example (documented):**
```bash
curl -H "X-API-Key: $KEY" \
  "https://api.quickcommerceapi.com/v1/groupsearch?q=milk&lat=17.4484&lon=78.3908&platforms=BlinkIt,Zepto,Swiggy"
```

---

### 3.2 Parse (Marketplace APIs)

| Field | Details |
|-------|---------|
| **Website** | https://parse.bot/marketplace |
| **Supported platforms** | Separate marketplace APIs: **zepto.com**, **blinkit.com**, **bigbasket.com**, **swiggy.com** (Instamart subset) |
| **API availability** | REST via `api.parse.bot/scraper/{id}/...`; typed SDK (`parse-sdk`); health-checked marketplace endpoints |
| **Pricing model** | **USD credits/month:** Free 100 (5 req/min); Hobby $30 / 1,000 (20 req/min); Developer $100 / 5,000 (250 req/min). 1 credit = 1 API call. |
| **Location / pincode** | **Zepto:** `POST set_delivery_location` with 6-digit Indian pincode → `store_id`, `serviceable`, lat/lng. **Blinkit:** `POST set_location` with area name or pincode. **BigBasket:** city/slug model in catalog endpoints. |
| **Sample response (Zepto search)** | `products[]`: `pvid`, `name`, `brand`, `mrp`, `price`, `discount_percent`, `in_stock`, `packsize`, `product_url` |
| **Sample response (Blinkit search)** | `product_id`, `name`, `unit`, `price`, `mrp`, `image` |
| **Legal / compliance** | Explicitly states **not official**; self-healing when sites change; still derivative data extraction |
| **Pros** | Per-platform stable contracts; pincode on Zepto aligns with SaveKart; monitored/repair queue; good for `THIRD_PARTY_API` strategy per platform |
| **Cons** | **3+ separate APIs** for compare (cost × 3); Instamart product search **blocked by AWS WAF** on Swiggy API; USD pricing; no Flipkart Minutes marketplace API found |

**Instamart caveat (Parse Swiggy API):** `get_instamart_categories` works; `search_instamart_products` documented as **WAF-blocked** — not viable for product compare without fork/revise.

---

### 3.3 Nextract

| Field | Details |
|-------|---------|
| **Website** | https://nextract.dev |
| **Supported platforms** | Amazon, Flipkart, **Blinkit, Zepto, Instamart, BigBasket**, JioMart, Croma (+ more on request) |
| **API availability** | REST (`api.getnextract.com`); also Excel exports and dashboard tiers |
| **Pricing model** | **Credit-based.** Quick-commerce fetch = **10 credits**; e-commerce = 5 credits. **5,000 free credits** first month. Paid tiers from **20k–450k credits/month**; REST API access on higher tiers (Starter REST from ~₹pricing page — API mode costs more than Excel). Credits **do not roll over**. |
| **Location / pincode** | **PIN-level** quick-commerce search: `GET /v1/food/search?platform=blinkit&q=maggi&pincode=400001` |
| **Sample response** | `platform`, `pincode`, `fetched_at`, `results[]` with `id`, `name`, `price`, `mrp`, `in_stock`, `delivery_eta` |
| **Legal / compliance** | Commercial data vendor; custom scraping / managed pipelines for enterprise; standard ToS review required |
| **Pros** | Explicit **pincode** parameter; covers Instamart + BigBasket; suited to analytics and scheduled monitoring |
| **Cons** | Higher cost per fetch (10 credits); full REST may require paid tier; less compare-oriented than QuickCommerce `groupsearch` |

---

### 3.4 Apify (Community Actors)

Multiple independent actors — **not one unified vendor contract**.

#### solidcode/zepto-scraper & solidcode/blinkit-scraper

| Field | Details |
|-------|---------|
| **Website** | https://apify.com/solidcode/zepto-scraper · https://apify.com/solidcode/blinkit-scraper |
| **Supported platforms** | Zepto; Blinkit (separate actors) |
| **Pricing** | **~$1.30 / 1,000** results (Zepto); **~$1.90 / 1,000** (Blinkit); pay-per-result + Apify subscription discounts |
| **API** | Apify REST — run actor, poll dataset; webhooks |
| **Location** | City presets (Bangalore, Mumbai, …) or **custom lat/lng**; pincode-oriented |
| **Sample fields** | `name`, `brand`, `mrp`, `price`, `discountPercent`, `storeId`, `resolvedLocation`, `inStock`, `ratingValue` |
| **Legal** | Scraping-based; Apify ToS + target platform ToS risk |
| **Pros** | Cheap at low volume; no long-term credit expiry; good for batch backfills |
| **Cons** | **No Instamart / Minutes / BigBasket** in these actors; async jobs not ideal for user-facing compare latency; multiple actors to orchestrate |

#### krazee_kaushik/zepto-scraper & blinkit-product-results-scraper

| Field | Details |
|-------|---------|
| **Pricing** | Zepto **~$2.50 / 1,000** product scrapes |
| **Notes** | Similar feature set; pay-per-event model |

---

### 3.5 FoodSpark

| Field | Details |
|-------|---------|
| **Website** | https://www.foodspark.io |
| **Blinkit API page** | https://www.foodspark.io/api/blinkit-api/ |
| **Supported platforms** | Claims **Blinkit, Swiggy Instamart, Zepto, BigBasket**, Amazon Fresh, etc. |
| **API availability** | **Custom REST** integrations; managed scraping pipelines; not self-serve public docs |
| **Pricing** | **Enterprise / quote-based** (not published) |
| **Location / pincode** | Pincode and location-based store catalogs documented in marketing copy |
| **Legal** | States Blinkit has no public API; positions as compliant managed access — **legal review still required** |
| **Pros** | Full-service; multi-platform; India-focused |
| **Cons** | Opaque pricing; sales cycle; not ideal for hackathon-speed MVP |

---

### 3.6 FoodDataScrape / Real Data API / Actowiz (Category: Custom Vendors)

| Field | Details |
|-------|---------|
| **Websites** | https://www.fooddatascrape.com · https://www.realdataapi.com · https://www.actowizsolutions.com |
| **Supported platforms** | Marketing pages cover **Zepto, Blinkit, Instamart**; Real Data API lists **Flipkart Minutes** datasets |
| **API availability** | Custom APIs, datasets, batch exports — **not standardized public products** |
| **Pricing** | Quote-based / project-based |
| **Location** | Pincode and hyperlocal store data in sales materials |
| **Legal** | Heavy scraping positioning; highest compliance scrutiny |
| **Pros** | Can tailor fields to SaveKart compare schema |
| **Cons** | Slow procurement; maintenance tied to vendor; variable quality |

---

### 3.7 Reference: Quick Compare (Consumer App)

| Field | Details |
|-------|---------|
| **Website** | https://quickcompare.in · Play Store: Quick Compare |
| **Platforms** | Instamart, Zepto, Blinkit, **Flipkart Minutes**, BigBasket |
| **API** | **No public B2B API** — proves market demand; likely uses proprietary aggregation (possibly QuickCommerce API ecosystem) |
| **Relevance** | Competitive reference for SaveKart UX; not a data vendor |

---

## 4. Location Model Comparison (Hyderabad `500081`)

| Provider | How location works |
|----------|-------------------|
| QuickCommerce API | `lat`/`lon` (+ pincode for some platforms). Example Hyderabad: ~`17.4484, 78.3908` |
| Parse Zepto | `set_delivery_location(pincode: "500081")` |
| Parse Blinkit | `set_location(query: "Gachibowli Hyderabad")` or pincode |
| Nextract | `pincode=500081` query param |
| Apify solidcode | City dropdown or explicit coordinates |
| Zepto native web | Area autocomplete — **not raw pincode** (see [zepto-research.md](./zepto-research.md)) |

**SaveKart implication:** Maintain internal **pincode → lat/lng** (and optional area label) lookup for third-party calls.

---

## 5. Cost Scenarios (Illustrative)

Assume one compare = 3 platforms × 1 search each (ignoring product disambiguation).

| Provider | Model | Approx. cost per compare |
|----------|-------|--------------------------|
| QuickCommerce API | 3 credits (`groupsearch`) | ₹0.36–₹0.60 (tier dependent) |
| Parse | 3 credits (location + search × 3) | ~$0.03+ USD (more if `set_location` per platform) |
| Nextract | 30 credits (3 × 10) | Depends on monthly tier |
| Apify solidcode | 3× results returned | Fractions of a cent at scale — but async |

*Does not include engineering, caching, or failed-request costs.*

---

## 6. Recommendations

### Best provider for **MVP** (SaveKart compare prototype)

**QuickCommerce API** — recommended first evaluation.

**Why:**
- Covers **Zepto + Blinkit + Swiggy (Instamart)** in one `groupsearch` call
- Documented REST, INR credits, free trial credits
- Response shape close to SaveKart `ComparisonData` (price, MRP, availability, SLA)
- Maps cleanly to `LiveRetrievalStrategy.THIRD_PARTY_API` in [live-data-strategy.md](./live-data-strategy.md)

**MVP steps (when approved):**
1. Sign up; validate `500081` with Hyderabad coordinates
2. Map `groupsearch` results → `MockPlatformProvider`-compatible item rows
3. Cache responses (future Redis) — out of scope for Milestone 11
4. Keep `USE_LIVE_PRICES=false` in production until legal sign-off

**Runner-up:** **Parse** — if you prefer per-platform isolation and can accept **separate Instamart gap** (WAF) until Parse revises Swiggy API.

---

### Best provider for **scale**

**Nextract** or **QuickCommerce API at Scale tier** — depending on volume and feature needs.

| Factor | QuickCommerce API | Nextract |
|--------|-------------------|----------|
| Compare latency | Single `groupsearch` | Per-platform calls |
| Pincode-native | Via lat/lng (+ pincode header) | Native `pincode` param |
| Analytics / history | Build in-house | Dashboard + alerts built-in |
| Cost at 100k compares/mo | ~₹12k–20k credits (tier) | Tiered 170k+ credits plan |

For **brand/FMCG-style monitoring** at national scale, Nextract’s dashboard + scheduled pipelines may win. For **consumer compare app**, QuickCommerce API’s unified contract is simpler.

---

### Risks (all providers)

| Risk | Severity | Mitigation |
|------|----------|------------|
| **Not official APIs** — platforms may block vendors | High | Official/partner path first (Zepto MCP is user-auth only); fallback to mock |
| **Terms of Service / copyright** | High | Legal review before production; document `THIRD_PARTY_API` in config |
| **Upstream breakage** (WAF, signatures) | High | Parse Instamart already blocked; monitor 502/504; health checks |
| **SKU matching** — same item differs by name/pack | Medium | Canonical catalog + fuzzy match layer in SaveKart |
| **Credit expiry / cost drift** | Medium | Cache compare results; budget alerts |
| **Location accuracy** | Medium | Pincode→coords table; validate serviceability |
| **Vendor lock-in** | Medium | Abstract behind `PlatformProvider` + `THIRD_PARTY_API` adapter |
| **Rate limits** | Low–Medium | Queue + cache; QuickCommerce 100 req/min |

---

## 7. Alignment with SaveKart Architecture

Current code ([`live-data-strategy.md`](./live-data-strategy.md)):

```
LiveRetrievalStrategy:
  OFFICIAL_API      → Zepto MCP / future partner APIs
  THIRD_PARTY_API   → QuickCommerce API or Parse (this doc)
  BROWSER_AUTOMATION → internal demo only (not recommended)
  MANUAL_IMPORT     → CSV/admin for pilots
  NOT_AVAILABLE     → current default for all platforms
```

**No implementation in this milestone.** When proceeding:

1. Add `ThirdPartyQuickCommerceProvider` implementing `PlatformProvider`
2. Set per-platform config: `strategy: THIRD_PARTY_API`, `enabled: true` only after legal approval
3. Do **not** use `BROWSER_AUTOMATION` in production

---

## 8. Sources

| Source | URL |
|--------|-----|
| QuickCommerce API docs | https://quickcommerceapi.com/docs |
| QuickCommerce pricing | https://quickcommerceapi.com/pricing |
| Parse Zepto API | https://parse.bot/marketplace/17775393-0b5a-4f9d-8266-c4c1c0b9670c/zepto-com-api |
| Parse Blinkit API | https://parse.bot/marketplace/eb4bb2fc-d6a9-4161-a90c-0dda94e9dcd9/blinkit-com-api |
| Parse Swiggy / Instamart | https://parse.bot/marketplace/cb33b63d-5196-4fa2-ac26-a7390debf68d/swiggy-com-api |
| Parse BigBasket API | https://parse.bot/marketplace/eb1e37ae-38a9-45fa-be86-b8647b788924/bigbasket-com-api |
| Nextract | https://nextract.dev · https://nextract.dev/pricing/ |
| Apify Zepto (solidcode) | https://apify.com/solidcode/zepto-scraper |
| Apify Blinkit (solidcode) | https://apify.com/solidcode/blinkit-scraper |
| FoodSpark Blinkit API | https://www.foodspark.io/api/blinkit-api/ |
| SaveKart Zepto research | [zepto-research.md](./zepto-research.md) |

---

## 9. Research Limitations

- Pricing and endpoint details sourced from **public marketing pages** (June 2026); verify before procurement
- No paid trials or live API keys were used in this research
- Flipkart Minutes coverage confirmed for QuickCommerce API and dataset vendors; **not** on Parse marketplace
- Instamart product search reliability varies by vendor (Parse WAF block documented)
