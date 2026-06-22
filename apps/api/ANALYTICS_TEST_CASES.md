# Analytics API — Test Commands

Run with API at `http://localhost:3001`.

## Apply migration (first time)

```bash
npm run prisma:migrate
```

## Seed a few searches via compare

```bash
curl -X POST http://localhost:3001/api/compare \
  -H "Content-Type: application/json" \
  -d "{\"pincode\":\"500081\",\"items\":[\"milk\",\"bread\",\"eggs\"]}"

curl -X POST http://localhost:3001/api/compare \
  -H "Content-Type: application/json" \
  -d "{\"pincode\":\"500081\",\"items\":[\"tomato\",\"onion\",\"potato\"]}"

curl -X POST http://localhost:3001/api/compare \
  -H "Content-Type: application/json" \
  -d "{\"pincode\":\"500032\",\"items\":[\"coffee\",\"cheese\",\"butter\"]}"
```

## GET /api/analytics

```bash
curl http://localhost:3001/api/analytics
```

Example response:

```json
{
  "totalSearches": 3,
  "topProducts": [
    { "name": "milk", "count": 1 },
    { "name": "bread", "count": 1 }
  ],
  "winnerStats": {
    "Zepto": { "wins": 1, "percentage": 33 },
    "Blinkit": { "wins": 0, "percentage": 0 },
    "Instamart": { "wins": 2, "percentage": 67 }
  },
  "averageSavings": 10,
  "mostPopularPincode": "500081",
  "lastSearchAt": "2026-06-22T12:00:00.000Z"
}
```

## GET /api/analytics/recent

```bash
curl "http://localhost:3001/api/analytics/recent?limit=20"
```

Example response:

```json
[
  {
    "id": "clxyz123",
    "items": ["milk", "bread", "eggs"],
    "winner": "Zepto",
    "savings": 8,
    "createdAt": "2026-06-22T12:00:00.000Z"
  }
]
```

## Swagger docs

Open http://localhost:3001/docs after starting the API.

## Unit tests

```bash
npm run test -w @savekart/api
```
