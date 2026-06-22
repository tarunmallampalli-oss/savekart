# SaveKart Live Data Strategy

This document describes how SaveKart plans to retrieve **live** grocery prices from Zepto, Blinkit, and Instamart without committing to a single fragile integration path.

**Default today:** PostgreSQL mock catalog (`USE_LIVE_PRICES=false`).

---

## Strategy priority

When live pricing is enabled, prefer approaches in this order:

| Priority | Strategy | When to use |
|----------|----------|-------------|
| 1 | **OFFICIAL_API** | Zepto/Blinkit/Instamart offer a partner, MCP, or documented API with contractual access |
| 2 | **THIRD_PARTY_API** | Licensed aggregator (e.g. managed data provider) with SLA and compliance review |
| 3 | **BROWSER_AUTOMATION** | Internal demos only — session-bound, brittle, not for production |
| 4 | **MANUAL_IMPORT** | Curated CSV/admin uploads for pilots or spot checks |
| 5 | **NOT_AVAILABLE** | No approved path yet — **current state for all platforms** |

---

## Configuration model

Each platform has a `LiveRetrievalConfig`:

```typescript
{
  platform: 'Zepto' | 'Blinkit' | 'Instamart',
  strategy: LiveRetrievalStrategy,
  enabled: boolean,
  notes?: string
}
```

Defined in code: `apps/api/src/platforms/live-retrieval/live-retrieval.utils.ts`

| Platform | Strategy | Enabled | Notes |
|----------|----------|---------|-------|
| Zepto | `NOT_AVAILABLE` | `false` | See [zepto-research.md](./zepto-research.md) |
| Blinkit | `NOT_AVAILABLE` | `false` | No official API configured |
| Instamart | `NOT_AVAILABLE` | `false` | No official API configured |

---

## Runtime behavior

### Mock mode (production default)

```env
USE_LIVE_PRICES=false
```

- `MockPlatformProvider` serves prices from PostgreSQL
- Compare API and frontend unchanged
- Search analytics continue to record successful compares

### Live mode

```env
USE_LIVE_PRICES=true
LIVE_PLATFORM=zepto   # optional; selects ZeptoLiveProvider
```

- `LiveRetrievalService` checks per-platform strategy before retrieval
- If `NOT_AVAILABLE` or `enabled: false` → **HTTP 501** with explicit message
- If a future strategy is enabled but not built → **HTTP 501** “not implemented yet”
- **No scraping or browser automation is implemented**

---

## Platform-specific notes

### Zepto

- Consumer search uses an internal BFF (`bff-gateway.zepto.com`), not a public API
- Official **Zepto MCP** exists but requires user OAuth — not suitable for anonymous compare
- Future `OFFICIAL_API` path should be evaluated before any automation
- Connector skeleton: `apps/api/src/platforms/live/zepto-live.provider.ts`

### Blinkit & Instamart

- Placeholder `NOT_AVAILABLE` until partner/API research is complete
- Same strategy enum applies when integrations are scoped

---

## What we are not doing (Milestone 11)

- No scraping
- No browser automation in production
- No frontend changes
- No breaking changes to `POST /api/compare` response shape in mock mode

---

## Enabling a future strategy (checklist)

1. Update `DEFAULT_LIVE_RETRIEVAL_CONFIGS` for the platform (`strategy`, `enabled`, `notes`)
2. Implement retrieval adapter for that strategy only
3. Add unit tests for config + provider selection
4. Document compliance, rate limits, and fallback to mock
5. Keep `USE_LIVE_PRICES=false` in production until E2E validated

---

## Related docs

- [zepto-research.md](./zepto-research.md) — Zepto BFF, location, and response structure
- [architecture.md](./architecture.md) — system overview
- [tasks.md](./tasks.md) — implementation phases
