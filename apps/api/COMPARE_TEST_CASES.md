# Compare API — Test Cases

Run with API at `http://localhost:3001`.

## A — Staples cart (expected winner: Zepto)

```bash
curl -X POST http://localhost:3001/api/compare \
  -H "Content-Type: application/json" \
  -d "{\"pincode\":\"500081\",\"items\":[\"milk\",\"bread\",\"eggs\"]}"
```

Expected totals (incl. delivery):
- Zepto: ₹210
- Instamart: ₹215
- Blinkit: ₹218

## B — Vegetables cart (expected winner: Instamart)

```bash
curl -X POST http://localhost:3001/api/compare \
  -H "Content-Type: application/json" \
  -d "{\"pincode\":\"500081\",\"items\":[\"tomato\",\"onion\",\"potato\"]}"
```

Expected totals (incl. delivery):
- Zepto: ₹120
- Instamart: ₹113
- Blinkit: ₹123

## C — Dairy/beverage cart (expected winner: Instamart)

```bash
curl -X POST http://localhost:3001/api/compare \
  -H "Content-Type: application/json" \
  -d "{\"pincode\":\"500081\",\"items\":[\"coffee\",\"cheese\",\"butter\"]}"
```

Expected totals (incl. delivery):
- Zepto: ₹540
- Instamart: ₹522
- Blinkit: ₹558

## D — Partial unsupported item (expected 404)

```bash
curl -X POST http://localhost:3001/api/compare \
  -H "Content-Type: application/json" \
  -d "{\"pincode\":\"500081\",\"items\":[\"milk\",\"pizza\"]}"
```

Expected response:
```json
{
  "message": "Unsupported item: pizza",
  "statusCode": 404
}
```

## Alias examples

```bash
curl -X POST http://localhost:3001/api/compare \
  -H "Content-Type: application/json" \
  -d "{\"pincode\":\"500081\",\"items\":[\"amul milk\",\"brown bread\",\"egg\"]}"
```

Should resolve to milk, bread, eggs and return the same result as test A.
