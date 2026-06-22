import type { QuickCommerceProduct } from './quickcommerce.types';

const OFFER_PRICE_FIELDS = [
  'offer_price',
  'price',
  'selling_price',
  'final_price',
  'discounted_price',
  'sale_price',
  'unit_price',
  'sp',
] as const;

const FALLBACK_PRICE_FIELDS = ['mrp'] as const;

const MAX_GROCERY_PRICE = 10_000;

export function parsePriceValue(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return value;
  }

  if (typeof value === 'string') {
    const cleaned = value.replace(/[,₹\s]/g, '');
    const parsed = Number.parseFloat(cleaned);

    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return null;
}

export function extractPriceFieldSnapshot(product: QuickCommerceProduct): Record<string, unknown> {
  const record = product as unknown as Record<string, unknown>;
  const snapshot: Record<string, unknown> = {};

  for (const field of [...OFFER_PRICE_FIELDS, ...FALLBACK_PRICE_FIELDS]) {
    if (record[field] !== undefined) {
      snapshot[field] = record[field];
    }
  }

  if (record.price && typeof record.price === 'object') {
    snapshot.nestedPrice = record.price;
  }

  if (Array.isArray(record.variants) && record.variants[0]) {
    snapshot.firstVariant = record.variants[0];
  }

  return snapshot;
}

export function getProductOfferPrice(product: QuickCommerceProduct): number | null {
  const record = product as unknown as Record<string, unknown>;
  const offerPrices = collectOfferPrices(record);

  if (offerPrices.length > 0) {
    return Math.min(...offerPrices);
  }

  const fallbackPrices = collectFieldPrices(record, FALLBACK_PRICE_FIELDS);
  return fallbackPrices.length > 0 ? Math.min(...fallbackPrices) : null;
}

function collectOfferPrices(record: Record<string, unknown>): number[] {
  const prices = [
    ...collectFieldPrices(record, OFFER_PRICE_FIELDS),
    ...collectNestedOfferPrices(record),
  ];

  return dedupeReasonablePrices(prices);
}

function collectFieldPrices(
  record: Record<string, unknown>,
  fields: readonly string[],
): number[] {
  const prices: number[] = [];

  for (const field of fields) {
    const parsed = parsePriceValue(record[field]);
    if (parsed !== null) {
      prices.push(parsed);
    }
  }

  return prices;
}

function collectNestedOfferPrices(record: Record<string, unknown>, depth = 0): number[] {
  if (depth > 5) {
    return [];
  }

  const prices: number[] = [];

  if (record.price && typeof record.price === 'object' && !Array.isArray(record.price)) {
    prices.push(...collectFieldPrices(record.price as Record<string, unknown>, OFFER_PRICE_FIELDS));
  }

  if (Array.isArray(record.variants)) {
    for (const variant of record.variants.slice(0, 5)) {
      if (!variant || typeof variant !== 'object') {
        continue;
      }

      prices.push(...collectFieldPrices(variant as Record<string, unknown>, OFFER_PRICE_FIELDS));
      prices.push(
        ...collectNestedOfferPrices(variant as Record<string, unknown>, depth + 1),
      );
    }
  }

  for (const [key, value] of Object.entries(record)) {
    if (!/price|offer|amount|mrp/i.test(key)) {
      continue;
    }

    const parsed = parsePriceValue(value);
    if (parsed !== null) {
      prices.push(parsed);
    }

    if (value && typeof value === 'object') {
      if (Array.isArray(value)) {
        for (const entry of value.slice(0, 3)) {
          if (entry && typeof entry === 'object') {
            prices.push(
              ...collectNestedOfferPrices(entry as Record<string, unknown>, depth + 1),
            );
          }
        }
      } else {
        prices.push(...collectNestedOfferPrices(value as Record<string, unknown>, depth + 1));
      }
    }
  }

  return prices;
}

function dedupeReasonablePrices(prices: number[]): number[] {
  const unique = [...new Set(prices.filter((price) => price > 0 && price <= MAX_GROCERY_PRICE))];
  return unique;
}
